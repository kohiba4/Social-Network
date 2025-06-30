package models

import (
	"database/sql"
	"log"
	"social-network/backend/pkg/db/sqlite"
	"strings"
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
	User      PostUser  `json:"user"`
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
		//strip the backend prefix from the image cuz we're serving it as /images/... only
		user.ProfileImage = strings.TrimPrefix(user.ProfileImage, "/backend/pkg/db")

		// log.Print(user.ProfileImage)

		post.User = user
		posts = append(posts, post)
	}
	return posts, nil
}

func FetchComments(db *sql.DB, postId string) ([]PostComment, error) {
	query := `
		SELECT c.id, c.post_id, c.user_id, c.content, c.image, c.created_at,
			u.username, u.profile_picture
		FROM comments c
		JOIN users u ON c.user_id = u.id
		WHERE c.post_id = ?
		ORDER BY c.created_at DESC
	`
	rows, err := sqlite.DB.Query(query, postId)
	if err != nil {
		log.Printf("Error fetching comments for post %s: %v", postId, err)
		return nil, err
	}
	defer rows.Close()

	var comments []PostComment
	var user PostUser
	for rows.Next() {
		var comment PostComment
		if err := rows.Scan(&comment.ID, &comment.PostID, &comment.UserID, &comment.Content, &comment.Media, &comment.CreatedAt, &user.Username, &user.ProfileImage); err != nil {
			log.Printf("Error scanning comment: %v", err)
			return nil, err
		}

		//strip the backend prefix from the image cuz we're serving it as /images/... only
		user.ProfileImage = strings.TrimPrefix(user.ProfileImage, "/backend/pkg/db")

		comment.User = user
		comments = append(comments, comment)
	}
	if err := rows.Err(); err != nil {
		log.Printf("Error iterating over comments: %v", err)
		return nil, err
	}
	return comments, nil
}
