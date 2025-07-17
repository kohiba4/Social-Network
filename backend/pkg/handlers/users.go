package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"social-network/backend/pkg/db/sqlite"
)

type MyUserId struct {
	UserID int `json:"userId"`
}

type User struct {
	Id int `json:"id"`
	Username string `json:"username"`
}

func UsersListHandler(w http.ResponseWriter, r *http.Request) {

	fmt.Println("user list handler")
	var reqBody MyUserId

	// Decode the JSON body
	err := json.NewDecoder(r.Body).Decode(&reqBody)
	if err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	fmt.Println("Received User ID:", reqBody.UserID)

	query := `
		SELECT id, username
		FROM users
		WHERE id != ?
	`

	rows, err := sqlite.DB.Query(query, reqBody.UserID)
	if err != nil {
		http.Error(w, "Failed to fetch posts", http.StatusInternalServerError)
		return
	}
	defer rows.Close()


	
	var users []User

	for rows.Next() {
		var user User
		if err := rows.Scan(&user.Id, &user.Username); err != nil {
			http.Error(w, "Failed to scan row", http.StatusInternalServerError)
			return
		}
		users = append(users, user)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(users)
}
