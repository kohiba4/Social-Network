package main

import (
	"log"
	"net/http"

	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/handlers"

	"github.com/gorilla/mux"
)

const serverPort = ":8080"

// Panic recovery middleware
func recoveryMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		defer func() {
			if err := recover(); err != nil {
				log.Printf("🚨 PANIC RECOVERED: %v", err)
				log.Printf("📍 Request: %s %s", r.Method, r.URL.Path)
				log.Printf("🔍 User-Agent: %s", r.Header.Get("User-Agent"))

				// Send error response
				w.Header().Set("Content-Type", "application/json")
				w.WriteHeader(http.StatusInternalServerError)
				w.Write([]byte(`{"error": "Internal server error", "message": "Server panic recovered"}`))
			}
		}()
		next.ServeHTTP(w, r)
	})
}

// Request logging middleware
// func loggingMiddleware(next http.Handler) http.Handler {
// 	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
// 		log.Printf("📥 %s %s from %s", r.Method, r.URL.Path, r.RemoteAddr)
// 		next.ServeHTTP(w, r)
// 	})
// }

func main() {
	if err := sqlite.InitDB(); err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	log.Println("Database initialized successfully!")

	// Start session cleanup service
	handlers.StartSessionCleanup()

	router := mux.NewRouter()

	// Middleware in correct order
	router.Use(recoveryMiddleware) // First - catch all panics
	// router.Use(loggingMiddleware)  // Second - log requests
	router.Use(enableCORS) // Third - handle CORS

	// FIX: Correct static file serving

	router.PathPrefix("/uploads/").Handler(http.StripPrefix("/uploads/", http.FileServer(http.Dir("./uploads/"))))
	router.PathPrefix("/pkg/db/images/").Handler(http.StripPrefix("/pkg/db/images/", http.FileServer(http.Dir("./pkg/db/images/"))))

	router.HandleFunc("/ping", healthCheckHandler).Methods("GET")

	// Public routes (no authentication required)

	router.HandleFunc("/api/logout", handlers.LogoutHandler).Methods("POST", "OPTIONS")

	// // Temporarily make profile routes public for testing
	// router.HandleFunc("/api/profile/{id:[0-9]+}", handlers.GetProfileHandler).Methods("GET", "OPTIONS")
	// router.HandleFunc("/api/profile/edit", handlers.EditProfileHandler).Methods("PUT", "OPTIONS")

	// Public routes with optional auth
	publicWithAuth := router.PathPrefix("/api").Subrouter()
	// publicWithAuth.Use(handlers.OptionalAuthMiddleware)
	publicWithAuth.HandleFunc("/profiles", handlers.ListProfilesHandler).Methods("GET", "OPTIONS")

	// Protected routes (authentication required)
	protected := router.PathPrefix("/api").Subrouter()
	// protected.Use(handlers.SessionMiddleware)

	// Separate GET and PUT handlers for profile
	protected.HandleFunc("/profile/{id:[0-9]+}", handlers.GetProfileHandler).Methods("GET", "OPTIONS")
	protected.HandleFunc("/profile/edit", handlers.EditProfileHandler).Methods("PUT", "OPTIONS")
	protected.HandleFunc("/profile/{id:[0-9]+}/followers", handlers.GetFollowersListHandler).Methods("GET", "OPTIONS")
	protected.HandleFunc("/profile/{id:[0-9]+}/following", handlers.GetFollowingListHandler).Methods("GET", "OPTIONS")
	// protected.HandleFunc("/profile/privacy", handlers.TogglePrivacyHandler).Methods("POST", "OPTIONS")

	// Other protected routes
	protected.HandleFunc("/posts", handlers.CreatePostHandler).Methods("POST", "OPTIONS")
	protected.HandleFunc("/profile/{id:[0-9]+}/follow", handlers.FollowRequestsHandler).Methods("POST", "OPTIONS")
	protected.HandleFunc("/profile/follow/reject/{notificationId}", handlers.RejectFollowRequestHandler).Methods("POST", "OPTIONS")
	protected.HandleFunc("/profile/follow/accept/{notificationId}", handlers.AcceptFollowRequestHandler).Methods("POST", "OPTIONS")
	protected.HandleFunc("/notifications/stream", handlers.NotificationsHandler).Methods("GET", "OPTIONS") //
	protected.HandleFunc("/notifications", handlers.GetNotificationsHandler).Methods("GET", "OPTIONS")     //
	protected.HandleFunc("/notifications/mark-read", handlers.MarkAsReadHandler).Methods("POST", "OPTIONS")

	// Group x Notifications
	router.HandleFunc("/api/groups/invite/accept/{id}", handlers.AcceptGroupInviteHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/groups/invite/reject/{id}", handlers.RejectGroupInviteHandler).Methods("POST", "OPTIONS")

	router.Use(enableCORS)
	router.HandleFunc("/api/login", handlers.LoginHandler)
	router.HandleFunc("/api/register", handlers.RegisterHandler)
	router.HandleFunc("/api/validate-session", handlers.ValidateSessionHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/posts", handlers.CreatePostHandler)
	router.HandleFunc("/api/posts/{userId}/postFetch", handlers.FetchUserPostsHandler).Methods("GET")
	router.HandleFunc("/api/posts/{userId}/OwnPostFetch", handlers.FetchOwnPostsHandler).Methods("GET")
	router.HandleFunc("/api/postLikes", handlers.FetchLikesHandler).Methods("GET")
	router.HandleFunc("/api/posts/{postId}/{userId}/like", handlers.LikePostHandler).Methods("POST")
	router.HandleFunc("/api/comments", handlers.CreateCommentHandler).Methods("POST")
	router.HandleFunc("/api/posts/{postId}/comments", handlers.FetchCommentsHandler)
	router.HandleFunc("/api/user/{userId}/followers", handlers.FetchFollowers)

	router.PathPrefix("/images/").Handler(http.StripPrefix("/images/", http.FileServer(http.Dir("./pkg/db/images/"))))

	// Groups
	router.HandleFunc("/api/groups", handlers.CreateGroupHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/groups", handlers.GetAllGroupsHandler).Methods("GET", "OPTIONS")
	router.HandleFunc("/api/groups/{id}", handlers.GetGroupByIDHandler).Methods("GET")
	router.HandleFunc("/api/groups/{groupId}/posts", handlers.CreateGroupPostHandler)
	router.HandleFunc("/api/posts/{postId}/{groupId}/{userId}/like", handlers.LikeGroupPostHandler).Methods("POST")
	router.HandleFunc("/api/groups/{id}/postsFetch", handlers.GetGroupPostsHandler).Methods("GET")
	router.HandleFunc("/api/groups/{id}/members", handlers.GetGroupMembersHandler).Methods("GET")
	router.HandleFunc("/api/groups/{id}/search-users", handlers.SearchUsersForGroupHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/groups/{id}/invite", handlers.InviteUserToGroupHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/groups/{id}/search", handlers.GroupUserSearchHandler).Methods("GET", "OPTIONS")
	router.HandleFunc("/api/groups/{id}/request", handlers.RequestToJoinGroupHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/groups/{id:[0-9]+}/events", handlers.CreateGroupEventHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/groups/{id}/events-with-responses", handlers.GetGroupEventsWithResponsesHandler).Methods("GET", "OPTIONS")
	router.HandleFunc("/api/events/{id}/respond", handlers.SubmitEventResponseHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/groups/{id}/events", handlers.GetGroupEventsHandler).Methods("GET", "OPTIONS")
	router.HandleFunc("/api/groups/{id}/requests", handlers.GetJoinRequestsHandler).Methods("GET")
	router.HandleFunc("/api/groups/{id}/requests/accept", handlers.AcceptJoinRequestHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/groups/{id}/requests/reject", handlers.RejectJoinRequestHandler).Methods("POST", "OPTIONS")

	router.HandleFunc("/api/usersList", handlers.UsersListHandler)
	router.HandleFunc("/api/chatMessages", handlers.ChatBoxHandler)
	router.HandleFunc("/api/groupChatMessages", handlers.GroupChatBoxHandler)
	router.HandleFunc("/api/onlineUsers", handlers.OnlineUsersHandler)
	router.HandleFunc("/ws", handlers.HandleConnections)

	go handlers.HandleMessages()

	log.Printf("Server starting on port %s", serverPort)
	log.Fatal(http.ListenAndServe(serverPort, router))
}

func enableCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// ADD: Error handling in CORS middleware
		defer func() {
			if err := recover(); err != nil {
				log.Printf("🚨 CORS middleware panic: %v", err)
				http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			}
		}()

		// Set CORS headers
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:3000")
		w.Header().Set("Access-Control-Allow-Credentials", "true")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With, Accept, Origin, Cache-Control, X-File-Name, X-User-ID")
		w.Header().Set("Access-Control-Expose-Headers", "Authorization")

		// SSE notifications
		// w.Header().Set("Content-Type", "text/event-stream")
		// w.Header().Set("Cache-Control", "no-cache")
		// w.Header().Set("Connection", "keep-alive")
		// Special handling for SSE endpoints
		if r.URL.Path == "/api/notifications/stream" {
			w.Header().Set("Content-Type", "text/event-stream")
			w.Header().Set("Cache-Control", "no-cache")
			w.Header().Set("Connection", "keep-alive")
		}

		// Handle preflight OPTIONS request
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func healthCheckHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	w.Write([]byte(`{"status": "healthy", "message": "Server is running"}`))
}
