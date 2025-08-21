package handlers

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"path"
	"strings"
	"time"

	"social-network/pkg/db/sqlite"
	"social-network/pkg/models"
	"social-network/pkg/services"

	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
)

func saveFile(file io.Reader, filename string) (string, error) {
	// Create the images directory if it doesn't exist
	imagesDir := "pkg/db/images" // store it here (relative to backend/ directory)
	if err := os.MkdirAll(imagesDir, 0o755); err != nil {
		return "", fmt.Errorf("failed to create images directory: %v", err)
	}

	// path im storing in the db then in the fetch func im trimming the backend/pkg/db
	dbPath := "backend/pkg/db/images/"

	// Generate unique filename
	ext := strings.ToLower(path.Ext(filename))
	if ext != ".jpg" && ext != ".jpeg" && ext != ".png" && ext != ".gif" && ext != ".svg" {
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

	_, err = sqlite.DB.Exec("DELETE FROM sessions WHERE user_id = ?", user.ID)
	if err != nil {
		http.Error(w, "Error clearing old sessions", http.StatusInternalServerError)
		log.Printf("Error clearing sessions: %v", err)
		return
	}

	// ---- NEW: Create a new session ----
	sessionToken := uuid.New().String()
	expiresAt := time.Now().Add(3 * time.Hour)

	_, err = sqlite.DB.Exec(`
        INSERT INTO sessions (user_id, session_token, expires_at) 
        VALUES (?, ?, ?)`,
		user.ID, sessionToken, expiresAt,
	)
	if err != nil {
		http.Error(w, "Error creating session", http.StatusInternalServerError)
		log.Printf("Session insert error: %v", err)
		return
	}

	// Clean up PFP path
	newUserPfp := strings.TrimPrefix(user.Pfp, "backend/pkg/db")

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
		"sessionToken": sessionToken,
		"expiresAt":    expiresAt,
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
		Dob:       r.FormValue("dob"),
		About:     r.FormValue("about"),
		CreatedAt: time.Now(),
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
	log.Printf("New user created_at: %s", newUser.CreatedAt)
}

func ValidateSessionHandler(w http.ResponseWriter, r *http.Request) {
	var payload struct {
		UserID       int    `json:"userId"`
		SessionToken string `json:"sessionToken"`
	}
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	var count int
	err := sqlite.DB.QueryRow(`
        SELECT COUNT(*) FROM sessions 
        WHERE user_id = ? AND session_token = ? AND expires_at > datetime('now')`,
		payload.UserID, payload.SessionToken,
	).Scan(&count)
	if err != nil {
		http.Error(w, "DB error", http.StatusInternalServerError)
		return
	}

	valid := count > 0

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]bool{"valid": valid})
}
