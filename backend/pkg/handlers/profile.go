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
	Email       string `json:"email,omitempty"`
	FirstName   string `json:"firstName"`
	LastName    string `json:"lastName"`
	DateOfBirth string `json:"dateOfBirth,omitempty"`
	Pfp         string `json:"pfp"`
	Username    string `json:"username"`
	About       string `json:"about"`
	IsPrivate   bool   `json:"isPrivate"`
	IsFollowing bool   `json:"isFollowing,omitempty"`
	CanView     bool   `json:"canView"`
	CreatedAt   string `json:"createdAt"`
}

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

	// log.Printf("🔍 Getting profile for user ID: %d", profileID)

	// Get profile from database using our internal function
	profile, err := getUserProfile(profileID)
	if err != nil {
		log.Printf("❌ Error getting profile: %v", err)
		http.Error(w, "Profile not found", http.StatusNotFound)
		return
	}

	log.Printf("\n ✅ Profile found: %+v", profile)

	// Return profile data
	json.NewEncoder(w).Encode(profile)

	log.Printf("🔍 Profile query result: %+v", profile)
	log.Printf("🔍 Created_at field: %s", profile.CreatedAt)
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
		if err := os.MkdirAll(uploadDir, 0755); err != nil {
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
		if err := os.MkdirAll(uploadDir, 0755); err != nil {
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
