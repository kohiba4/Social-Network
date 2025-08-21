package models

import (
	"database/sql"
	"fmt"
	"time"
)

type User struct {
	ID           int       `json:"id"`
	Username     string    `json:"username"`
	Dob          string    `json:"dateOfBirth" db:"dob"`
	FirstName    string    `json:"firstName"`
	LastName     string    `json:"lastName"`
	Gender       string    `json:"gender"`
	Email        string    `json:"email"`
	About        string    `json:"about"`
	Pfp          string    `json:"pfp"`
	Cover        string    `json:"cover"`
	PasswordHash string    `json:"-"`
	CreatedAt    time.Time `json:"created_at"`
	IsPrivate    bool      `json:"is_private"`
}

type ChatUser struct {
	UserID    string `json:"id"`
	Username  string `json:"username"`
	FirstName string `json:"firstName"`
	LastName  string `json:"lastName"`
	Pfp       string `json:"profile_picture"`
}
type UserFollowers struct {
	ID          int      `json:"id"`
	FollowerID  string   `json:"follower_id"`  // ID of the user who is following
	FollowingID string   `json:"following_id"` // ID of the user being followed
	User        PostUser `json:"user"`
}

func GetUserByID(db *sql.DB, userID int) (*User, error) {
	// fmt.Printf("🔍 Looking for user with ID: %d\n", userID)

	query := `
        SELECT id, username, dob, firstName, lastName, gender, email, about, profile_picture, created_at, is_private, password_hash
        FROM users
        WHERE id = ?`

	user := &User{}
	err := db.QueryRow(query, userID).Scan(
		&user.ID,
		&user.Username,
		&user.Dob,
		&user.FirstName,
		&user.LastName,
		&user.Gender,
		&user.Email,
		&user.About,
		&user.Pfp,
		&user.CreatedAt,
		&user.IsPrivate,
		&user.PasswordHash,
	)

	if err == sql.ErrNoRows {
		fmt.Printf("❌ No user found with ID: %d\n", userID)
		return nil, fmt.Errorf("user not found")
	}
	if err != nil {
		fmt.Printf("💥 Database error: %v\n", err)
		return nil, err
	}

	// fmt.Printf("✅ Found user: ID=%d, Email=%s, Username=%s\n", user.ID, user.Email, user.Username)
	return user, nil
}
