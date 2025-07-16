package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/models"
	"strconv"
	"strings"
	"time"

	"github.com/gorilla/mux"
)

// GetProfileHandler handles GET /profile/{id}
func GetProfileHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	log.Println("GetProfileHandler called")
	// Get profile ID from URL
	vars := mux.Vars(r)
	profileIDStr := vars["id"]
	log.Printf("Fetching profile for ID: %s", profileIDStr)
	profileID, err := strconv.Atoi(profileIDStr)
	if err != nil {
		http.Error(w, "Invalid profile ID", http.StatusBadRequest)
		return
	}



	// // Get current user ID from session cookie
	// var currentUserID int
	// cookie, err := r.Cookie("session_id")
	// log.Printf("Session cookie: %v", cookie)
	// if err == nil && cookie.Value != "" {
	// 	currentUserID, err = GetUserIDFromSession(cookie.Value)
	// 	if err != nil {
	// 		log.Printf("Invalid session: %v", err)
	// 		currentUserID = 0 // Anonymous user
	// 	}
	// } else {
	// 	currentUserID = 0 // Anonymous user
	// }

	 // Get current user ID from context first
    var currentUserID int
if userIDVal := r.Context().Value(UserIDKey); userIDVal != nil {
    currentUserID = userIDVal.(int)
    log.Printf("Current user ID from context: %d", currentUserID)
} else {
    log.Printf("No user ID in context, proceeding as unauthenticated user")
}

	// currentUserID := r.Context().Value("userID").(int)

    log.Printf("Current user ID from context: %d", currentUserID)

    log.Printf("Fetching profile for user %d (current user: %d)", profileID, currentUserID)

	// Get profile from database
	profile, err := getUserProfile(profileID)
	log.Printf("Fetching profile for user %d (current user: %d)", profileID, currentUserID)
	if err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, "Profile not found", http.StatusNotFound)
			return
		}
		log.Printf("Error getting profile: %v", err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	// Check if current user can view this profile
	// if currentUserID == 0
	canView, isFollowing := checkProfileAccess(currentUserID, profileID, profile.IsPrivate)

	// check if user has previously requested to follow this profile
	hasRequested, err := HasRequested(sqlite.DB, currentUserID, profileID)

	// Get followers and following counts using existing functions
	var followersCount, followingCount int

		followers, err := getFollowersList(profileID)
		if err != nil {
			log.Printf("Error getting followers: %v", err)
			followersCount = 0
		} else {
			followersCount = len(followers)
		}

		following, err := getFollowingList(profileID)
		if err != nil {
			log.Printf("Error getting following: %v", err)
			followingCount = 0
		} else {
			followingCount = len(following)
		}

	var postsCount int
		postsCount, err = getPostsCount(profileID)
		if err != nil {
			log.Printf("Error getting posts count: %v", err)
			postsCount = 0
		}

		var posts []models.Post
		posts, err = getPosts(profileID)
		if err != nil {
			log.Printf("Error getting posts: %v", err)
			posts = nil
		}

	// Build response based on privacy and access rights
	response := models.ProfileResponse{
		ID:          profile.ID,
		FirstName:   profile.FirstName,
		LastName:    profile.LastName,
		Pfp:         profile.Pfp,
		Username:    profile.Username,
		About:       profile.About,
		IsPrivate:   profile.IsPrivate,
		IsFollowing: isFollowing,
		HasRequestedFollow: hasRequested,
		CanView:     canView,
		CreatedAt:   profile.CreatedAt,
		Followers:   followersCount,
		Following:   followingCount,
		Posts:     posts,
		PostsCount: postsCount,
	}

	// Add sensitive info only if it's the user's own profile
	if currentUserID == profileID {
		response.Email = profile.Email
		response.DateOfBirth = profile.Dob
	}

	// If can't view private profile, return limited info
	if !canView && profile.IsPrivate {
		response = models.ProfileResponse{
			ID:        profile.ID,
			FirstName: profile.FirstName,
			LastName:  profile.LastName,
			Pfp:       profile.Pfp,
			IsPrivate: true,
			HasRequestedFollow: hasRequested,
			CanView:   false,
			Followers: followersCount,
			Following: followingCount,
			PostsCount: postsCount,
		}
	}

	log.Printf("Returning profile for user %d: %+v", profileID, response)

	json.NewEncoder(w).Encode(response)
}

