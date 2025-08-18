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
	"strconv"
	"strings"
	"time"

	"social-network/pkg/db/sqlite"
	"social-network/pkg/models"

	"github.com/gorilla/mux"
)

// ProfileResponse represents profile data for API responses
// type ProfileResponse struct {
// 	ID          int    `json:"id"`
// 	Email       string `json:"email,omitempty"`
// 	FirstName   string `json:"firstName"`
// 	LastName    string `json:"lastName"`
// 	DateOfBirth string `json:"dateOfBirth,omitempty"`
// 	Pfp         string `json:"pfp"`
// 	Username    string `json:"username"`
// 	About       string `json:"about"`
// 	IsPrivate   bool   `json:"isPrivate"`
// 	IsFollowing bool   `json:"isFollowing,omitempty"`
// 	CanView     bool   `json:"canView"`
// 	CreatedAt   string `json:"createdAt"`
// }

// Safe user ID extraction helper
func getUserIDFromContext(r *http.Request) (int, error) {
	contextValue := r.Context().Value("userID")
	if contextValue == nil {
		return 0, fmt.Errorf("no userID in context")
	}
	userID, ok := contextValue.(int)
	if !ok {
		return 0, fmt.Errorf("invalid userID type: %T", contextValue)
	}
	log.Printf("✅ User ID from context: %d", userID)
	return userID, nil
}

// GetProfileHandler handles GET /profile/{id}
func GetProfileHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	// Get profile ID from URL path or query parameter
	vars := mux.Vars(r)
	profileIDStr := vars["id"]

	// If no ID in path, try query parameter
	if profileIDStr == "" {
		profileIDStr = r.URL.Query().Get("userId")
	}

	if profileIDStr == "" {
		http.Error(w, "Profile ID required", http.StatusBadRequest)
		return
	}

	profileID, err := strconv.Atoi(profileIDStr)
	if err != nil {
		http.Error(w, "Invalid profile ID", http.StatusBadRequest)
		return
	}

	userIDx := r.Header.Get("X-User-ID")
	if userIDx == "" {
		http.Error(w, "Missing user ID", http.StatusBadRequest)
		return
	}
	currentUserID, err := strconv.Atoi(userIDx)
	if err != nil {
		http.Error(w, "Invalid user ID", http.StatusBadRequest)
		return
	}
	// Get profile from database using our internal function
	profile, err := getUserProfile(profileID)
	if err != nil {
		log.Printf("❌ Error getting profile: %v", err)
		http.Error(w, "Profile not found", http.StatusNotFound)
		return
	}

	// Check if current user can view this profile
	// if currentUserID == 0
	canView, isFollowing := checkProfileAccess(currentUserID, profileID)

	// check if user has previously requested to follow this profile
	hasRequested, err := HasRequested(sqlite.DB, currentUserID, profileID)
	if err != nil {
		log.Printf("Error checking follow request status: %v", err)
		hasRequested = false
	}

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

	// get posts count
	var postsCount int
	postsCount, err = getPostsCount(profileID)
	if err != nil {
		log.Printf("Error getting posts count: %v", err)
		postsCount = 0
	}
	// get posts
	var posts []models.Post
	posts, err = getPosts(profileID, currentUserID)
	if err != nil {
		log.Printf("Error getting posts: %v", err)
		posts = nil
	}

	// Build response based on privacy and access rights
	response := models.ProfileResponse{
		ID:                 profile.ID,
		FirstName:          profile.FirstName,
		LastName:           profile.LastName,
		Pfp:                profile.Pfp,
		Cover:              profile.Cover,
		Username:           profile.Username,
		About:              profile.About,
		IsPrivate:          profile.IsPrivate,
		IsFollowing:        isFollowing,
		HasRequestedFollow: hasRequested,
		CanView:            canView,
		CreatedAt:          profile.CreatedAt,
		Followers:          followersCount,
		Following:          followingCount,
		Posts:              posts,
		PostsCount:         postsCount,
	}

	// Add sensitive info only if it's the user's own profile
	if currentUserID == profileID {
		response.Email = profile.Email
		response.DateOfBirth = profile.Dob
	}

	// If can't view private profile, return limited info
	if !canView && profile.IsPrivate {
		response = models.ProfileResponse{
			ID:                 profile.ID,
			FirstName:          profile.FirstName,
			LastName:           profile.LastName,
			Pfp:                profile.Pfp,
			Cover:              profile.Cover,
			IsPrivate:          true,
			HasRequestedFollow: hasRequested,
			CanView:            false,
			Followers:          followersCount,
			Following:          followingCount,
			PostsCount:         postsCount,
		}
	}

	json.NewEncoder(w).Encode(response)
}

