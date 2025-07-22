package handlers

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"path"
	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/models"
	"social-network/backend/pkg/services"
	"strings"
	"time"

	"golang.org/x/crypto/bcrypt"
)

func saveFile(file io.Reader, filename string) (string, error) {
	// Create the images directory if it doesn't exist
	imagesDir := "pkg/db/images" //store it here (relative to backend/ directory)
	if err := os.MkdirAll(imagesDir, 0755); err != nil {
		return "", fmt.Errorf("failed to create images directory: %v", err)
	}

	//path im storing in the db then in the fetch func im trimming the backend/pkg/db
	dbPath := "backend/pkg/db/images/"

	// Generate unique filename
	ext := strings.ToLower(path.Ext(filename))
	if ext != ".jpg" && ext != ".jpeg" && ext != ".png" && ext != ".gif" {
		return "", fmt.Errorf("unsupported file type: %s", ext)
	}

	newFilename := fmt.Sprintf("%d%s", time.Now().UnixNano(), ext)
	filepath := path.Join(imagesDir, newFilename)

	// Create the destination file
	dst, err := os.Create(filepath)
	if err != nil {
		return "", fmt.Errorf("failed to create file: %v", err)
	}
	defer dst.Close()

	// Copy the uploaded file to the destination file
	if _, err := io.Copy(dst, file); err != nil {
		return "", fmt.Errorf("failed to write file: %v", err)
	}

	// Return the path that should be stored in database (with backend/ prefix for frontend access)
	return path.Join(dbPath, newFilename), nil
}

func LoginHandler(w http.ResponseWriter, r *http.Request) {
	var creds struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	// log.Printf("email: " + creds.Email )
	if err := json.NewDecoder(r.Body).Decode(&creds); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		log.Printf("Request body decode error: %v", err)
		return
	}

	user, err := services.GetUserByEmail(sqlite.DB, creds.Email)
	if err != nil {
		http.Error(w, "User not found", http.StatusUnauthorized)
		log.Printf("User lookup error: %v", err)
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(creds.Password)); err != nil {
		http.Error(w, "Invalid credentials", http.StatusUnauthorized)
		log.Printf("Password comparison error: %v", err)
		return
	}

	newUserPfp := strings.TrimPrefix(user.Pfp, "backend/pkg/db")
	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(creds.Password)); err != nil {
		http.Error(w, "Invalid credentials", http.StatusUnauthorized)
		log.Printf("Password comparison error: %v", err)
		return
	}

	sessionID, err := CreateSession(user.ID)
	if err != nil {
		http.Error(w, "Failed to create session", http.StatusInternalServerError)
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "session_id",
		Value:    sessionID,
		HttpOnly: true,
		Secure:   false, // true in production
		SameSite: http.SameSiteLaxMode,
		MaxAge:   24 * 60 * 60, // 24 hours
	})

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message": "Login successful",
		"user": map[string]interface{}{
			"id":        user.ID,
			"username":  user.Username,
			"email":     user.Email,
			"firstName": user.FirstName,
			"lastName":  user.LastName,
			"pfp":       newUserPfp,
		},
	})
}

func RegisterHandler(w http.ResponseWriter, r *http.Request) {
	// Parse the multipart form data with a max memory of 10MB
	if err := r.ParseMultipartForm(10 << 20); err != nil {
		http.Error(w, "Failed to parse form data", http.StatusBadRequest)
		log.Printf("Form parse error (reg handler): %v", err)
		return
	}

    // Create new user from form data
    newUser := &models.User{
        Username:  r.FormValue("username"),
        FirstName: r.FormValue("firstName"),
        LastName:  r.FormValue("lastName"),
        Email:     r.FormValue("email"),
        Gender:    r.FormValue("gender"),
        Dob:      r.FormValue("dob"),
        About:    r.FormValue("about"),
    }

	// Handle password hashing
	password := r.FormValue("password")
	if password == "" {
		http.Error(w, "Password is required", http.StatusBadRequest)
		return
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		http.Error(w, "Error hashing password", http.StatusInternalServerError)
		log.Printf("Password hashing error: %v", err)
		return
	}
	newUser.PasswordHash = string(hashedPassword)

	// Handle optional profile picture
	file, header, err := r.FormFile("profileImage")
	if err != nil && err != http.ErrMissingFile {
		http.Error(w, "Error processing file upload", http.StatusBadRequest)
		log.Printf("File upload error: %v", err)
		return
	}


	if file != nil {
		defer file.Close()
		filepath, err := saveFile(file, header.Filename)
		if err != nil {
			http.Error(w, "Error saving file", http.StatusInternalServerError)
			log.Printf("File save error: %v", err)
			return
		}
		newUser.Pfp = filepath
	}

	// Create user in database
	if err := services.CreateUser(sqlite.DB, newUser); err != nil {
		http.Error(w, "Error creating user", http.StatusInternalServerError)
		log.Printf("User creation error: %v", err)
		return
	}

	// Send success response
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message": "User registered successfully",
		"user": map[string]interface{}{
			"id":        newUser.ID,
			"username":  newUser.Username,
			"email":     newUser.Email,
			"firstName": newUser.FirstName,
			"lastName":  newUser.LastName,
			"pfp":       newUser.Pfp,
		},
	})
	log.Printf("User registered successfully: %s", newUser.Username)
	log.Printf("User ID: %d", newUser.ID)
	// After inserting the user into the database
	log.Printf("✅ New user created_at: %s", newUser.CreatedAt)
}