// EditProfileHandler handles PUT /profile/edit
func EditProfileHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	// Get current user ID from query parameter or header (temporary for testing)
	var userID int
	var err error
	
	userIDStr := r.URL.Query().Get("userId")
	if userIDStr == "" {
		userIDStr = r.Header.Get("X-User-ID")
	}
	
	if userIDStr != "" {
		userID, err = strconv.Atoi(userIDStr)
		if err != nil {
			http.Error(w, "Invalid user ID", http.StatusBadRequest)
			return
		}
	} else {
		// Try to get from authentication context if available
		if contextUserID := r.Context().Value(UserIDKey); contextUserID != nil {
			userID = contextUserID.(int)
		} else {
			http.Error(w, "User ID required", http.StatusBadRequest)
			return
		}
	}

	// Parse multipart form (for potential avatar upload)
	parseErr := r.ParseMultipartForm(10 << 20) // 10 MB
	if parseErr != nil {
		http.Error(w, "Error parsing form", http.StatusBadRequest)
		return
	}

	// Get form values
	firstName := r.FormValue("firstName")
	lastName := r.FormValue("lastName")
	nickname := r.FormValue("nickname")
	about := r.FormValue("about")
	isPrivateStr := r.FormValue("isPrivate")

	// Validate required fields
	if firstName == "" || lastName == "" {
		http.Error(w, "First name and last name are required", http.StatusBadRequest)
		return
	}

	// Parse privacy setting
	isPrivate := false
	if isPrivateStr == "true" || isPrivateStr == "1" {
		isPrivate = true
	}

	// Handle avatar upload
	avatarPath := ""
	file, header, err := r.FormFile("avatar")
	if err == nil {
		defer file.Close()

		// Validate file type
		if !isValidImageType(header.Filename) {
			http.Error(w, "Invalid image type", http.StatusBadRequest)
			return
		}

		// Create uploads directory
		uploadDir := "uploads/avatars"
		if err := os.MkdirAll(uploadDir, 0755); err != nil {
			log.Printf("Error creating upload directory: %v", err)
			http.Error(w, "Internal server error", http.StatusInternalServerError)
			return
		}

		// Generate unique filename
		ext := filepath.Ext(header.Filename)
		filename := fmt.Sprintf("avatar_%d_%d%s", userID, time.Now().Unix(), ext)
		avatarPath = filepath.Join(uploadDir, filename)

		// Save file
		dst, err := os.Create(avatarPath)
		if err != nil {
			log.Printf("Error creating avatar file: %v", err)
			http.Error(w, "Internal server error", http.StatusInternalServerError)
			return
		}
		defer dst.Close()

		if _, err := io.Copy(dst, file); err != nil {
			log.Printf("Error saving avatar: %v", err)
			http.Error(w, "Internal server error", http.StatusInternalServerError)
			return
		}
	}

	// Update profile in database
	err = updateUserProfile(userID, firstName, lastName, nickname, about, avatarPath, isPrivate)
	if err != nil {
		log.Printf("Error updating profile: %v", err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	// Return success response
	response := map[string]interface{}{
		"message": "Profile updated successfully",
		"status":  "success",
	}

	json.NewEncoder(w).Encode(response)
}

// GetFollowersHandler handles GET /profile/followers
func GetFollowersHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	// Get profile ID from URL
	vars := mux.Vars(r)
	profileIDStr := vars["id"]
	profileID, err := strconv.Atoi(profileIDStr)
	if err != nil {
		http.Error(w, "Invalid profile ID", http.StatusBadRequest)
		return
	}

	// Get current user ID from session
	currentUserID := r.Context().Value(UserIDKey).(int)

	// Check if current user can view followers list
	canView := canViewFollowersList(currentUserID, profileID)
	if !canView {
		http.Error(w, "Access denied", http.StatusForbidden)
		return
	}

	// Get followers from database
	followers, err := getFollowersList(profileID)
	if err != nil {
		log.Printf("Error getting followers: %v", err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]interface{}{
		"followers": followers,
		"count":     len(followers),
	})
}

// GetFollowingHandler handles GET /profile/following
func GetFollowingHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	// Get profile ID from URL
	vars := mux.Vars(r)
	profileIDStr := vars["id"]
	profileID, err := strconv.Atoi(profileIDStr)
	if err != nil {
		http.Error(w, "Invalid profile ID", http.StatusBadRequest)
		return
	}

	// Get current user ID from session
	currentUserID := r.Context().Value(UserIDKey).(int)

	// Check if current user can view following list
	canView := canViewFollowingList(currentUserID, profileID)
	if !canView {
		http.Error(w, "Access denied", http.StatusForbidden)
		return
	}

	// Get following list from database
	following, err := getFollowingList(profileID)
	if err != nil {
		log.Printf("Error getting following list: %v", err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]interface{}{
		"following": following,
		"count":     len(following),
	})
}

