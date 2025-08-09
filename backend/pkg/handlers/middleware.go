package handlers

import (
	// "context"
	// "net/http"
	// "social-network/backend/pkg/db/sqlite"
	// "social-network/backend/pkg/models"
	// "strconv"
)

type contextKey string
const (
    UserIDKey contextKey = "userID"
)

// func SessionMiddleware(next http.Handler) http.Handler {
// 	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
// 		var userID int
// 		var err error
// 		var sessionFound bool

// 		// First, try to get session from our session_id cookie
// 		if cookie, cookieErr := r.Cookie("session_id"); cookieErr == nil {
// 			userID, err = ValidateSession(cookie.Value)
// 			if err == nil {
// 				sessionFound = true
// 				fmt.Printf("✅ Valid session found for user ID: %d\n", userID)
// 			} else {
// 				fmt.Printf("❌ Session validation failed: %v\n", err)
// 			}
// 		}

// 		// If no valid session cookie, try to extract user ID from request
// 		if !sessionFound {
// 			userIDStr := r.URL.Query().Get("userId")
// 			if userIDStr == "" {
// 				userIDStr = r.Header.Get("X-User-ID")
// 			}

// 			if userIDStr != "" {
// 				if uid, parseErr := strconv.Atoi(userIDStr); parseErr == nil {
// 					// Verify user exists in database
// 					if _, userErr := models.GetUserByID(sqlite.DB, uid); userErr == nil {
// 						userID = uid
// 						sessionFound = true
// 						// fmt.Printf("✅ Valid user ID from header/query: %d\n", userID)
// 					}
// 				}
// 			}
// 		}

// 		if sessionFound {
// 			// ✅ ALWAYS set valid integer context
// 			ctx := context.WithValue(r.Context(), contextKey("userID"), userID)
// 			next.ServeHTTP(w, r.WithContext(ctx))
// 			return
// 		}

// 		// ✅ IMPORTANT: Don't set nil context - return unauthorized instead
// 		fmt.Printf("❌ No valid session found for %s %s\n", r.Method, r.URL.Path)
// 		http.Error(w, "Unauthorized", http.StatusUnauthorized)
// 	})
// }

// this is used when authentication is optional
// func OptionalAuthMiddleware(next http.Handler) http.Handler {
//     return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
//         var userID int

//         // First try session cookie
//         if cookie, cookieErr := r.Cookie("session_id"); cookieErr == nil {
//             if uid, err := ValidateSession(cookie.Value); err == nil {
//                 userID = uid
//             }
//         }

//         // If no valid session, try header
//         if userID == 0 {
//             if userIDStr := r.Header.Get("X-User-ID"); userIDStr != "" {
//                 if uid, err := strconv.Atoi(userIDStr); err == nil {
//                     // Verify user exists in database
//                     if _, userErr := models.GetUserByID(sqlite.DB, uid); userErr == nil {
//                         userID = uid
//                     }
//                 }
//             }
//         }

//         // Add userID to context (will be 0 if no auth found)
//         ctx := context.WithValue(r.Context(), UserIDKey, userID)
//         next.ServeHTTP(w, r.WithContext(ctx))
//     })
// }