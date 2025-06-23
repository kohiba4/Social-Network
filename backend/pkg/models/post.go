package models

import (
	"database/sql"
	"log"
	"social-network/backend/pkg/db/sqlite"
	"time"
)

var DB *sql.DB

// InitDB initializes the database connection
func InitDB(db *sql.DB) {
	DB = db
}

type PostResponse struct {
	ID        int       `json:"id"`
	UserID    string    `json:"userId"`
	Content   string    `json:"text"`
	Privacy   string    `json:"privacy"`
	Image     string    `json:"photo"`
	Gif       string    `json:"video"`
	CreatedAt time.Time `json:"created_at"`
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

type PostLike struct {
	ID        int       `json:"id"`
	PostID    string    `json:"postId"`
	UserID    string    `json:"userId"`
	IsLike    bool      `json:"isLike"`
	CreatedAt time.Time `json:"createdAt"`
}

type PostLikeCount struct {
	PostID string `json:"postId"`
	Count  int    `json:"count"`
}

type PostComment struct {
	ID        int       `json:"id"`
	PostID    string    `json:"postId"`
	UserID    string    `json:"userId"`
	Content   string    `json:"content"`
	Media     string    `json:"media"`
	CreatedAt time.Time `json:"createdAt"`
}

func CreatePost(db *sql.DB, post PostResponse) error {
	query := `
    INSERT INTO posts (user_id, content, image, gif, privacy, created_at)
    VALUES (?, ?, ?, ?, ?, ?)`

	_, err := db.Exec(
		query,
		post.UserID, post.Content, post.Image, post.Gif, post.Privacy, time.Now(),
	)
	if err != nil {
		log.Printf("Error creating post: %v", err)
		return err
	}
	return nil
}

func CreateComment(db *sql.DB, comment PostComment) error {
	query := `
	INSERT INTO comments (post_id, user_id, content, image, created_at)
	VALUES (?, ?, ?, ?, ?)`

	_, err := db.Exec(
		query,
		comment.PostID, comment.UserID, comment.Content, comment.Media, time.Now(),
	)
	if err != nil {
		log.Printf("Error creating comment: %v", err)
		return err
	}
	return nil
}

func FetchPosts() ([]Post, error) {
	query := `
		SELECT posts.id, posts.user_id, posts.content, posts.privacy, posts.image, posts.gif, posts.likes, posts.created_at,
		users.id, users.username, users.profile_picture
		FROM posts
		INNER JOIN users ON posts.user_id = users.id
		ORDER BY posts.created_at DESC
	`

	rows, err := sqlite.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var posts []Post
	for rows.Next() {
		var post Post
		var user PostUser

		if err := rows.Scan(&post.ID, &post.UserID, &post.Content, &post.Privacy, &post.Image, &post.Gif, &post.Likes, &post.CreatedAt,
			&user.ID, &user.Username, &user.ProfileImage); err != nil {
			return nil, err
		}

		post.User = user
		posts = append(posts, post)
	}
	return posts, nil
}
