package models

import (
	"database/sql"
	"time"
)

var DB *sql.DB

// InitDB initializes the database connection
func InitDB(db *sql.DB) {
	DB = db
}

type PostResponse struct {
	ID         int       `json:"id"`
	UserID     string    `json:"userId"`
	Title      string    `json:"text"`
	Visibility string    `json:"visibility"`
	Photo      string    `json:"photo"`
	Video      string    `json:"video"`
	CreatedAt  time.Time `json:"created_at"`
}

type Post struct {
	ID        int       `json:"id"`
	UserID    string    `json:"user_id"`
	Content   string    `json:"content"`
	Privacy   string    `json:"privacy"`
	Image     string    `json:"image"`
	Gif       string    `json:"gif"`
	Likes     int       `json:"likes"`
	CreatedAt time.Time `json:"created_at"`   
}

func CreatePost(db *sql.DB, post PostResponse) error {
	query := `
    INSERT INTO posts (user_id, content, privacy, image, gif, created_at)
    VALUES (?, ?, ?, ?, ?, ?)`

	_, err := db.Exec(
		query,
		post.UserID, post.Title, post.Visibility, post.Photo, post.Video, time.Now(),
	)
	if err != nil {
		return err
	}
	return nil
}
