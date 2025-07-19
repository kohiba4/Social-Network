package main

import (
	"log"
	"net/http"
	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/handlers"

	"github.com/gorilla/mux"
)

const serverPort = ":8080"

func main() {
	if err := sqlite.InitDB(); err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	log.Println("Database initialized successfully!")

	router := mux.NewRouter()
	router.Use(enableCORS)

	// Serve static files (uploaded images)
	router.PathPrefix("/pkg/db/images/").Handler(http.StripPrefix("/pkg/db/images/", http.FileServer(http.Dir("./pkg/db/images/"))))

	router.HandleFunc("/ping", healthCheckHandler).Methods("GET")

	// Public routes (no authentication required)
	router.HandleFunc("/api/login", handlers.LoginHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/register", handlers.RegisterHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/logout", handlers.LogoutHandler).Methods("POST", "OPTIONS")
	// router.HandleFunc("/api/profiles", handlers.ListProfilesHandler).Methods("GET", "OPTIONS")

	// Temporarily make profile routes public for testing
	// router.HandleFunc("/api/profile/{id:[0-9]+}", handlers.GetProfileHandler).Methods("GET", "OPTIONS")
	router.HandleFunc("/api/profile/edit", handlers.EditProfileHandler).Methods("PUT", "OPTIONS")

	 // Public routes with optional auth
    publicWithAuth := router.PathPrefix("/api").Subrouter()
    publicWithAuth.Use(handlers.OptionalAuthMiddleware)
    publicWithAuth.HandleFunc("/profiles", handlers.ListProfilesHandler).Methods("GET", "OPTIONS")

	// Protected routes (authentication required)
	protected := router.PathPrefix("/api").Subrouter()
	protected.Use(handlers.SessionMiddleware)
	protected.HandleFunc("/profile/{id:[0-9]+}", handlers.GetProfileHandler).Methods("GET", "OPTIONS")
	protected.HandleFunc("/posts", handlers.CreatePostHandler).Methods("POST", "OPTIONS")
	protected.HandleFunc("/profile/{id:[0-9]+}/followers", handlers.GetFollowersHandler).Methods("GET", "OPTIONS")
	protected.HandleFunc("/profile/{id:[0-9]+}/following", handlers.GetFollowingHandler).Methods("GET", "OPTIONS")
	protected.HandleFunc("/profile/privacy", handlers.TogglePrivacyHandler).Methods("POST", "OPTIONS")
	protected.HandleFunc("/profile/{id:[0-9]+}/follow", handlers.FollowRequestsHandler).Methods("POST", "OPTIONS")
	protected.HandleFunc("/notifications/stream", handlers.NotificationsHandler).Methods("GET", "OPTIONS") //
	protected.HandleFunc("/notifications", handlers.GetNotificationsHandler).Methods("GET", "OPTIONS") //
	protected.HandleFunc("/notifications/mark-read", handlers.MarkAsReadHandler).Methods("POST", "OPTIONS")



	log.Printf("http://localhost%s", serverPort)
	log.Fatal(http.ListenAndServe(serverPort, router))
}

func enableCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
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
