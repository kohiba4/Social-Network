package models

import (
	"database/sql"
	"net/http"
	"time"
)

var DB *sql.DB

type PostResponse struct {
	ID         int       `json:"id"`
	UserID     int       `json:"userId"`
	Title      string    `json:"text"`
	Visibility string    `json:"visibility"`
	Media      string    `json:"media"`
	CreatedAt  time.Time `json:"created_at"`
}

func CreatePost(w http.ResponseWriter, r *http.Request, post PostResponse) error {
	// tx.Exec("INSERT INTO posts (title")
	tx, err := DB.Begin()
	if err != nil {
		http.Error(w, "Failed to begin transaction: "+err.Error(), http.StatusInternalServerError)
		return err
	}
	defer tx.Rollback()

	err = tx.QueryRow(
		`INSERT INTO posts (user_id, title, visibility, media, created_at)
		VALUES (?, ?, ?, ?, ?)
		RETURNING id`,
		post.UserID, post.Title, post.Visibility, post.Media, time.Now(),
	).Scan(&post.ID)
	
	return nil
}
