package handlers

import (
	"database/sql"
	"encoding/json"
	"log"
	"net/http"
	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/models"
	"social-network/backend/pkg/services"
	"time"

	"github.com/gorilla/mux"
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
		CreatedAt: time.Now(),
	}

	file, header, err := r.FormFile("photo")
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
		postReq.Image = filepath
		defer file.Close()
	}

    // Insert the post into the database and get the post ID
    postID, err := services.CreatePost(sqlite.DB, *postReq)
    if err != nil {
        writeJSONError(w, http.StatusInternalServerError, "Failed to create post: "+err.Error())
        log.Printf("Post creation error: %v", err)
        return
    }

    // Handle followers for private/almost-private posts
    followersStr := r.FormValue("followers")
    if followersStr != "" && (postReq.Privacy == "private" || postReq.Privacy == "almost-private") {
        var followers []string
        if err := json.Unmarshal([]byte(followersStr), &followers); err != nil {
            writeJSONError(w, http.StatusBadRequest, "Invalid followers format")
            log.Printf("Followers unmarshal error: %v", err)
            return
        }

        tx, err := sqlite.DB.Begin()
        if err != nil {
            writeJSONError(w, http.StatusInternalServerError, "Failed to start transaction: "+err.Error())
            log.Printf("Transaction start error: %v", err)
            return
        }
        success := true
        for _, userID := range followers {
            _, err := tx.Exec("INSERT INTO post_visibility (post_id, user_id) VALUES (?, ?)", postID, userID)
            if err != nil {
                log.Printf("Error inserting post_visibility: %v", err)
                success = false
                break
            }
        }
        if success {
            if err := tx.Commit(); err != nil {
                writeJSONError(w, http.StatusInternalServerError, "Failed to commit transaction: "+err.Error())
                log.Printf("Transaction commit error: %v", err)
                return
            }
        } else {
            tx.Rollback()
            writeJSONError(w, http.StatusInternalServerError, "Failed to insert post_visibility")
            return
        }
    }

    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(http.StatusCreated)

    response := map[string]string{"message": "Post created successfully"}
    if err := json.NewEncoder(w).Encode(response); err != nil {
        writeJSONError(w, http.StatusInternalServerError, "Failed to encode response: "+err.Error())
        return
    }
}

func LikePostHandler(w http.ResponseWriter, r *http.Request) {
	log.Println("LikePostHandler called")
	vars := mux.Vars(r)
	postID := vars["postId"]
	userID := vars["userId"]

	if postID == "" || userID == "" {
		writeJSONError(w, http.StatusBadRequest, "Post ID and User ID are required")
		return
	}
	log.Printf("LikePostHandler called with postID: %s, userID: %s", postID, userID)
	like := models.PostLike{
		PostID:    postID,
		UserID:    userID,
		CreatedAt: time.Now(),
	}

	//check if the post is already liked by the user
	// Start a transaction
	tx, err := sqlite.DB.Begin()
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "Failed to start transaction: "+err.Error())
		log.Printf("Error starting transaction: %v", err)
		return
	}
	defer func() {
		if err != nil {
			tx.Rollback()
		}
	}()

	// Check if post exists
	var postExists bool
	err = tx.QueryRow("SELECT EXISTS(SELECT 1 FROM posts WHERE id = ?)", postID).Scan(&postExists)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "Failed to check post existence: "+err.Error())
		log.Printf("Error checking post existence: %v", err)
		return
	}
	if !postExists {
		writeJSONError(w, http.StatusNotFound, "Post not found")
		return
	}

	// Check for existing like
	var existingLike models.PostLike
	err = tx.QueryRow("SELECT id, post_id, user_id, is_like FROM likes_dislikes WHERE post_id = ? AND user_id = ?", postID, userID).Scan(
		&existingLike.ID,
		&existingLike.PostID,
		&existingLike.UserID,
		&existingLike.IsLike,
	)
	if err != nil && err != sql.ErrNoRows {
		writeJSONError(w, http.StatusInternalServerError, "Failed to check existing like: "+err.Error())
		log.Printf("Error checking existing like: %v", err)
		return
	}

	if existingLike.ID > 0 {
		// If the like exists, toggle the like status
		like.IsLike = !existingLike.IsLike
		_, err = tx.Exec("UPDATE likes_dislikes SET is_like = ? WHERE id = ?", like.IsLike, existingLike.ID)
		if err != nil {
			writeJSONError(w, http.StatusInternalServerError, "Failed to update like: "+err.Error())
			log.Printf("Error updating like: %v", err)
			return
		}
	} else {
		// If the like does not exist, create a new like
		like.IsLike = true
		_, err = tx.Exec("INSERT INTO likes_dislikes (post_id, user_id, is_like) VALUES (?, ?, ?)", like.PostID, like.UserID, like.IsLike)
		if err != nil {
			writeJSONError(w, http.StatusInternalServerError, "Failed to create like: "+err.Error())
			log.Printf("Error creating like: %v", err)
			return
		}
	}

	// Commit the transaction
	if err = tx.Commit(); err != nil {
		writeJSONError(w, http.StatusInternalServerError, "Failed to commit transaction: "+err.Error())
		log.Printf("Error committing transaction: %v", err)
		return
	}

	// Send success response
	w.Header().Set("Content-Type", "application/json")
	response := map[string]interface{}{
		"message": "Like status updated successfully",
		"liked":   like.IsLike,
	}
	if err := json.NewEncoder(w).Encode(response); err != nil {
		writeJSONError(w, http.StatusInternalServerError, "Failed to encode response")
		return
	}
}

func FetchLikesHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	likesCounts, err := GetPostLikesHandler()
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "Failed to fetch post likes: "+err.Error())
		log.Printf("Error fetching post likes: %v", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(likesCounts); err != nil {
		writeJSONError(w, http.StatusInternalServerError, "Failed to encode response: "+err.Error())
		return
	}
}

func GetPostLikesHandler() ([]models.PostLikeCount, error) {
	query := `
		SELECT post_id, COUNT(*) as count
		FROM likes_dislikes
		WHERE is_like = 1
		GROUP BY post_id
	`

	rows, err := sqlite.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var likesCounts []models.PostLikeCount
	for rows.Next() {
		var postID sql.NullInt64
		var count int

		if err := rows.Scan(&postID, &count); err != nil {
			return nil, err
		}

		// Skip rows where post_id is NULL
		if !postID.Valid {
			continue
		}

		var likesCounts []models.PostLikeCount
		for rows.Next() {
			var likeCount models.PostLikeCount
			if err := rows.Scan(&likeCount.PostID, &likeCount.Count); err != nil {
				return nil, err
			}
			likesCounts = append(likesCounts, likeCount)
		}

		if err = rows.Err(); err != nil {
			return nil, err
		}
	}

	return likesCounts, nil
}

// function to write JSON error response
func writeJSONError(w http.ResponseWriter, status int, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]string{"error": message})
}
