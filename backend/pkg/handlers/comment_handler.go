package handlers

import (
	"encoding/json"
	"log"
	"net/http"
	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/models"
	"time"
)

func CreateCommentHandler(w http.ResponseWriter, r *http.Request) {

	log.Println("CreateCommentHandler called")
	if err := r.ParseMultipartForm(10 << 20); err != nil { // 10MB limit
		http.Error(w, "Failed to parse multipart form data", http.StatusBadRequest)
		log.Printf("Multipart form parsing error: %v", err)
		return
	}

	commentReq := &models.PostComment{
		UserID:    r.FormValue("userId"),
		PostID:    r.FormValue("postId"),
		Content:   r.FormValue("text"),
		Media:     r.FormValue("media"),
		CreatedAt: time.Now(),
	}

	file, header, err := r.FormFile("mediaFile")
	if err != nil && err != http.ErrMissingFile {
		http.Error(w, "Error processing file upload", http.StatusBadRequest)
		log.Printf("File upload error: %v", err)
		return
	}

	if file != nil {
		filepath, err := saveFile(file, header.Filename)
		if err != nil {
			http.Error(w, "Error saving file", http.StatusInternalServerError)
			log.Printf("File save error: %v", err)
			return
		}
		commentReq.Media = filepath
		defer file.Close()
	}

	if err := models.CreateComment(sqlite.DB, *commentReq); err != nil {
		http.Error(w, "Failed to create comment: "+err.Error(), http.StatusInternalServerError)
		log.Printf("Comment creation error: %v", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	response := map[string]string{"message": "Comment created successfully"}
	if err := json.NewEncoder(w).Encode(response); err != nil {
		http.Error(w, "Failed to encode response: "+err.Error(), http.StatusInternalServerError)
		log.Printf("Response encoding error: %v", err)
		return
	}
}
