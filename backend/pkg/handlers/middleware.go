package handlers

import (
	"context"
	"net/http"
	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/models"
	"strconv"
)

type contextKey string
const (
    UserIDKey contextKey = "userID"
)

func SessionMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var userID int
		var err error

		// First, try to get session from our session_id cookie
		if cookie, cookieErr := r.Cookie("session_id"); cookieErr == nil {
			userID, err = ValidateSession(cookie.Value)
			if err == nil {
				// Valid session found
				ctx := context.WithValue(r.Context(), contextKey(UserIDKey), userID)
				next.ServeHTTP(w, r.WithContext(ctx))
				return
			}
		}

		// If no valid session cookie, try to extract user ID from request
		// This is a fallback for NextAuth integration
		// Look for user ID in query parameters or headers
		userIDStr := r.URL.Query().Get("userId")
		if userIDStr == "" {
			userIDStr = r.Header.Get("X-User-ID")
		}

		if userIDStr != "" {
			if uid, parseErr := strconv.Atoi(userIDStr); parseErr == nil {
				// Verify user exists in database
				if _, userErr := models.GetUserByID(sqlite.DB, uid); userErr == nil {
					ctx := context.WithValue(r.Context(), contextKey(UserIDKey), uid)
					next.ServeHTTP(w, r.WithContext(ctx))
					return
				}
			}
		}

		http.Error(w, "Unauthorized", http.StatusUnauthorized)
	})
}
