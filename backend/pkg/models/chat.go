package models

import (
	"database/sql"
	"fmt"
)

type Chat struct {
	Sender   string `json:"sender"`   // ID of the sender
	Receiver string `json:"receiver"` // ID of the recipient
	Content  string `json:"content"`  // Message content
	MsgDate  string `json:"msgdate"`
}

type ChatToGet struct {
	Sender   string `json:"sender"`   // ID of the sender
	Receiver string `json:"receiver"` // ID of the recipient
	Content  string `json:"content"`  // Message content
	MsgDate  string `json:"msgdate"`
	MsgType  string `json: "msgtype"`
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

func GetChat(db *sql.DB, sender_id int, receiver_id int) ([]ChatToGet, error) {
	query := `
        SELECT sender_id, receiver_id, content, sent_at
        FROM chats
        WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)`

	rows, err := db.Query(query, sender_id, receiver_id, receiver_id, sender_id)
	if err == sql.ErrNoRows {
		return nil, err
	}
	if err != nil {
		fmt.Println(err)
		return nil, fmt.Errorf("database error: %v", err)
	}

	defer rows.Close()

	var chats []ChatToGet

	for rows.Next() {
		var chat ChatToGet
		if err := rows.Scan(&chat.Sender, &chat.Receiver, &chat.Content, &chat.MsgDate); err != nil {
			return nil, fmt.Errorf("failed to scan chat: %v", err)
		}
		chat.MsgType = "Text"
		chats = append(chats, chat)
	}

	return chats, nil
}
