package models

import (
	"database/sql"
	"errors"
	"log"
	"strings"
	"time"

	"social-network/pkg/db/sqlite"
)

type Group struct {
	ID          int    `json:"id"`
	Title       string `json:"title"`
	Description string `json:"description"`
	CreatorID   int    `json:"creator_id"`
	Category    string `json:"category"`
}

type GroupPost struct {
	ID        int      `json:"id"`
	GroupID   int      `json:"group_id"`
	UserID    int      `json:"user_id"`
	Content   string   `json:"content"`
	Image     *string  `json:"image"`
	Gif       *string  `json:"gif"`
	Likes     int      `json:"likes"`
	CreatedAt string   `json:"created_at"`
	User      PostUser `json:"user"`
}

type GroupPostResponse struct {
	ID        int       `json:"id"`
	UserID    string    `json:"userId"`
	GroupID   string    `json:"groupId"`
	Content   string    `json:"content"`
	Image     string    `json:"image"`
	Gif       string    `json:"gif"`
	CreatedAt time.Time `json:"created_at"`
}

// GroupWithMembership includes group info + membership status
type GroupWithMembership struct {
	ID                int    `json:"id"`
	Title             string `json:"title"`
	Description       string `json:"description"`
	Category          string `json:"category"`
	IsMember          bool   `json:"is_member"`
	HasPendingRequest bool   `json:"has_pending_request"`
}

type GroupPostLike struct {
	ID        int       `json:"id"`
	PostID    string    `json:"postId"`
	GroupID   string    `json:"groupId"`
	UserID    string    `json:"userId"`
	IsLike    bool      `json:"isLike"`
	CreatedAt time.Time `json:"createdAt"`
}

type GroupPostComment struct {
	ID        int          `json:"id"`
	UserID    string       `json:"userId"`
	PostID    string       `json:"postId"`
	GroupID   string       `json:"groupId"`
	Content   string       `json:"content"`
	Image     string       `json:"image"`
	CreatedAt time.Time    `json:"createdAt"`
	User      *CommentUser `json:"user,omitempty"`
}

type CommentUser struct {
	ID           int    `json:"id"`
	Username     string `json:"username"`
	FirstName    string `json:"firstName"`
	LastName     string `json:"lastName"`
	ProfileImage string `json:"profileImage"`
}

func GetAllGroupsWithMembership(db *sql.DB, userID string) ([]GroupWithMembership, error) {
	rows, err := db.Query(`
		SELECT 
			g.id, g.title, g.description, g.category,
			EXISTS (
				SELECT 1 FROM group_members gm 
				WHERE gm.group_id = g.id AND gm.user_id = ?
			) as is_member,
			EXISTS (
				SELECT 1 FROM group_invitations gi
				WHERE gi.group_id = g.id AND gi.user_id = ? AND gi.status = 'requested'
			) as has_pending_request
		FROM groups g
	`, userID, userID) // Pass userID twice for both subqueries
	if err != nil {
		log.Printf("Error fetching groups with membership: %v", err)
		return nil, err
	}
	defer rows.Close()

	var groups []GroupWithMembership
	for rows.Next() {
		var group GroupWithMembership
		if err := rows.Scan(
			&group.ID,
			&group.Title,
			&group.Description,
			&group.Category,
			&group.IsMember,
			&group.HasPendingRequest, // ✅ scan the new field
		); err != nil {
			log.Printf("Error scanning group with membership: %v", err)
			return nil, err
		}
		groups = append(groups, group)
	}

	return groups, nil
}

// CreateGroup inserts a new group and adds the creator as a member
func CreateGroup(title, description, category string, creatorID int) (*Group, error) {
	db := sqlite.DB

	tx, err := db.Begin()
	if err != nil {
		return nil, err
	}

	// Insert group
	result, err := tx.Exec("INSERT INTO groups (title, description, category, creator_id) VALUES (?, ?, ?, ?)", title, description, category, creatorID)
	if err != nil {
		tx.Rollback()
		return nil, err
	}

	groupID, err := result.LastInsertId()
	if err != nil {
		tx.Rollback()
		return nil, err
	}

	// Insert creator as a member
	_, err = tx.Exec("INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)", groupID, creatorID, "creator")
	if err != nil {
		tx.Rollback()
		return nil, err
	}

	// Commit the transaction
	err = tx.Commit()
	if err != nil {
		return nil, err
	}

	return &Group{
		ID:          int(groupID),
		Title:       title,
		Description: description,
		CreatorID:   creatorID,
		Category:    category,
	}, nil
}

