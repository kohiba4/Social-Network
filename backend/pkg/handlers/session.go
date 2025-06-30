package handlers

import (
	"fmt"
	"time"

	"social-network/backend/pkg/db/sqlite"
	

	"github.com/google/uuid"
)

func CreateSession(userID int) (string, error) {
	sessionID := uuid.New().String()
	expiry := time.Now().Add(24 * time.Hour)

	_, err := sqlite.DB.Exec(`
        INSERT INTO sessions (user_id, session_token, expires_at) 
        VALUES (?, ?, ?)`, userID, sessionID, expiry)
	return sessionID, err
}

// func GetUserFromSession(sessionID string) (*models.User, error) {
//     // Validate session token
//     // Check expiration
//     // Return user data
// 	var user models.User
// 	err := sqlite.DB.QueryRow(`
// 		SELECT u.id, u.username, u.email
// 		FROM users u
// 		JOIN sessions s ON u.id = s.user_id
// 		WHERE s.session_token = ?`, sessionID).Scan(&user.ID, &user.Username, &user.Email)
// 	if err != nil {
// 		return nil, fmt.Errorf("invalid session token: %w", err)
// 	}
// 	return &user, nil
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

func DeleteSession(sessionToken string) error {
	_, err := sqlite.DB.Exec("DELETE FROM sessions WHERE session_token = ?", sessionToken)
	return err
}