// TogglePrivacyHandler handles POST /profile/privacy
func TogglePrivacyHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	// Get current user ID from session
	userID := r.Context().Value(UserIDKey).(int)

	// Parse JSON body
	var requestBody struct {
		IsPrivate bool `json:"isPrivate"`
	}

	if err := json.NewDecoder(r.Body).Decode(&requestBody); err != nil {
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	// Update privacy setting in database
	err := updatePrivacySetting(userID, requestBody.IsPrivate)
	if err != nil {
		log.Printf("Error updating privacy setting: %v", err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	response := map[string]interface{}{
		"message":   "Privacy setting updated successfully",
		"isPrivate": requestBody.IsPrivate,
		"status":    "success",
	}

	json.NewEncoder(w).Encode(response)
}

// Helper functions (need to be implemented)

func getUserProfile(userID int) (*models.User, error) {
	db := sqlite.DB

	query := `
        SELECT id, email, firstName, lastName, dob, profile_picture, username, about, is_private, created_at
        FROM users WHERE id = ?`

	var user models.User
	err := db.QueryRow(query, userID).Scan(
		&user.ID, &user.Email, &user.FirstName, &user.LastName,
		&user.Dob, &user.Pfp, &user.Username, &user.About,
		&user.IsPrivate, &user.CreatedAt,
	)

	return &user, err
}

func checkProfileAccess(currentUserID, profileID int, isPrivate bool) (canView bool, isFollowing bool) {
	// If it's the user's own profile, they can always view it
	if currentUserID == profileID {
		return true, false
	}

	// If profile is public, anyone can view
	// no need to check privacy if user is following
	// if !isPrivate {
	// 	return true, false
	// }

	// Check if current user follows this private profile
	db := sqlite.DB
	query := `SELECT status FROM followers WHERE follower_id = ? AND following_id = ?`

	var status string
	err := db.QueryRow(query, currentUserID, profileID).Scan(&status)
	if err != nil {
		return false, false
	}

	isFollowing = (status == "accepted")
	return isFollowing, isFollowing
}

func updateUserProfile(userID int, firstName, lastName, nickname, about, avatarPath string, isPrivate bool) error {
	db := sqlite.DB

	var query string
	var args []interface{}

	if avatarPath != "" {
		query = `
            UPDATE users 
            SET firstName = ?, lastName = ?, username = ?, about = ?, profile_picture = ?, is_private = ?
            WHERE id = ?`
		args = []interface{}{firstName, lastName, nickname, about, avatarPath, isPrivate, userID}
	} else {
		query = `
            UPDATE users 
            SET firstName = ?, lastName = ?, username = ?, about = ?, is_private = ?
            WHERE id = ?`
		args = []interface{}{firstName, lastName, nickname, about, isPrivate, userID}
	}

	_, err := db.Exec(query, args...)
	return err
}

func canViewFollowersList(currentUserID, profileID int) bool {
	// Users can always view their own followers
	if currentUserID == profileID {
		return true
	}

	// Check if profile is public or if current user follows them
	canView, _ := checkProfileAccess(currentUserID, profileID, false)
	return canView
}

func canViewFollowingList(currentUserID, profileID int) bool {
	// Same logic as followers list
	return canViewFollowersList(currentUserID, profileID)
}

func getFollowersList(userID int) ([]map[string]interface{}, error) {
	db := sqlite.DB

	query := `
        SELECT u.id, u.firstName, u.lastName, u.profile_picture, u.username
        FROM users u
        JOIN followers f ON u.id = f.follower_id
        WHERE f.following_id = ? AND f.status = 'accepted'
        ORDER BY u.firstName, u.lastName`

	rows, err := db.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var followers []map[string]interface{}
	for rows.Next() {
		var id int
		var firstName, lastName, avatar, username sql.NullString

		err := rows.Scan(&id, &firstName, &lastName, &avatar, &username)
		if err != nil {
			return nil, err
		}

		follower := map[string]interface{}{
			"id":        id,
			"firstName": firstName.String,
			"lastName":  lastName.String,
			"avatar":    avatar.String,
			"username":  username.String,
		}
		followers = append(followers, follower)
	}

	return followers, nil
}

func getFollowingList(userID int) ([]map[string]interface{}, error) {
	db := sqlite.DB

	query := `
        SELECT u.id, u.firstName, u.lastName, u.profile_picture, u.username
        FROM users u
        JOIN followers f ON u.id = f.following_id
        WHERE f.follower_id = ? AND f.status = 'accepted'
        ORDER BY u.firstName, u.lastName`

	rows, err := db.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var following []map[string]interface{}
	for rows.Next() {
		var id int
		var firstName, lastName, avatar, nickname sql.NullString

		err := rows.Scan(&id, &firstName, &lastName, &avatar, &nickname)
		if err != nil {
			return nil, err
		}

		user := map[string]interface{}{
			"id":        id,
			"firstName": firstName.String,
			"lastName":  lastName.String,
			"avatar":    avatar.String,
			"username":  nickname.String,
		}
		following = append(following, user)
	}

	return following, nil
}

func getPostsCount(userID int) (int, error) {
	db := sqlite.DB

	query := `SELECT COUNT(*) FROM posts WHERE user_id = ?`
	var count int
	err := db.QueryRow(query, userID).Scan(&count)
	if err != nil {
		return 0, err
	}
	log.Printf("Posts count for user %d: %d", userID, count)

	return count, nil
}

func getPosts(userID int) ([]models.Post, error) {
	db := sqlite.DB

	query := `SELECT * FROM posts WHERE user_id = ?`
	rows, err := db.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var posts []models.Post
	for rows.Next() {
		var p models.Post
		if err := rows.Scan(&p.ID, &p.UserID, &p.Content, &p.Privacy, &p.Image, &p.Gif, &p.Likes, &p.CreatedAt); err != nil {
			return nil, err
		}
		posts = append(posts, p)
	}

	return posts, nil
}

func updatePrivacySetting(userID int, isPrivate bool) error {
	db := sqlite.DB

	query := `UPDATE users SET isPrivate = ? WHERE id = ?`
	_, err := db.Exec(query, isPrivate, userID)
	return err
}

func isValidImageType(filename string) bool {
	ext := strings.ToLower(filepath.Ext(filename))
	validExts := []string{".jpg", ".jpeg", ".png", ".gif"}

	for _, validExt := range validExts {
		if ext == validExt {
			return true
		}
	}
	return false
}

// ListProfilesHandler returns all users as Profiles except the current user
func ListProfilesHandler(w http.ResponseWriter, r *http.Request) {
    // Get current user ID from session cookie
    var currentUserID int
    
    // Try to get session from cookie - but don't fail if there's no session
    cookie, err := r.Cookie("session_id")
    if err == nil && cookie.Value != "" {
        // Use existing ValidateSession function
        userID, err := ValidateSession(cookie.Value)
        if err != nil {
            log.Printf("Invalid session: %v", err)
            currentUserID = 0 // Set to 0 if invalid, will show all users
        } else {
            currentUserID = userID
        }
    } else {
        log.Printf("No session cookie found - showing all users")
        currentUserID = 0 // No session = anonymous user, show all users
    }

    // Build query to exclude current user (only if logged in)
    var query string
    var args []interface{}
    
    if currentUserID > 0 {
        log.Printf("Logged in user %d - excluding from results", currentUserID)
        query = `
            SELECT 
                id, 
                username, 
                firstName || ' ' || lastName AS name, 
                about,
                profile_picture,
                is_private 
            FROM users 
            WHERE id != ?
            ORDER BY firstName, lastName
        `
        args = []interface{}{currentUserID}
    } else {
        log.Printf("Anonymous user - showing all users")
        query = `
            SELECT 
                id, 
                username, 
                firstName || ' ' || lastName AS name, 
                about,
                profile_picture,
                is_private 
            FROM users
            ORDER BY firstName, lastName
        `
        args = []interface{}{}
    }

    rows, err := sqlite.DB.Query(query, args...)
    if err != nil {
        log.Printf("Failed to query users: %v", err)
        http.Error(w, "failed to query users", http.StatusInternalServerError)
        return
    }
    defer rows.Close()

    var profiles []models.Profiles
    for rows.Next() {
        var p models.Profiles
        if err := rows.Scan(&p.ID, &p.Username, &p.Name, &p.About, &p.Pfp, &p.IsPrivate); err != nil {
            log.Printf("Failed to scan user: %v", err)
            http.Error(w, "failed to scan user", http.StatusInternalServerError)
            return
        }
        // Clean up the profile picture path
        if p.Pfp != "" {
            p.Pfp = filepath.Base(p.Pfp)
        }
        profiles = append(profiles, p)
    }
    
    w.Header().Set("Content-Type", "application/json")
    log.Printf("Returning %d profiles (current user ID: %d)", len(profiles), currentUserID)
	log.Printf("Profiles image : %v", profiles[0].Pfp)
    json.NewEncoder(w).Encode(profiles)
}