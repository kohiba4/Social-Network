package handlers

import (
	"log"
	"social-network/backend/pkg/db/sqlite"
	"time"
)

// CleanupExpiredSessions removes expired sessions from the database
// This should be called periodically (e.g., via a background goroutine)
func CleanupExpiredSessions() {
	_, err := sqlite.DB.Exec("DELETE FROM sessions WHERE expires_at <= ?", time.Now())
	if err != nil {
		log.Printf("Error cleaning up expired sessions: %v", err)
		return
	}
	log.Printf("Cleaned up expired sessions at %v", time.Now())
}

// StartSessionCleanup starts a goroutine that periodically cleans up expired sessions
// Call this once when the server starts
func StartSessionCleanup() {
	go func() {
		ticker := time.NewTicker(1 * time.Hour) // Clean up every hour
		defer ticker.Stop()

		// Clean up immediately on start
		CleanupExpiredSessions()

		for range ticker.C {
			CleanupExpiredSessions()
		}
	}()
	log.Println("Started session cleanup service")
}
