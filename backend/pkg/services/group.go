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

func GetGroupMemberID(db *sql.DB, groupID string) (error, []string){
	rows, err := db.Query(`
		SELECT user_id
		FROM group_members
		WHERE group_id = ?
	`, groupID)
	if err != nil {
		return err, nil
	}
	defer rows.Close()


	var members []string
	
	for rows.Next() {
		var m string
		if err := rows.Scan(&m); err != nil {
			return err, nil
		}
		members = append(members, m)
	}

	return nil, members
}
