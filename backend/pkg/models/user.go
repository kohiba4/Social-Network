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
	PasswordHash string `json:"-"` // "-" to never send it in JSON responses
}

func GetUserByEmail(db *sql.DB, email string) (*User, error) {
	query := `
        SELECT id, username, age, firstName, lastName, gender, email, password_hash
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

//func to convert pfp to binary to store in the database
// func ConvertPfpToBinary(pfp string) ([]byte, error) {
    
// }

func CreateUser(db *sql.DB, user *User) error {
	query := `
		INSERT INTO users (email, password_hash, firstName, lastName, dob, username, gender, about, profile_picture)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
	_, err := db.Exec(query, user.Email, user.PasswordHash, user.FirstName, user.LastName, user.Dob, user.Username, user.Gender, user.About, user.Pfp)
	if err != nil {
		return fmt.Errorf("failed to create user: %v", err)
	}
	return nil
}
