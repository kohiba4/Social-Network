package services

import (
	"database/sql"
	"fmt"
	"social-network/pkg/models"
)

func GetUserByEmail(db *sql.DB, email string) (*models.User, error) {
	query := `
        SELECT id, username, dob, firstName, lastName, gender, email, about, profile_picture, created_at, is_private, password_hash
        FROM users
        WHERE email = ?`

	user := &models.User{}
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

func GetUserByID(db *sql.DB, userID string) (*models.ChatUser, error) {
	query := `
        SELECT id, username, firstName, lastName, profile_picture
        FROM users
        WHERE id = ?`

	user := &models.ChatUser{}
	err := db.QueryRow(query, userID).Scan(
		&user.UserID,
		&user.Username,
		&user.FirstName,
		&user.LastName,
		&user.Pfp,
	)
	if err == sql.ErrNoRows {
		return nil, fmt.Errorf("user not found")
	}
	if err != nil {
		return nil, fmt.Errorf("database error: %v", err)
	}
	return user, nil
}

func CreateUser(db *sql.DB, user *models.User) error {
	query := `
		INSERT INTO users (email, password_hash, firstName, lastName, dob, username, gender, about, profile_picture, created_at, is_private)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
	_, err := db.Exec(query, user.Email, user.PasswordHash, user.FirstName, user.LastName, user.Dob, user.Username, user.Gender, user.About, user.Pfp, user.CreatedAt, user.IsPrivate)
	if err != nil {
		return fmt.Errorf("failed to create user: %v", err)
	}
	return nil
}

func GetFollowers(db *sql.DB, userID string) ([]models.UserFollowers, error) {
	query := `
		SELECT f.id, f.follower_id, f.following_id, u.id ,u.username, u.profile_picture
		FROM followers f
		JOIN users u ON f.follower_id = u.id
		WHERE following_id = ?`
	rows, err := db.Query(query, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch followers: %v", err)
	}
	defer rows.Close()

	var followers []models.UserFollowers
	var user models.PostUser
	for rows.Next() {
		var follower models.UserFollowers
		if err := rows.Scan(&follower.ID, &follower.FollowerID, &follower.FollowingID, &user.ID, &user.Username, &user.ProfileImage); err != nil {
			return nil, fmt.Errorf("failed to scan follower: %v", err)
		}
		follower.User = user
		followers = append(followers, follower)
	}
	return followers, nil
}
