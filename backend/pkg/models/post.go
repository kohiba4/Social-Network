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
	Content      string    `json:"content"`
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
		User      PostUser  `json:"user"`
	}

	type PostUser struct {
		ID           int    `json:"id"`
		Username     string `json:"username"`
		ProfileImage string `json:"profileImage"`
	}

func CreatePost(db *sql.DB, post Post) error {
	query := `
    INSERT INTO posts (user_id, content, privacy, image, gif, created_at)
    VALUES (?, ?, ?, ?, ?, ?)`

	_, err := db.Exec(
		query,
		post.UserID, post.Content, post.Privacy, post.Image, post.Gif, time.Now(),
	)
	if err != nil {
		return err
	}
	return nil
}
