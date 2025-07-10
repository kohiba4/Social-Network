package models

import (
	"database/sql"
	"fmt"
)

type Chat struct {
	Sender  string `json:"sender"`  // ID of the sender
	Receiver string `json:"receiver"` // ID of the recipient
	Content  string `json:"content"`  // Message content
	MsgDate  string `json:"msgdate"`
}


func CreateChat(db *sql.DB, chat Chat) error {
	query := `
    INSERT INTO chats (sender_id, receiver_id, content, sent_at)
    VALUES (?, ?, ?, ?)`

	_, err := db.Exec(
		query,
		chat.Sender, chat.Receiver, chat.Content, chat.MsgDate,
	)
	if err != nil {
		fmt.Printf("Error creating chat: %v", err)
		return err
	}
	return nil
}
