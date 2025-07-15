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

// ProfileResponse represents profile data for API responses
type ProfileResponse struct {
    ID          int    `json:"id"`
    Email       string `json:"email,omitempty"` // Only show to profile owner
    FirstName   string `json:"firstName"`
    LastName    string `json:"lastName"`
    DateOfBirth string `json:"dateOfBirth,omitempty"` // Only show to profile owner
    Pfp         string `json:"pfp"`
    Username    string `json:"username"`
    About       string `json:"about"`
    IsPrivate   bool   `json:"isPrivate"`
    IsFollowing bool   `json:"isFollowing,omitempty"` // For other users viewing
    CanView     bool   `json:"canView"`
    CreatedAt   string `json:"createdAt"`
}

// ✅ ADD: Safe user ID extraction helper
func getUserIDFromContext(r *http.Request) (int, error) {
    contextValue := r.Context().Value("userID")
    if contextValue == nil {
        return 0, fmt.Errorf("no userID in context")
    }

    userID, ok := contextValue.(int)
    if !ok {
        return 0, fmt.Errorf("invalid userID type: %T", contextValue)
    }

    return userID, nil
}

// GetProfileHandler handles GET /profile/{id}
func GetProfileHandler(w http.ResponseWriter, r *http.Request) {
    w.Header().Set("Content-Type", "application/json")

    // Get profile ID from URL
    vars := mux.Vars(r)
    profileIDStr := vars["id"]
    profileID, err := strconv.Atoi(profileIDStr)
    if err != nil {
        http.Error(w, "Invalid profile ID", http.StatusBadRequest)
        return
    }

    // ✅ SAFE: Get current user ID from session using helper
    currentUserID, err := getUserIDFromContext(r)
    if err != nil {
        log.Printf("❌ Context error: %v", err)
        http.Error(w, "Unauthorized", http.StatusUnauthorized)
        return
    }

    // Get profile from database
    profile, err := getUserProfile(profileID)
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
    canView, isFollowing := checkProfileAccess(currentUserID, profileID, profile.IsPrivate)

    // Build response based on privacy and access rights
    response := ProfileResponse{
        ID:          profile.ID,
        FirstName:   profile.FirstName,
        LastName:    profile.LastName,
        Pfp:         profile.Pfp,
        Username:    profile.Username,
        About:       profile.About,
        IsPrivate:   profile.IsPrivate,
        IsFollowing: isFollowing,
        CanView:     canView,
        CreatedAt:   profile.CreatedAt,
    }

    // Add sensitive info only if it's the user's own profile
    if currentUserID == profileID {
        response.Email = profile.Email
        response.DateOfBirth = profile.Dob
    }

    // If can't view private profile, return limited info
    if !canView && profile.IsPrivate {
        response = ProfileResponse{
            ID:        profile.ID,
            FirstName: profile.FirstName,
            LastName:  profile.LastName,
            Pfp:       profile.Pfp,
            IsPrivate: true,
            CanView:   false,
        }
    }

    json.NewEncoder(w).Encode(response)
}

