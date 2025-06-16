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
	if err := r.ParseForm(); err != nil {
		http.Error(w, "Failed to parse form data", http.StatusBadRequest)
		log.Printf("Form parsing error (CreatePostHandler): %v", err)
		return
	}

//creating a new PostResponse from form data parced ^
postReq := &models.PostResponse{
    UserID:    r.FormValue("userId"),
    Content:   r.FormValue("text"),
    Privacy:   r.FormValue("visibility"),
    Image:     r.FormValue("photo"),
    Gif:       r.FormValue("video"),
    CreatedAt: time.Now(),
}

// Insert the post into the database
if err := models.CreatePost(sqlite.DB, *postReq); err != nil {
    writeJSONError(w, http.StatusInternalServerError, "Failed to create post: " + err.Error())
    log.Printf("Post creation error: %v", err)
    return
}

w.Header().Set("Content-Type", "application/json")
w.WriteHeader(http.StatusCreated)

response := map[string]string{"message": "Post created successfully"}
if err := json.NewEncoder(w).Encode(response); err != nil {
    writeJSONError(w, http.StatusInternalServerError, "Failed to encode response: " + err.Error())
    return
}
}

func writeJSONError(w http.ResponseWriter, status int, message string) {
    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(status)
    json.NewEncoder(w).Encode(map[string]string{"error": message})
}
