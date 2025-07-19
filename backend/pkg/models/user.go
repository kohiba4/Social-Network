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
	Pfp          string `json:"pfp"`
	Cover        string `json:"cover"`
	PasswordHash string `json:"-"`
	CreatedAt    string `json:"created_at"`
	IsPrivate    bool   `json:"is_private"`
}

func GetUserByEmail(db *sql.DB, email string) (*User, error) {
	fmt.Printf("🔍 Looking for user with email: %s\n", email)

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
		&user.Pfp, // This maps profile_picture to Pfp
		&user.CreatedAt,
		&user.IsPrivate,
		&user.PasswordHash,
	)

	if err == sql.ErrNoRows {
		fmt.Printf("❌ No user found with email: %s\n", email)
		return nil, fmt.Errorf("user not found")
	}
	if err != nil {
		fmt.Printf("💥 Database error: %v\n", err)
		return nil, err
	}

	// fmt.Printf("✅ Found user: ID=%d, Email=%s, Username=%s\n", user.ID, user.Email, user.Username)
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
		&user.Pfp, // This maps profile_picture to Pfp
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
