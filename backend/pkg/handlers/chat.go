package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/models"
)

type send_rec_ID struct {
	Sender_ID   int `json:"senderID"`
	Receiver_ID int `json:"receiverID"`
}

func ChatBoxHandler(w http.ResponseWriter, r *http.Request) {
	fmt.Println("chat box handler")
	var reqBody send_rec_ID

	// Decode the JSON body
	err := json.NewDecoder(r.Body).Decode(&reqBody)
	if err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	fmt.Println("Sender ID:", reqBody.Sender_ID, " Receiver ID: ", reqBody.Receiver_ID)

	chats, err := models.GetChat(sqlite.DB, reqBody.Sender_ID, reqBody.Receiver_ID)
	if err == sql.ErrNoRows {
		return
	}
	if err != nil {
		http.Error(w, "Failed to fetch chats", http.StatusInternalServerError)
		return
	}

	// Send the chats as a JSON response
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(chats)
}
