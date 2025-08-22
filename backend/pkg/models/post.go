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

type PostPrivateFollowers struct {
	PostID    string    `json:"postId"`
	UserIDs   []string  `json:"userIds"`
}

type PostUser struct {
	ID           int    `json:"id"`
	Username     string `json:"username"`
	ProfileImage string `json:"profileImage"`
	FirstName    string `json:"firstName"`
	LastName     string `json:"lastName"`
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
