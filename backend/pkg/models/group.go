package models

import (
	"database/sql"
	"log"

	"social-network/backend/pkg/db/sqlite"
)

type Group struct {
	ID          int    `json:"id"`
	Title       string `json:"title"`
	Description string `json:"description"`
	CreatorID   int    `json:"creator_id"`
	Category    string `json:"category"`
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

func CreateGroup(title, description, category string, creatorID int) (*Group, error) {
	db := sqlite.DB

	// Insert group
	result, err := db.Exec("INSERT INTO groups (title, description, category, creator_id) VALUES (?, ?, ?, ?)", title, description, category, creatorID)
	if err != nil {
		return nil, err
	}

	groupID, err := result.LastInsertId()
	if err != nil {
		return nil, err
	}

	// Insert creator as group member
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
