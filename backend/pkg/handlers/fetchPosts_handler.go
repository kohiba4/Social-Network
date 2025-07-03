package handlers

import (
	"net/http"
	"social-network/backend/pkg/db/sqlite"
)

func FetchPostsHandler(w http.ResponseWriter, r *http.Request) {
	query := `
		SELECT posts.id, posts.user_id, posts.content, posts.privacy, posts.image, posts.gif, posts.likes, posts.created_at,
		users.id, users.username, users.profile_picture
		FROM posts
		INNER JOIN users ON posts.user_id = users.id
		ORDER BY posts.created_at DESC
	`

	rows, err := sqlite.DB.Query(query)
	if err != nil {
		http.Error(w, "Failed to fetch posts", http.StatusInternalServerError)
		return
	}
	defer rows.Close()
}
