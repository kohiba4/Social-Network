package models

import (
	"database/sql"
	"fmt"
)

type User struct {
	ID           int    `json:"id"`
	Username     string `json:"username"`
	Dob          string `json:"dob"`
	FirstName    string `json:"firstName"`
	LastName     string `json:"lastName"`
	Gender       string `json:"gender"`
	Email        string `json:"email"`
	About        string `json:"about"`
	Pfp          string `json:"profile_picture"`
	PasswordHash string `json:"-"` // "-" to never send it in JSON responses
	CreatedAt    string `json:"created_at"`
	IsPrivate    bool   `json:"is_private"`
}

type UserFollowers struct {
	ID          int      `json:"id"`
	FollowerID  string   `json:"follower_id"`  // ID of the user who is following
	FollowingID string   `json:"following_id"` // ID of the user being followed
	User        PostUser `json:"user"`
}

func GetUserByEmail(db *sql.DB, email string) (*User, error) {
	query := `
        SELECT id, username, dob, firstName, lastName, gender, email, about, profile_picture, created_at, is_private, password_hash
        FROM users
        WHERE email = ?`

	user := &User{}
	err := db.QueryRow(query, email).Scan(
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
		return nil, fmt.Errorf("user not found")
	}
	if err != nil {
		return nil, fmt.Errorf("database error: %v", err)
	}
	return user, nil
}

func CreateUser(db *sql.DB, user *User) error {
	query := `
		INSERT INTO users (email, password_hash, firstName, lastName, dob, username, gender, about, profile_picture, created_at, is_private)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
	_, err := db.Exec(query, user.Email, user.PasswordHash, user.FirstName, user.LastName, user.Dob, user.Username, user.Gender, user.About, user.Pfp, user.CreatedAt, user.IsPrivate)
	if err != nil {
		return fmt.Errorf("failed to create user: %v", err)
	}
	return nil
}

func GetFollowers(db *sql.DB, userID string) ([]UserFollowers, error) {
	query := `
		SELECT f.id, f.follower_id, f.following_id, u.id ,u.username, u.profile_picture
		FROM followers f
		JOIN users u ON f.follower_id = u.id
		WHERE following_id = 1`
	rows, err := db.Query(query, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch followers: %v", err)
	}
	defer rows.Close()

	var followers []UserFollowers
	var user PostUser
	for rows.Next() {
		var follower UserFollowers
		if err := rows.Scan(&follower.ID, &follower.FollowerID, &follower.FollowingID, &user.ID, &user.Username, &user.ProfileImage); err != nil {
			return nil, fmt.Errorf("failed to scan follower: %v", err)
		}
		follower.User = user
		followers = append(followers, follower)
	}
	return followers, nil
}