// EditProfileHandler handles PUT /profile/edit
func EditProfileHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	userID, err := getUserIDFromContext(r)
	if err != nil {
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
			http.Error(w, "Unauthorized", http.StatusUnauthorized)
			return
		}
	}

	err = r.ParseMultipartForm(10 << 20)
	if err != nil {
		http.Error(w, "Error parsing form", http.StatusBadRequest)
		return
	}

	firstName := r.FormValue("firstName")
	lastName := r.FormValue("lastName")
	username := r.FormValue("username")
	about := r.FormValue("about")
	isPrivateStr := r.FormValue("isPrivate")

	// Add username validation and sanitization
	if username != "" {
		// Remove all whitespace from username
		username = strings.ReplaceAll(username, " ", "")
		// Optional: Also remove tabs, newlines, etc.
		username = strings.ReplaceAll(username, "\t", "")
		username = strings.ReplaceAll(username, "\n", "")
		username = strings.ReplaceAll(username, "\r", "")

		// Validate username (no spaces allowed)
		if strings.Contains(username, " ") {
			http.Error(w, "Username cannot contain spaces", http.StatusBadRequest)
			return
		}

		// Optional: Add length validation
		if len(username) < 3 || len(username) > 20 {
			http.Error(w, "Username must be between 3 and 20 characters", http.StatusBadRequest)
			return
		}
	}

	log.Printf("🔍 Form values received:")
	log.Printf("firstName: %s", r.FormValue("firstName"))
	log.Printf("lastName: %s", r.FormValue("lastName"))
	log.Printf("username: %s", r.FormValue("username"))
	// log.Printf("about: %s", r.FormValue("about"))
	log.Printf("isPrivate: %s", r.FormValue("isPrivate"))

	isPrivate := false
	if isPrivateStr == "true" || isPrivateStr == "1" {
		isPrivate = true
	}

	_, avatarHeader, avatarErr := r.FormFile("avatar")
	if avatarErr == nil {
		log.Printf("✅ Avatar file received: %s", avatarHeader.Filename)
	}

	_, coverHeader, coverErr := r.FormFile("cover")
	if coverErr == nil {
		log.Printf("✅ Cover file received: %s", coverHeader.Filename)
	}

	// Handle AVATAR upload
	avatarPath := ""
	avatarFile, avatarHeader, avatarErr := r.FormFile("avatar")
	if avatarErr == nil {
		defer avatarFile.Close()

		if !isValidImageType(avatarHeader.Filename) {
			http.Error(w, "Invalid avatar image type", http.StatusBadRequest)
			return
		}

		uploadDir := "uploads/avatars"
		if err := os.MkdirAll(uploadDir, 0o755); err != nil {
			http.Error(w, "Internal server error", http.StatusInternalServerError)
			return
		}

		ext := filepath.Ext(avatarHeader.Filename)
		filename := fmt.Sprintf("avatar_%d_%d%s", userID, time.Now().Unix(), ext)
		avatarPath = filepath.Join(uploadDir, filename)

		dst, err := os.Create(avatarPath)
		if err != nil {
			http.Error(w, "Internal server error", http.StatusInternalServerError)
			return
		}
		defer dst.Close()

		if _, err := io.Copy(dst, avatarFile); err != nil {
			http.Error(w, "Internal server error", http.StatusInternalServerError)
			return
		}
	}

	// Handle COVER upload
	coverPath := ""
	coverFile, coverHeader, coverErr := r.FormFile("cover")
	if coverErr == nil {
		defer coverFile.Close()

		if !isValidImageType(coverHeader.Filename) {
			http.Error(w, "Invalid cover image type", http.StatusBadRequest)
			return
		}

		uploadDir := "uploads/covers"
		if err := os.MkdirAll(uploadDir, 0o755); err != nil {
			http.Error(w, "Internal server error", http.StatusInternalServerError)
			return
		}

		ext := filepath.Ext(coverHeader.Filename)
		filename := fmt.Sprintf("cover_%d_%d%s", userID, time.Now().Unix(), ext)
		coverPath = filepath.Join(uploadDir, filename)

		dst, err := os.Create(coverPath)
		if err != nil {
			http.Error(w, "Internal server error", http.StatusInternalServerError)
			return
		}
		defer dst.Close()

		if _, err := io.Copy(dst, coverFile); err != nil {
			http.Error(w, "Internal server error", http.StatusInternalServerError)
			return
		}
	}

	// Update profile with both avatar and cover paths
	err = updateUserProfile(userID, firstName, lastName, username, about, avatarPath, coverPath, isPrivate)
	if err != nil {
		log.Printf("Error updating profile: %v", err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	updatedProfile, err := getUserProfile(userID)
	if err != nil {
		log.Printf("Warning: profile updated but fetch failed: %v", err)
	}

	response := map[string]interface{}{
		"message": "Profile updated successfully",
		"status":  "success",
	}
	if updatedProfile != nil {
		response["pfp"] = updatedProfile.Pfp
		response["cover"] = updatedProfile.Cover
		response["firstName"] = updatedProfile.FirstName
		response["lastName"] = updatedProfile.LastName
		response["username"] = updatedProfile.Username
		response["about"] = updatedProfile.About
		response["isPrivate"] = updatedProfile.IsPrivate
	}

	json.NewEncoder(w).Encode(response)
}

// Helper functions (need to be implemented)

func getUserProfile(userID int) (*models.User, error) {
	db := sqlite.DB

	query := `SELECT id, email, firstName, lastName, dob, profile_picture, cover, username, about, is_private, created_at FROM users WHERE id = ?`
	var user models.User
	var pfp, cover sql.NullString
	var firstName, lastName, username, about sql.NullString
	var createdAt sql.NullTime

	// log.Printf("🔍 Executing query for user ID: %d\n", userID)

	err := db.QueryRow(query, userID).Scan(
		&user.ID, &user.Email, &firstName, &lastName,
		&user.Dob, &pfp, &cover, &username, &about,
		&user.IsPrivate, &createdAt,
	)
	if err != nil {
		log.Printf("❌ Database error: %v", err)
		return nil, err
	}

	// Handle nullable string fields
	if firstName.Valid {
		user.FirstName = firstName.String
	}
	if lastName.Valid {
		user.LastName = lastName.String
	}
	if username.Valid {
		user.Username = username.String
	}
	if about.Valid {
		user.About = about.String
	}
	if pfp.Valid {
		user.Pfp = pfp.String
	}
	if cover.Valid {
		user.Cover = cover.String
	}
	if createdAt.Valid {
		user.CreatedAt = createdAt.Time.Format("2006-01-02T15:04:05Z")
	} else {
		user.CreatedAt = ""
	}

	log.Printf("✅ User profile retrieved successfully: %+v\n", user)
	return &user, nil
}

func checkProfileAccess(currentUserID, profileID int) (canView bool, isFollowing bool) {
	// If it's the user's own profile, they can always view it
	if currentUserID == profileID {
		return true, false
	}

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

func isValidImageType(filename string) bool {
	ext := strings.ToLower(filepath.Ext(filename))
	validExts := []string{".jpg", ".jpeg", ".png", ".gif", ".svg"}
	for _, validExt := range validExts {
		if ext == validExt {
			return true
		}
	}
	return false
}

func updateUserProfile(userID int, firstName, lastName, username, about, avatarPath, coverPath string, isPrivate bool) error {
	db := sqlite.DB
	var query string
	var args []interface{}

	// Build query based on what needs to be updated
	if avatarPath != "" && coverPath != "" {
		query = `UPDATE users SET firstName = ?, lastName = ?, username = ?, about = ?, profile_picture = ?, cover = ?, is_private = ? WHERE id = ?`
		args = []interface{}{firstName, lastName, username, about, avatarPath, coverPath, isPrivate, userID}
	} else if avatarPath != "" {
		query = `UPDATE users SET firstName = ?, lastName = ?, username = ?, about = ?, profile_picture = ?, is_private = ? WHERE id = ?`
		args = []interface{}{firstName, lastName, username, about, avatarPath, isPrivate, userID}
	} else if coverPath != "" {
		query = `UPDATE users SET firstName = ?, lastName = ?, username = ?, about = ?, cover = ?, is_private = ? WHERE id = ?`
		args = []interface{}{firstName, lastName, username, about, coverPath, isPrivate, userID}
	} else {
		query = `UPDATE users SET firstName = ?, lastName = ?, username = ?, about = ?, is_private = ? WHERE id = ?`
		args = []interface{}{firstName, lastName, username, about, isPrivate, userID}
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
	canView, _ := checkProfileAccess(currentUserID, profileID)
	return canView
}

func canViewFollowingList(currentUserID, profileID int) bool {
	// Same logic as followers list
	return canViewFollowersList(currentUserID, profileID)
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

func GetFollowersListHandler(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	profileID, err := strconv.Atoi(vars["id"])
	if err != nil {
		http.Error(w, "Invalid profile ID", http.StatusBadRequest)
		return
	}

	followers, err := getFollowersList(profileID)
	if err != nil {
		http.Error(w, "Failed to retrieve followers", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(followers)
}

func GetFollowingListHandler(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	profileID, err := strconv.Atoi(vars["id"])
	if err != nil {
		http.Error(w, "Invalid profile ID", http.StatusBadRequest)
		return
	}

	following, err := getFollowingList(profileID)
	if err != nil {
		http.Error(w, "Failed to retrieve following", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(following)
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

// Updated getPosts function with proper privacy filtering
func getPosts(userID int, currentUserID int) ([]models.Post, error) {
	db := sqlite.DB

	log.Printf("getPosts called - userID: %d, currentUserID: %d", userID, currentUserID)

	// Complex query that handles all privacy levels
	query := `
    SELECT p.id, p.user_id, p.content, p.privacy, 
           COALESCE(p.image, '') as image, 
           COALESCE(p.gif, '') as gif,
           (SELECT COUNT(*) FROM likes_dislikes WHERE post_id = p.id AND is_like = 1) as likes,
           p.created_at,
           u.id, u.username, COALESCE(u.profile_picture, '') as profile_picture
    FROM posts p
    INNER JOIN users u ON p.user_id = u.id
    WHERE p.user_id = ? 
    AND (
        -- Case 1: Public posts (visible to everyone)
        p.privacy = 'public'
        
        -- Case 2: User viewing their own posts (visible regardless of privacy)
        OR p.user_id = ?
        
        -- Case 3: Private posts where currentUser is an accepted follower
        OR (p.privacy = 'private' AND EXISTS (
            SELECT 1 FROM followers f 
            WHERE f.following_id = p.user_id 
            AND f.follower_id = ? 
            AND f.status = 'accepted'
        ))
        
        -- Case 4: Almost-private posts where currentUser has specific visibility
        OR (p.privacy = 'almost-private' AND EXISTS (
            SELECT 1 FROM post_visibility pv 
            WHERE pv.post_id = p.id 
            AND pv.user_id = ?
        ))
    )
    ORDER BY p.created_at DESC
    `

	log.Printf("Executing query with parameters: userID=%d, currentUserID=%d (x3)", userID, currentUserID)

	rows, err := db.Query(query, userID, currentUserID, currentUserID, currentUserID)
	if err != nil {
		log.Printf("Error executing getPosts query: %v", err)
		return nil, err
	}
	defer rows.Close()

	var posts []models.Post
	rowCount := 0

	for rows.Next() {
		rowCount++
		var p models.Post
		var user models.PostUser

		if err := rows.Scan(&p.ID, &p.UserID, &p.Content, &p.Privacy, &p.Image, &p.Gif, &p.Likes, &p.CreatedAt,
			&user.ID, &user.Username, &user.ProfileImage); err != nil {
			log.Printf("Error scanning post row %d: %v", rowCount, err)
			return nil, err
		}

		// Clean up image paths - remove backend prefix
		user.ProfileImage = strings.TrimPrefix(user.ProfileImage, "backend/pkg/db")
		user.ProfileImage = strings.TrimPrefix(user.ProfileImage, "/backend/pkg/db")
		p.Image = strings.TrimPrefix(p.Image, "backend/pkg/db")
		p.Image = strings.TrimPrefix(p.Image, "/backend/pkg/db")

		log.Printf("Found post %d: ID=%d, UserID=%d, Privacy=%s, Content=%.30s...",
			rowCount, p.ID, p.UserID, p.Privacy, p.Content)

		p.User = user
		posts = append(posts, p)
	}

	// Check for any iteration errors
	if err := rows.Err(); err != nil {
		log.Printf("Error during row iteration: %v", err)
		return nil, err
	}

	log.Printf("Found %d posts for user %d that user %d can see", len(posts), userID, currentUserID)

	// Debug: If no posts found, let's check why
	if len(posts) == 0 {
		log.Printf("No posts found. Running debug checks...")

		// Check total posts for this user
		var totalPosts int
		db.QueryRow("SELECT COUNT(*) FROM posts WHERE user_id = ?", userID).Scan(&totalPosts)
		log.Printf("Total posts for user %d: %d", userID, totalPosts)

		// Check if users are following each other
		var followStatus string
		err := db.QueryRow("SELECT status FROM followers WHERE follower_id = ? AND following_id = ?",
			currentUserID, userID).Scan(&followStatus)
		if err == sql.ErrNoRows {
			log.Printf("User %d is not following user %d", currentUserID, userID)
		} else if err == nil {
			log.Printf("Follow status: %s", followStatus)
		}

		// Check privacy distribution
		privacyQuery := `
            SELECT privacy, COUNT(*) 
            FROM posts 
            WHERE user_id = ? 
            GROUP BY privacy
        `
		privacyRows, err := db.Query(privacyQuery, userID)
		if err == nil {
			log.Printf("Privacy distribution for user %d:", userID)
			for privacyRows.Next() {
				var privacy string
				var count int
				privacyRows.Scan(&privacy, &count)
				log.Printf("   - %s: %d posts", privacy, count)
			}
			privacyRows.Close()
		}
	}

	return posts, nil
}

func updatePrivacySetting(userID int, isPrivate bool) error {
	db := sqlite.DB

	query := `UPDATE users SET isPrivate = ? WHERE id = ?`
	_, err := db.Exec(query, isPrivate, userID)
	return err
}

// ListProfilesHandler returns all users as Profiles except the current user
func ListProfilesHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	userIDx := r.Header.Get("X-User-ID")
	if userIDx == "" {
		http.Error(w, "Missing user ID", http.StatusBadRequest)
		return
	}
	currentUserID, err := strconv.Atoi(userIDx)
	if err != nil {
		http.Error(w, "Invalid user ID", http.StatusBadRequest)
		return
	}

	// Build query to exclude current user (only if logged in)
	var query string
	var args []interface{}

	if currentUserID > 0 {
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
		profiles = append(profiles, p)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(profiles)
}

func GetUsernameByID(db *sql.DB, userID int) (string, error) {
	var username string
	query := `SELECT username FROM users WHERE id = ?`
	err := db.QueryRow(query, userID).Scan(&username)
	if err != nil {
		if err == sql.ErrNoRows {
			return "", fmt.Errorf("user not found")
		}
		return "", err
	}
	return username, nil
}

// GetDisplayNameByID returns username if available, otherwise firstName + lastName
func GetDisplayNameByID(db *sql.DB, userID int) (string, error) {
	var username, firstName, lastName sql.NullString
	query := `SELECT username, firstName, lastName FROM users WHERE id = ?`
	err := db.QueryRow(query, userID).Scan(&username, &firstName, &lastName)
	if err != nil {
		if err == sql.ErrNoRows {
			return "", fmt.Errorf("user not found")
		}
		return "", err
	}

	// If username exists and is not empty, use it
	if username.Valid && username.String != "" {
		return username.String, nil
	}

	// Otherwise, use firstName + lastName as fallback
	var displayName string
	if firstName.Valid && firstName.String != "" {
		displayName = firstName.String
	}
	if lastName.Valid && lastName.String != "" {
		if displayName != "" {
			displayName += " " + lastName.String
		} else {
			displayName = lastName.String
		}
	}

	// If we still don't have a display name, return "Unknown User"
	if displayName == "" {
		displayName = "Unknown User"
	}

	return displayName, nil
}

func GetIDByUsername(username string) (int, error) {
	db := sqlite.DB

	var userID int
	query := `SELECT id FROM users WHERE username = ?`
	err := db.QueryRow(query, username).Scan(&userID)
	if err != nil {
		if err == sql.ErrNoRows {
			return 0, fmt.Errorf("user not found")
		}
		return 0, err
	}
	return userID, nil
}
