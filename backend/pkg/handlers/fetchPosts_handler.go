package handlers

import (
	"encoding/json"
	"log"
	"net/http"

	"social-network/backend/pkg/services"

	"github.com/gorilla/mux"
)

func FetchUserPostsHandler(w http.ResponseWriter, r *http.Request) {
	log.Print("FetchUserPostsHandler called")
	// Ensure only GET requests are allowed
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	// Get userId from URL parameters
	vars := mux.Vars(r)
	userId := vars["userId"]

	//calling the function to fetch posts from the database
	posts, err := services.FetchUserPosts(userId)
	if err != nil {
		http.Error(w, "Failed to fetch posts", http.StatusInternalServerError)
		log.Printf("Error fetching posts: %v", err)
		return
	}

	// Set content type header
	w.Header().Set("Content-Type", "application/json")

	// Encode and send the response
	if err := json.NewEncoder(w).Encode(posts); err != nil {
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
		log.Printf("Error encoding posts: %v", err)
		return
	}
}

func FetchOwnPostsHandler(w http.ResponseWriter, r *http.Request) {
	log.Print("FetchUserOwnPostsHandler called")
	// Ensure only GET requests are allowed
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	// Get userId from URL parameters
	vars := mux.Vars(r)
	userId := vars["userId"]

	//calling the function to fetch posts from the database
	posts, err := services.FetchUserOwnPosts(userId)
	if err != nil {
		http.Error(w, "Failed to fetch posts", http.StatusInternalServerError)
		log.Printf("Error fetching posts: %v", err)
		return
	}

	// Set content type header
	w.Header().Set("Content-Type", "application/json")

	// Encode and send the response
	if err := json.NewEncoder(w).Encode(posts); err != nil {
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
		log.Printf("Error encoding posts: %v", err)
		return
	}
}
