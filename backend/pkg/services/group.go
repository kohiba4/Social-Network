package services

import (
	"database/sql"
	"errors"
	"log"
	"strings"
	"time"

	"social-network/pkg/models"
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

func GetGroupMemberID(db *sql.DB, groupID string) (error, []string) {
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

func CreateGroupPostComment(db *sql.DB, comment models.GroupPostComment) error {
	query := `
		INSERT INTO group_comments (user_id, post_id, group_id, content, image, created_at)
		VALUES (?, ?, ?, ?, ?, ?)
	`
	_, err := db.Exec(query, comment.UserID, comment.PostID, comment.GroupID, comment.Content, comment.Image, comment.CreatedAt)
	if err != nil {
		log.Printf("Error creating group post comment: %v", err)
		return err
	}
	return nil
}

func FetchGroupPostComments(db *sql.DB, postID, groupID string) ([]models.GroupPostComment, error) {
	query := `
		SELECT 
			gpc.id, gpc.user_id, gpc.post_id, gpc.group_id, gpc.content, gpc.image, gpc.created_at,
			u.id, u.username, u.firstName, u.lastName, u.profile_picture
		FROM group_comments gpc
		JOIN users u ON gpc.user_id = u.id
		WHERE gpc.post_id = ? AND gpc.group_id = ?
		ORDER BY gpc.created_at ASC
	`

	rows, err := db.Query(query, postID, groupID)
	if err != nil {
		log.Printf("Error fetching group post comments: %v", err)
		return nil, err
	}
	defer rows.Close()

	var comments []models.GroupPostComment
	for rows.Next() {
		var comment models.GroupPostComment
		var user models.CommentUser
		var image sql.NullString

		err := rows.Scan(
			&comment.ID, &comment.UserID, &comment.PostID, &comment.GroupID,
			&comment.Content, &image, &comment.CreatedAt,
			&user.ID, &user.Username, &user.FirstName, &user.LastName, &user.ProfileImage,
		)
		if err != nil {
			log.Printf("Error scanning group post comment: %v", err)
			return nil, err
		}

		if image.Valid {
			comment.Image = image.String
		}

		// Clean up profile image path
		user.ProfileImage = strings.TrimPrefix(user.ProfileImage, "/backend/pkg/db")
		user.ProfileImage = strings.TrimPrefix(user.ProfileImage, "backend/pkg/db")

		comment.User = &user
		comments = append(comments, comment)
	}

	return comments, nil
}

func LikeGroupPost(db *sql.DB, postID, groupID, userID string) error {
	// Start transaction
	tx, err := db.Begin()
	if err != nil {
		log.Printf("Error starting transaction: %v", err)
		return err
	}
	defer func() {
		if err != nil {
			tx.Rollback()
		}
	}()

	// Check if post exists and belongs to the specified group
	var postExists bool
	err = tx.QueryRow(`
        SELECT EXISTS(
            SELECT 1 FROM group_posts 
            WHERE id = ? AND group_id = ?
        )
    `, postID, groupID).Scan(&postExists)
	if err != nil {
		log.Printf("Error checking post existence: %v", err)
		return err
	}
	if !postExists {
		return errors.New("post not found or does not belong to specified group")
	}

	// Check if user is a member of the group
	var isMember bool
	err = tx.QueryRow(`
        SELECT EXISTS(
            SELECT 1 FROM group_members 
            WHERE group_id = ? AND user_id = ?
        )
    `, groupID, userID).Scan(&isMember)
	if err != nil {
		log.Printf("Error checking group membership: %v", err)
		return err
	}
	if !isMember {
		return errors.New("user is not a member of this group")
	}

	// Initialize like struct
	like := models.GroupPostLike{
		PostID:    postID,
		GroupID:   groupID,
		UserID:    userID,
		CreatedAt: time.Now(),
	}

	// Check if the post is already liked by the user
	var existingLike models.GroupPostLike
	err = tx.QueryRow(
		"SELECT id, group_post_id, user_id, is_like FROM likes_dislikes WHERE group_post_id = ? AND group_id = ? AND user_id = ?",
		postID, groupID, userID,
	).Scan(&existingLike.ID, &existingLike.PostID, &existingLike.UserID, &existingLike.IsLike)

	if err != nil && err != sql.ErrNoRows {
		log.Printf("Error checking existing group post like: %v", err)
		return err
	}

	if existingLike.ID > 0 {
		// If the like exists, toggle the like status
		like.IsLike = !existingLike.IsLike
		_, err = tx.Exec(
			"UPDATE likes_dislikes SET is_like = ? WHERE id = ?",
			like.IsLike, existingLike.ID,
		)
		if err != nil {
			log.Printf("Error updating group post like: %v", err)
			return err
		}
	} else {
		// If the like does not exist, create a new like
		like.IsLike = true
		_, err = tx.Exec(
			"INSERT INTO likes_dislikes (group_post_id, group_id, user_id, is_like) VALUES (?, ?, ?, ?)",
			like.PostID, like.GroupID, like.UserID, like.IsLike,
		)
		if err != nil {
			log.Printf("Error creating group post like: %v", err)
			return err
		}
	}

	// Commit transaction
	if err = tx.Commit(); err != nil {
		log.Printf("Error committing transaction: %v", err)
		return err
	}

	return nil
}
