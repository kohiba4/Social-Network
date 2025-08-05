package handlers

import (
	"fmt"
	"time"
	// "net/http"
	// "context"
	// "rand"
	
	"social-network/backend/pkg/db/sqlite"
	

	"github.com/google/uuid"
)

// CreateSession creates a new session for the user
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

func CreateSession(userID int) (string, error) {
	sessionID := uuid.New().String()
	expiry := time.Now().Add(24 * time.Hour)

	_, err := sqlite.DB.Exec(`
        INSERT INTO sessions (user_id, session_token, expires_at) 
        VALUES (?, ?, ?)`, userID, sessionID, expiry)
	return sessionID, err
}

// DeleteSession removes a session from the database
func DeleteSession(sessionToken string) error {
	_, err := sqlite.DB.Exec("DELETE FROM sessions WHERE session_token = ?", sessionToken)
	return err
}

// GetUserIDFromSession retrieves user ID from session
func GetUserIDFromSession(sessionID string) (int, error) {
	query := `SELECT user_id FROM sessions WHERE session_id = ? AND expires_at > ?`
	
	var userID int
	err := sqlite.DB.QueryRow(query, sessionID, time.Now()).Scan(&userID)
	if err != nil {
		return 0, err
	}
	
	return userID, nil
}

// generateSessionID creates a random session ID
// func generateSessionID() string {
// 	// Simple session ID generation - in production, use crypto/rand
// 	return fmt.Sprintf("sess_%d_%d", time.Now().UnixNano(), rand.Intn(10000))
// }

func ValidateSession(sessionToken string) (int, error) {
	var userID int
	var expiresAt time.Time

	err := sqlite.DB.QueryRow(`
        SELECT user_id, expires_at FROM sessions 
        WHERE session_token = ?`, sessionToken).Scan(&userID, &expiresAt)

	if err != nil {
		return 0, err
	}

	if time.Now().After(expiresAt) {
		// Session expired, delete it
		sqlite.DB.Exec("DELETE FROM sessions WHERE session_token = ?", sessionToken)
		return 0, fmt.Errorf("session expired")
	}

	return userID, nil
}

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
