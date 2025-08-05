package handlers

import (
	"encoding/json"
	"net/http"
	"social-network/backend/pkg/db/sqlite"
)

type UserResponse struct {
	ID        int    `json:"id"`
	Username  string `json:"username"`
	FirstName string `json:"firstName"`
	LastName  string `json:"lastName"`
}

// GetCurrentUserHandler returns the currently authenticated user
func GetCurrentUserHandler(w http.ResponseWriter, r *http.Request) {
	// Get session from cookie or however you handle sessions
	sessionID := getSessionFromRequest(r) // You'll need to implement this
	
	if sessionID == "" {
		http.Error(w, "not authenticated", http.StatusUnauthorized)
		return
	}

	// Get user ID from session
	userID := getUserIDFromSession(sessionID) // You'll need to implement this
	
	if userID == 0 {
		http.Error(w, "invalid session", http.StatusUnauthorized)
		return
	}

	// Get user details
	var user UserResponse
	err := sqlite.DB.QueryRow(`
		SELECT id, username, firstName, lastName 
		FROM users 
		WHERE id = ?
	`, userID).Scan(&user.ID, &user.Username, &user.FirstName, &user.LastName)

	if err != nil {
		http.Error(w, "user not found", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(user)
}

// Helper functions - you'll need to implement these based on your session management
func getSessionFromRequest(r *http.Request) string {
	// Get session from cookie
	cookie, err := r.Cookie("session_id")
	if err != nil {
		return ""
	}
	return cookie.Value
}

func getUserIDFromSession(sessionID string) int {
	// Query your sessions table to get user ID
	var userID int
	err := sqlite.DB.QueryRow("SELECT user_id FROM sessions WHERE session_id = ?", sessionID).Scan(&userID)
	if err != nil {
		return 0
	}
	return userID
}