// GetGroupByID returns a single group by ID
func GetGroupByID(db *sql.DB, groupID int) (*Group, error) {
	row := db.QueryRow(`SELECT id, title, description, category, creator_id FROM groups WHERE id = ?`, groupID)

	var group Group
	err := row.Scan(&group.ID, &group.Title, &group.Description, &group.Category, &group.CreatorID)
	if err != nil {
		return nil, err
	}
	return &group, nil
}

// GetPostsByGroupID returns all posts in a specific group
func GetPostsByGroupID(db *sql.DB, groupID int) ([]GroupPost, error) {
	rows, err := db.Query(`
	SELECT 
		gp.id AS post_id, 
		gp.group_id, 
		gp.user_id, 
		gp.content, 
		gp.image, 
		gp.gif, 
		(SELECT COUNT(*) FROM likes_dislikes WHERE group_post_id = gp.id AND group_id = ? AND is_like = 1) as likes,
		gp.created_at AS post_created_at,
		u.id AS user_id, 
		u.username, 
		u.profile_picture
	FROM group_posts gp
	INNER JOIN users u ON gp.user_id = u.id
	WHERE gp.group_id = ?
	ORDER BY gp.created_at DESC;
	`, groupID, groupID)
	if err != nil {
		log.Printf("Error fetching posts: %v", err)
		return nil, err
	}
	defer rows.Close()

	var posts []GroupPost
	for rows.Next() {
		var post GroupPost
		var user PostUser

		err := rows.Scan(&post.ID, &post.UserID, &post.GroupID, &post.Content, &post.Image, &post.Gif, &post.Likes, &post.CreatedAt, &user.ID, &user.Username, &user.ProfileImage)
		if err != nil {
			log.Printf("Error scanning post: %v", err)
			return nil, err
		}

		log.Print("Post User Profile Image:", user.ProfileImage)
		user.ProfileImage = strings.TrimPrefix(user.ProfileImage, "/backend/pkg/db")
		user.ProfileImage = strings.TrimPrefix(user.ProfileImage, "backend/pkg/db")
		if post.Image != nil {
			trimmed := strings.TrimPrefix(*post.Image, "backend/pkg/db")
			post.Image = &trimmed
		}

		log.Print("Trimmed Profile Image:", user.ProfileImage)

		post.User = user
		posts = append(posts, post)
	}

	if err := rows.Err(); err != nil {
		log.Printf("Row iteration error: %v", err)
		return nil, err
	}

	return posts, nil
}

func IsGroupMember(groupID, userID string) (bool, error) {
	var count int
	err := sqlite.DB.QueryRow(`
		SELECT COUNT(*) FROM group_members
		WHERE group_id = ? AND user_id = ?
	`, groupID, userID).Scan(&count)
	return count > 0, err
}

func IsInvitationPending(groupID, userID string) (bool, error) {
	var count int
	err := sqlite.DB.QueryRow(`
		SELECT COUNT(*) FROM group_invitations
		WHERE group_id = ? AND user_id = ? AND (status = 'pending' OR status = 'requested')
	`, groupID, userID).Scan(&count)
	return count > 0, err
}

func CreateGroupInvitation(groupID, userID string) error {
	_, err := sqlite.DB.Exec(`
		INSERT INTO group_invitations (group_id, user_id, status, created_at)
		VALUES (?, ?, 'requested', datetime('now'))
	`, groupID, userID)
	return err
}

// Events

func CreateGroupEvent(db *sql.DB, groupID, creatorID int, title, description, eventTime string) error {
	// Check membership
	var exists bool
	err := db.QueryRow(`
		SELECT EXISTS (
			SELECT 1 FROM group_members 
			WHERE group_id = ? AND user_id = ?
		)
	`, groupID, creatorID).Scan(&exists)
	if err != nil {
		return err
	}
	if !exists {
		return errors.New("user is not a member of the group")
	}

	// Insert event
	_, err = db.Exec(`
		INSERT INTO group_events (group_id, creator_id, title, description, event_time) 
		VALUES (?, ?, ?, ?, ?)
	`, groupID, creatorID, title, description, eventTime)
	return err
}
