package main

import (
    "log"
    "net/http"
    "social-network/backend/pkg/db/sqlite"
    "social-network/backend/pkg/handlers"

    "github.com/gorilla/mux"
)

const serverPort = ":8080"

// ✅ ADD: Panic recovery middleware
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

// ✅ ADD: Request logging middleware
func loggingMiddleware(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        log.Printf("📥 %s %s from %s", r.Method, r.URL.Path, r.RemoteAddr)
        next.ServeHTTP(w, r)
    })
}

func main() {
    if err := sqlite.InitDB(); err != nil {
        log.Fatalf("Failed to initialize database: %v", err)
    }
    log.Println("Database initialized successfully!")

    router := mux.NewRouter()
    
    // ✅ ADD: Middleware in correct order
    router.Use(recoveryMiddleware)  // First - catch all panics
    router.Use(loggingMiddleware)   // Second - log requests
    router.Use(enableCORS)          // Third - handle CORS

    // ✅ FIX: Correct static file serving
    router.PathPrefix("/uploads/").Handler(http.StripPrefix("/uploads/", http.FileServer(http.Dir("./uploads/"))))
    router.PathPrefix("/pkg/db/images/").Handler(http.StripPrefix("/pkg/db/images/", http.FileServer(http.Dir("./pkg/db/images/"))))

    router.HandleFunc("/ping", healthCheckHandler).Methods("GET")

    // Public routes (no authentication required)
    router.HandleFunc("/api/login", handlers.LoginHandler).Methods("POST", "OPTIONS")
    router.HandleFunc("/api/register", handlers.RegisterHandler).Methods("POST", "OPTIONS")
    router.HandleFunc("/api/logout", handlers.LogoutHandler).Methods("POST", "OPTIONS")

    // ✅ FIX: Move ALL profile routes to protected section
    // Protected routes (authentication required)
    protected := router.PathPrefix("/api").Subrouter()
    protected.Use(handlers.SessionMiddleware)
    
    // All profile routes protected
    protected.HandleFunc("/profile/{id:[0-9]+}", handlers.GetProfileHandler).Methods("GET", "OPTIONS")
    protected.HandleFunc("/profile/edit", handlers.EditProfileHandler).Methods("PUT", "OPTIONS")
    protected.HandleFunc("/profile/{id:[0-9]+}/followers", handlers.GetFollowersHandler).Methods("GET", "OPTIONS")
    protected.HandleFunc("/profile/{id:[0-9]+}/following", handlers.GetFollowingHandler).Methods("GET", "OPTIONS")
    protected.HandleFunc("/profile/privacy", handlers.TogglePrivacyHandler).Methods("POST", "OPTIONS")
    
    // Other protected routes
    protected.HandleFunc("/posts", handlers.CreatePostHandler).Methods("POST", "OPTIONS")

    log.Printf("🚀 Server starting on http://localhost%s", serverPort)
    log.Printf("📁 Static files served from: ./uploads/ and ./pkg/db/images/")
    log.Fatal(http.ListenAndServe(serverPort, router))
}

func enableCORS(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        // ✅ ADD: Error handling in CORS middleware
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