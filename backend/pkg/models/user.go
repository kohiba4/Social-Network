package models

import (
	"database/sql"
	"errors"
	"fmt"
	"time"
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
		if errors.Is(err, sql.ErrNoRows) {
			return nil, errors.New("user not found")
		}
		return nil, err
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
