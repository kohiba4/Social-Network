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