func LogoutHandler(w http.ResponseWriter, r *http.Request) {
	// Set response headers early
	w.Header().Set("Content-Type", "application/json")

	// Get session cookie
	cookie, err := r.Cookie("session_id")
	if err != nil || cookie.Value == "" {
		// No active session to logout
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(map[string]string{
			"message": "No active session",
			"status":  "success",
		})
		return
	}

	// Validate session ID format (optional but recommended)
	sessionID := cookie.Value
	if len(sessionID) == 0 {
		http.Error(w, "Invalid session", http.StatusBadRequest)
		return
	}

	// Delete session from database using existing function
	err = DeleteSession(sessionID)
	if err != nil {
		// Log error but don't expose internal details
		log.Printf("Error deleting session %s: %v", sessionID, err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	// Clear session cookie from client
	http.SetCookie(w, &http.Cookie{
		Name:     "session_id",
		Value:    "",
		MaxAge:   -1,    // Immediately expire
		Path:     "/",   // Clear from all paths
		HttpOnly: true,  // Prevent JavaScript access
		Secure:   false, // Set to true in production with HTTPS
		SameSite: http.SameSiteLaxMode,
	})

	// Send success response
	w.WriteHeader(http.StatusOK)
	response := map[string]string{
		"message": "Logged out successfully",
		"status":  "success",
	}

	if err := json.NewEncoder(w).Encode(response); err != nil {
		log.Printf("Error encoding logout response: %v", err)
		// Response already started, can't send error status
		return
	}
}

// // CreateSession creates a new session for the user
// func CreateSession(userID int) (string, error) {
// 	sessionID := generateSessionID()
	
// 	query := `INSERT INTO sessions (session_id, user_id, expires_at) VALUES (?, ?, ?)`
// 	expiresAt := time.Now().Add(24 * time.Hour) // 24 hours from now
	
// 	_, err := sqlite.DB.Exec(query, sessionID, userID, expiresAt)
// 	if err != nil {
// 		return "", err
// 	}
	
// 	return sessionID, nil
// }

// // DeleteSession removes a session from the database
// func DeleteSession(sessionID string) error {
// 	query := `DELETE FROM sessions WHERE session_id = ?`
// 	_, err := sqlite.DB.Exec(query, sessionID)
// 	return err
// }

// // GetUserIDFromSession retrieves user ID from session
// func GetUserIDFromSession(sessionID string) (int, error) {
// 	query := `SELECT user_id FROM sessions WHERE session_id = ? AND expires_at > ?`
	
// 	var userID int
// 	err := sqlite.DB.QueryRow(query, sessionID, time.Now()).Scan(&userID)
// 	if err != nil {
// 		return 0, err
// 	}
	
// 	return userID, nil
// }

// // generateSessionID creates a random session ID
// func generateSessionID() string {
// 	// Simple session ID generation - in production, use crypto/rand
// 	return fmt.Sprintf("sess_%d_%d", time.Now().UnixNano(), rand.Intn(10000))
// }

// // SessionMiddleware validates session from cookie
// func SessionMiddleware(next http.Handler) http.Handler {
// 	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
// 		// Get session cookie
// 		cookie, err := r.Cookie("session_id")
// 		if err != nil {
// 			http.Error(w, "Unauthorized", http.StatusUnauthorized)
// 			return
// 		}

// 		// Validate session and get user ID
// 		userID, err := GetUserIDFromSession(cookie.Value)
// 		if err != nil {
// 			http.Error(w, "Invalid session", http.StatusUnauthorized)
// 			return
// 		}

// 		// Add user ID to request context
// 		ctx := context.WithValue(r.Context(), "userID", userID)
// 		next.ServeHTTP(w, r.WithContext(ctx))
// 	})
// }
