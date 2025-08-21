package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"strings"

	"social-network/pkg/db/sqlite"

	"github.com/gorilla/mux"
)

type MyUserId struct {
	UserID string `json:"userId"`
}

type User struct {
	Id              int     `json:"id"`
	Username        string  `json:"username"`
	FirstName       string  `json:"firstName"`
	LastName        string  `json:"lastName"`
	Pfp             *string `json:"pfp,omitempty"`             // Profile picture URL
	LastMessage     *string `json:"lastMessage,omitempty"`     // Optional field for last message
	LastMessageDate *string `json:"lastMessageDate,omitempty"` // Optional field for last message date
	UnreadCount     *int    `json:"unreadCount,omitempty"`     // Optional field for unread message count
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
		u.firstName,
		u.lastName,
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
		) AS sent_at,
		(
			SELECT COUNT(*)
			FROM chats
			WHERE sender_id = u.id AND receiver_id = ? AND is_read = 0
			GROUP BY sender_id
		) AS unread_count
		FROM users u
		WHERE u.id != ?
		  	AND EXISTS (
				SELECT 1
				FROM followers f
				WHERE 
					f.status = 'accepted'
					AND (
						(f.follower_id = ? AND f.following_id = u.id)
						OR
						(f.follower_id = u.id AND f.following_id = ?)
					)
			)
		ORDER BY sent_at DESC

	`

	rows, err := sqlite.DB.Query(query, reqBody.UserID, reqBody.UserID, reqBody.UserID, reqBody.UserID, reqBody.UserID, reqBody.UserID, reqBody.UserID, reqBody.UserID)
	if err != nil {
		fmt.Println("Error fetching users:", err)
		http.Error(w, "Failed to fetch users", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var users []User

	for rows.Next() {
		var user User
		if err := rows.Scan(&user.Id, &user.Username, &user.FirstName, &user.LastName, &user.Pfp, &user.LastMessage, &user.LastMessageDate, &user.UnreadCount); err != nil {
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

type SearchUser struct {
	Id        int    `json:"id"`
	Username  string `json:"username"`
	FirstName string `json:"firstName"`
	LastName  string `json:"lastName"`
	IsMember  bool   `json:"isMember"`
	IsInvited bool   `json:"isInvited"`
}

func GroupUserSearchHandler(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	groupIDStr := vars["id"]
	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil {
		http.Error(w, "Invalid group ID", http.StatusBadRequest)
		return
	}

	query := r.URL.Query().Get("query")
	if query == "" {
		http.Error(w, "Query param required", http.StatusBadRequest)
		return
	}

	query = strings.TrimSpace(query) + "%" // for LIKE search

	// Query users who match username, firstName, or lastName, excluding group members and those already invited
	// Note: Adjust table/column names as per your DB schema
	sqlQuery := `
	SELECT u.id, u.username, u.firstName, u.lastName,
		EXISTS(SELECT 1 FROM group_members gm WHERE gm.user_id = u.id AND gm.group_id = ?) AS is_member,
		EXISTS(SELECT 1 FROM group_invitations gi WHERE gi.user_id = u.id AND gi.group_id = ? AND gi.status = 'pending') AS is_invited
	FROM users u
	WHERE (u.username LIKE ? OR u.firstName LIKE ? OR u.lastName LIKE ?)
	  AND u.id NOT IN (
		SELECT user_id FROM group_members WHERE group_id = ?
	  )
	ORDER BY u.username ASC
	LIMIT 5;
	`

	rows, err := sqlite.DB.Query(sqlQuery, groupID, groupID, query, query, query, groupID)
	if err != nil {
		http.Error(w, "DB query failed", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var results []SearchUser
	for rows.Next() {
		var u SearchUser
		err := rows.Scan(&u.Id, &u.Username, &u.FirstName, &u.LastName, &u.IsMember, &u.IsInvited)
		if err != nil {
			http.Error(w, "Failed to scan rows", http.StatusInternalServerError)
			return
		}
		results = append(results, u)
	}

	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Access-Control-Allow-Origin", "*") // CORS header
	json.NewEncoder(w).Encode(results)
}
