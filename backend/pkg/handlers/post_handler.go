package handlers

import (
	"encoding/json"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"social-network/backend/pkg/db/sqlite"
	"strconv"
	"time"
)

// func CreatePostHandler(w http.ResponseWriter, r *http.Request) {
// 	if r.Method != http.MethodPost {
// 		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
// 		return
// 	}

// 	var postReq models.PostResponse
// 	if err := json.NewDecoder(r.Body).Decode(&postReq); err != nil {
// 		http.Error(w, "Invalid request body", http.StatusBadRequest)
// 		return
// 	}

// 	//insert the post into the database
// 	if err := models.CreatePost(w, r, postReq); err != nil {
// 		http.Error(w, "Failed to create post: "+err.Error(), http.StatusInternalServerError)
// 		return
// 	}
// 	w.WriteHeader(http.StatusCreated)
// 	response := map[string]string{"message": "Post created successfully"}
// 	if err := json.NewEncoder(w).Encode(response); err != nil {
// 		http.Error(w, "Failed to encode response: "+err.Error(), http.StatusInternalServerError)
// 		return
// 	}
// 	w.Header().Set("Content-Type", "application/json")
// 	json.NewEncoder(w).Encode(postReq)
// }

func CreatePostHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	// Parse multipart form
	if err := r.ParseMultipartForm(10 << 20); err != nil {
		http.Error(w, "Failed to parse form data", http.StatusBadRequest)
		return
	}

	// Get form values
	userIdStr := r.FormValue("userId")
	text := r.FormValue("text")
	visibility := r.FormValue("visibility")

	// Convert userId to int
	userId, err := strconv.Atoi(userIdStr)
	if err != nil {
		http.Error(w, "Invalid user ID", http.StatusBadRequest)
		return
	}

	// Handle file uploads
	var photoPath, videoPath string

	// Handle photo upload
	photoFile, photoHeader, err := r.FormFile("photo")
	if err == nil {
		defer photoFile.Close()

		// Create uploads directory if it doesn't exist
		os.MkdirAll("uploads/posts", 0755)

		// Generate unique filename
		photoPath = filepath.Join("uploads/posts", generateFileName(photoHeader.Filename))

		// Save file
		outFile, err := os.Create(photoPath)
		if err != nil {
			http.Error(w, "Failed to save photo", http.StatusInternalServerError)
			return
		}
		defer outFile.Close()

		io.Copy(outFile, photoFile)
	}

	// Handle video upload
	videoFile, videoHeader, err := r.FormFile("video")
	if err == nil {
		defer videoFile.Close()

		// Create uploads directory if it doesn't exist
		os.MkdirAll("uploads/posts", 0755)

		// Generate unique filename
		videoPath = filepath.Join("uploads/posts", generateFileName(videoHeader.Filename))

		// Save file
		outFile, err := os.Create(videoPath)
		if err != nil {
			http.Error(w, "Failed to save video", http.StatusInternalServerError)
			return
		}
		defer outFile.Close()

		io.Copy(outFile, videoFile)
	}

	// Insert post into database
	query := `
        INSERT INTO posts (user_id, text, image_path, video_path, visibility, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    `

	result, err := sqlite.DB.Exec(query, userId, text, photoPath, videoPath, visibility, time.Now())
	if err != nil {
		http.Error(w, "Failed to create post", http.StatusInternalServerError)
		return
	}

	postId, _ := result.LastInsertId()

	// Return success response
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message": "Post created successfully",
		"postId":  postId,
	})
}

// Helper function to generate unique filenames
func generateFileName(originalName string) string {
	ext := filepath.Ext(originalName)
	return strconv.FormatInt(time.Now().UnixNano(), 10) + ext
}
