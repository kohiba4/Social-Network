package main

import (
	"log"
	"net/http"
	"os"

	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/handlers"

	"github.com/gorilla/mux"
	"social-network/backend/pkg/handlers"

	"github.com/gorilla/mux"
)

const (
	dbFilePath  = "./db/social_network.db"
	sqlFilePath = "./pkg/db/sqlite/db.sql"
	serverPort  = ":8080"
)

func initDatabase() error {
	sqlite.InitDB(dbFilePath)

	queries, err := os.ReadFile(sqlFilePath)
	if err != nil {
		return fmt.Errorf("failed to read SQL file: %w", err)
	}

	_, err = sqlite.DB.Exec(string(queries))
	if err != nil {
		return fmt.Errorf("failed to execute SQL queries: %w", err)
	}

	return nil
}

func main() {
	if err := initDatabase(); err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	log.Println("Database initialized successfully!")

	router := mux.NewRouter()
	router.Use(enableCORS)

	router.HandleFunc("/ping", healthCheckHandler).Methods("GET")

	router.HandleFunc("/api/login", handlers.LoginHandler)
	router.HandleFunc("/api/register", handlers.RegisterHandler)
	router.HandleFunc("/api/posts", handlers.CreatePostHandler)
	router.HandleFunc("/api/logout", handlers.LogoutHandler).Methods("POST")

	protected := router.PathPrefix("/api").Subrouter()
	protected.Use(handlers.SessionMiddleware)
	protected.HandleFunc("/posts", handlers.CreatePostHandler).Methods("POST")
	protected.HandleFunc("/profile/{id:[0-9]+}", handlers.GetProfileHandler).Methods("GET")
	protected.HandleFunc("/profile/edit", handlers.EditProfileHandler).Methods("PUT")
	protected.HandleFunc("/profile/{id:[0-9]+}/followers", handlers.GetFollowersHandler).Methods("GET")
	protected.HandleFunc("/profile/{id:[0-9]+}/following", handlers.GetFollowingHandler).Methods("GET")
	protected.HandleFunc("/profile/privacy", handlers.TogglePrivacyHandler).Methods("POST")

	log.Printf("http://localhost%s", serverPort)
	log.Fatal(http.ListenAndServe(serverPort, router))
}

func enableCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}
		next.ServeHTTP(w, r)
	})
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