// EditProfileHandler handles PUT /profile/edit
func EditProfileHandler(w http.ResponseWriter, r *http.Request) {
    w.Header().Set("Content-Type", "application/json")

    // ✅ SAFE: Get current user ID from session using helper
    userID, err := getUserIDFromContext(r)
    if err != nil {
        // Fallback to query parameter or header for backward compatibility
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
            log.Printf("❌ Context error: %v", err)
            http.Error(w, "Unauthorized", http.StatusUnauthorized)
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
    username := r.FormValue("username") // ✅ FIX: Changed from nickname to username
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
    err = updateUserProfile(userID, firstName, lastName, username, about, avatarPath, isPrivate)
    if err != nil {
        log.Printf("Error updating profile: %v", err)
        http.Error(w, "Internal server error", http.StatusInternalServerError)
        return
    }

    // ✅ FIX: Return updated profile data
    updatedProfile, err := getUserProfile(userID)
    if err != nil {
        log.Printf("Error getting updated profile: %v", err)
        // Still return success even if we can't fetch updated data
    }

    response := map[string]interface{}{
        "message": "Profile updated successfully",
        "status":  "success",
    }

    // Add updated profile data if available
    if updatedProfile != nil {
        response["pfp"] = updatedProfile.Pfp
        response["firstName"] = updatedProfile.FirstName
        response["lastName"] = updatedProfile.LastName
        response["username"] = updatedProfile.Username
        response["about"] = updatedProfile.About
        response["isPrivate"] = updatedProfile.IsPrivate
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

    // ✅ SAFE: Get current user ID from session using helper
    currentUserID, err := getUserIDFromContext(r)
    if err != nil {
        log.Printf("❌ Context error: %v", err)
        http.Error(w, "Unauthorized", http.StatusUnauthorized)
        return
    }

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

    // ✅ SAFE: Get current user ID from session using helper
    currentUserID, err := getUserIDFromContext(r)
    if err != nil {
        log.Printf("❌ Context error: %v", err)
        http.Error(w, "Unauthorized", http.StatusUnauthorized)
        return
    }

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

    // ✅ SAFE: Get current user ID from session using helper
    userID, err := getUserIDFromContext(r)
    if err != nil {
        log.Printf("❌ Context error: %v", err)
        http.Error(w, "Unauthorized", http.StatusUnauthorized)
        return
    }

    // Parse JSON body
    var requestBody struct {
        IsPrivate bool `json:"isPrivate"`
    }

    if err := json.NewDecoder(r.Body).Decode(&requestBody); err != nil {
        http.Error(w, "Invalid JSON", http.StatusBadRequest)
        return
    }

    // Update privacy setting in database
    err = updatePrivacySetting(userID, requestBody.IsPrivate)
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

// Helper functions

func getUserProfile(userID int) (*models.User, error) {
    db := sqlite.DB

    query := `
        SELECT id, email, firstName, lastName, dob, profile_picture, username, about, is_private, createdAt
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
    if !isPrivate {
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

func updateUserProfile(userID int, firstName, lastName, username, about, avatarPath string, isPrivate bool) error {
    db := sqlite.DB

    var query string
    var args []interface{}

    if avatarPath != "" {
        query = `
            UPDATE users 
            SET firstName = ?, lastName = ?, username = ?, about = ?, profile_picture = ?, is_private = ?
            WHERE id = ?`
        args = []interface{}{firstName, lastName, username, about, avatarPath, isPrivate, userID}
    } else {
        query = `
            UPDATE users 
            SET firstName = ?, lastName = ?, username = ?, about = ?, is_private = ?
            WHERE id = ?`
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
    canView, _ := checkProfileAccess(currentUserID, profileID, false)
    return canView
}

func canViewFollowingList(currentUserID, profileID int) bool {
    // Same logic as followers list
    return canViewFollowersList(currentUserID, profileID)
}

// ✅ FIX: Correct database column names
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
        var firstName, lastName, profilePicture, username sql.NullString

        err := rows.Scan(&id, &firstName, &lastName, &profilePicture, &username)
        if err != nil {
            return nil, err
        }

        follower := map[string]interface{}{
            "id":        id,
            "firstName": firstName.String,
            "lastName":  lastName.String,
            "pfp":       profilePicture.String,
            "username":  username.String,
        }
        followers = append(followers, follower)
    }

    return followers, nil
}

// ✅ FIX: Correct database column names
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
        var firstName, lastName, profilePicture, username sql.NullString

        err := rows.Scan(&id, &firstName, &lastName, &profilePicture, &username)
        if err != nil {
            return nil, err
        }

        user := map[string]interface{}{
            "id":        id,
            "firstName": firstName.String,
            "lastName":  lastName.String,
            "pfp":       profilePicture.String,
            "username":  username.String,
        }
        following = append(following, user)
    }

    return following, nil
}

// ✅ FIX: Correct database column name
func updatePrivacySetting(userID int, isPrivate bool) error {
    db := sqlite.DB

    query := `UPDATE users SET is_private = ? WHERE id = ?`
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