package handlers

import (
	"encoding/json"
	"net/http"
	"social-network/backend/pkg/models"
)

func CreatePostHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var postReq models.PostResponse
	if err := json.NewDecoder(r.Body).Decode(&postReq); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	//insert the post into the database
	if err := models.CreatePost(w, r, postReq); err != nil {
		http.Error(w, "Failed to create post: "+err.Error(), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusCreated)
	response := map[string]string{"message": "Post created successfully"}
	if err := json.NewEncoder(w).Encode(response); err != nil {
		http.Error(w, "Failed to encode response: "+err.Error(), http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(postReq)
}
