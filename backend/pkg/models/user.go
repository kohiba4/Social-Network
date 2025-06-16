package models

import (
	"database/sql"
	"errors"
	"fmt"
	"time"
)

type User struct {
	ID           int       `json:"id"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"-"` // Never include in JSON responses
	FirstName    string    `json:"firstName"`
	LastName     string    `json:"lastName"`
	Dob          string    `json:"dob"`
	Avatar       string    `json:"avatar"`
	Nickname     string    `json:"nickname"`
	About        string    `json:"about"`
	IsPrivate    bool      `json:"isPrivate"`
	CreatedAt    time.Time `json:"createdAt"`
	Gender       string    `json:"gender"`
	Pfp          string    `json:"pfp"` // Profile picture file path
}

type ProfileSummary struct {
	ID        int    `json:"id"`
	FirstName string `json:"firstName"`
	LastName  string `json:"lastName"`
	Avatar    string `json:"avatar"`
	Nickname  string `json:"nickname"`
}

func GetUserByEmail(db *sql.DB, email string) (*User, error) {
	user := &User{}
	query := `SELECT id, username, firstName, lastName, email, PasswordHash, gender, dob, about, pfp FROM users WHERE email = ?`
	row := db.QueryRow(query, email)
	err := row.Scan(&user.ID, &user.Nickname, &user.FirstName, &user.LastName, &user.Email, &user.PasswordHash, &user.Gender, &user.Dob, &user.About, &user.Pfp)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, errors.New("user not found")
		}
		return nil, err
	}
	return user, nil
}

//func to convert pfp to binary to store in the database
// func ConvertPfpToBinary(pfp string) ([]byte, error) {

// }

func CreateUser(db *sql.DB, user *User) error {
	query := `
		INSERT INTO users (email, password_hash, firstName, lastName, dob, username, gender, about, profile_picture)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
	_, err := db.Exec(query, user.Email, user.PasswordHash, user.FirstName, user.LastName, user.Dob, user.Nickname, user.Gender, user.About, user.Pfp)
	if err != nil {
		return fmt.Errorf("failed to create user: %v", err)
	}
	return nil
}
