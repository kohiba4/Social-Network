package models

import (
	"database/sql"
	"log"
	"time"

	"social-network/backend/pkg/db/sqlite"
)

type Group struct {
	ID          int    `json:"id"`
	Title       string `json:"title"`
	Description string `json:"description"`
	CreatorID   int    `json:"creator_id"`
	Category    string `json:"category"`
}

type GroupPost struct {
	ID        int     `json:"id"`
	Content   string  `json:"content"`
	Image     *string `json:"image"`
	Gif       *string `json:"gif"`
	Likes     int     `json:"likes"`
	CreatedAt string  `json:"created_at"`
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

// GetAllGroups fetches all groups from the database
func GetAllGroups(db *sql.DB) ([]Group, error) {
	rows, err := db.Query(`SELECT id, title, description, category FROM groups`)
	if err != nil {
		log.Printf("Error fetching groups: %v", err)
		return nil, err
	}
	defer rows.Close()

	var groups []Group
	for rows.Next() {
		var group Group
		if err := rows.Scan(&group.ID, &group.Title, &group.Description, &group.Category); err != nil {
			log.Printf("Error scanning group: %v", err)
			return nil, err
		}
		groups = append(groups, group)
	}

	if err := rows.Err(); err != nil {
		log.Printf("Error iterating over groups: %v", err)
		return nil, err
	}

	return groups, nil
}

// CreateGroup inserts a new group and adds the creator as a member
func CreateGroup(title, description, category string, creatorID int) (*Group, error) {
	db := sqlite.DB

	result, err := db.Exec("INSERT INTO groups (title, description, category, creator_id) VALUES (?, ?, ?, ?)", title, description, category, creatorID)
	if err != nil {
		return nil, err
	}

	groupID, err := result.LastInsertId()
	if err != nil {
		return nil, err
	}

	_, err = db.Exec("INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)", groupID, creatorID, "creator")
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
		SELECT id, content, image, gif, likes, created_at
		FROM group_posts
		WHERE group_id = ?
		ORDER BY created_at DESC
	`, groupID)
	if err != nil {
		log.Printf("Error fetching posts: %v", err)
		return nil, err
	}
	defer rows.Close()

	var posts []GroupPost
	for rows.Next() {
		var post GroupPost
		err := rows.Scan(&post.ID, &post.Content, &post.Image, &post.Gif, &post.Likes, &post.CreatedAt)
		if err != nil {
			log.Printf("Error scanning post: %v", err)
			return nil, err
		}
		posts = append(posts, post)
	}

	if err := rows.Err(); err != nil {
		log.Printf("Row iteration error: %v", err)
		return nil, err
	}

	return posts, nil
}
