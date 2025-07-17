package services

import (
	"database/sql"
	"log"

	"social-network/backend/pkg/models"
)

func CreateGroupPost(db *sql.DB, post models.GroupPostResponse) error {
	_, err := db.Exec(`
		INSERT INTO group_posts (user_id, group_id, content, image, gif, created_at)
		VALUES (?, ?, ?, ?, ?, ?)
	`, post.UserID, post.GroupID, post.Content, post.Image, post.Gif, post.CreatedAt)
	if err != nil {
		log.Printf("Error creating group post: %v", err)
		return err
	}
	return nil
}
