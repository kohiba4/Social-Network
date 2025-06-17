package handlers

import (
	"encoding/json"
	"log"
	"net/http"
	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/models"
	"time"
)

func CreatePostHandler(w http.ResponseWriter, r *http.Request) {
	if err := r.ParseMultipartForm(10 << 20); err != nil { // 10MB limit
		http.Error(w, "Failed to parse multipart form data", http.StatusBadRequest)
		log.Printf("Multipart form parsing error: %v", err)
		return
	}

	// Get form values from multipart form
	postReq := &models.PostResponse{
		UserID:    r.FormValue("userId"),
		Content:   r.FormValue("text"),
		Privacy:   r.FormValue("privacy"),
		Image:     r.FormValue("photo"),
		Gif:       r.FormValue("video"),
		CreatedAt: time.Now(),
	}

	// Insert the post into the database
	if err := models.CreatePost(sqlite.DB, *postReq); err != nil {
		writeJSONError(w, http.StatusInternalServerError, "Failed to create post: "+err.Error())
		log.Printf("Post creation error: %v", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)

	response := map[string]string{"message": "Post created successfully"}
	if err := json.NewEncoder(w).Encode(response); err != nil {
		writeJSONError(w, http.StatusInternalServerError, "Failed to encode response: "+err.Error())
		return
	}
}

func writeJSONError(w http.ResponseWriter, status int, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]string{"error": message})
}
