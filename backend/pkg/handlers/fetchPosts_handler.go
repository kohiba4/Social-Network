package handlers

import (
	"encoding/json"
	"log"
	"net/http"
	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/models"
)

func FetchPostsHandler(w http.ResponseWriter, r *http.Request) {
	// Ensure only GET requests are allowed
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	//calling the function to fetch posts from the database
	posts, err := fetchPosts()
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

func fetchPosts() ([]models.Post, error) {
	query := `
		SELECT posts.id, posts.user_id, posts.content, posts.privacy, posts.image, posts.gif, posts.likes, posts.created_at,
		users.id, users.username, users.profile_picture
		FROM posts
		INNER JOIN users ON posts.user_id = users.id
		ORDER BY posts.created_at DESC
	`

	rows, err := sqlite.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var posts []models.Post
	for rows.Next() {
		var post models.Post
		var user models.PostUser

		if err := rows.Scan(&post.ID, &post.UserID, &post.Content, &post.Privacy, &post.Image, &post.Gif, &post.Likes, &post.CreatedAt,
			&user.ID, &user.Username, &user.ProfileImage); err != nil {
			return nil, err
		}

		post.User = user
		posts = append(posts, post)
	}
	return posts, nil
}
