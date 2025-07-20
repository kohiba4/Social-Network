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
	Pfp *string `json:"pfp,omitempty"` // Profile picture URL
	LastMessage *string `json:"lastMessage,omitempty"` // Optional field for last message
	LastMessageDate *string `json:"lastMessageDate,omitempty"` // Optional field for last message date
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
		SELECT 
		u.id, 
		u.username,
		u.profile_picture,
		(
			SELECT content
			FROM chats
			WHERE 
			(sender_id = ? AND receiver_id = u.id) OR
			(sender_id = u.id AND receiver_id = ?)
			ORDER BY sent_at DESC
			LIMIT 1
		) AS last_message,
		(
			SELECT sent_at
			FROM chats
			WHERE 
			(sender_id = ? AND receiver_id = u.id) OR
			(sender_id = u.id AND receiver_id = ?)
			ORDER BY sent_at DESC
			LIMIT 1
		) AS sent_at
		FROM users u
		WHERE u.id != ?
		ORDER BY sent_at DESC

	`

	rows, err := sqlite.DB.Query(query, reqBody.UserID, reqBody.UserID, reqBody.UserID, reqBody.UserID, reqBody.UserID)

	if err != nil {
		fmt.Println("Error fetching users:", err)
		http.Error(w, "Failed to fetch users", http.StatusInternalServerError)
		return
	}
	defer rows.Close()


	
	var users []User

	for rows.Next() {
		var user User
		if err := rows.Scan(&user.Id, &user.Username, &user.Pfp, &user.LastMessage, &user.LastMessageDate); err != nil {
			fmt.Println("Error scanning row:", err)
			http.Error(w, "Failed to scan row", http.StatusInternalServerError)
			return
		}
		users = append(users, user)
	}

	fmt.Println("Users fetched:", users)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(users)
}
