package services

import (
	"database/sql"
	"fmt"
	"log"

	"social-network/pkg/models"
)

func CreateChat(db *sql.DB, chat models.Chat) error {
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

func GetChat(db *sql.DB, sender_id int, receiver_id int) ([]models.ChatToGet, error) {
	query := `
        SELECT sender_id, receiver_id, content, sent_at, is_read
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

	var chats []models.ChatToGet

	for rows.Next() {
		var chat models.ChatToGet
		if err := rows.Scan(&chat.Sender, &chat.Receiver, &chat.Content, &chat.MsgDate, &chat.IsRead); err != nil {
			return nil, fmt.Errorf("failed to scan chat: %v", err)
		}
		chat.SenderUserName = ""
		chat.SenderFirstName = ""
		chat.SenderLastName = ""
		chat.SenderPfp = ""
		chat.MsgType = "text"
		chats = append(chats, chat)
	}

	return chats, nil
}

func UpdateChatReadStatus(db *sql.DB, sender_id string, receiver_id string) error {
	query := `
	UPDATE chats
	SET is_read = 1
	WHERE sender_id = ? AND receiver_id = ?`

	_, err := db.Exec(query, sender_id, receiver_id)
	if err != nil {
		fmt.Printf("Error updating chat read status: %v", err)
		return err
	}
	return nil
}

func CreateGroupChat(db *sql.DB, chat models.Chat) error {
	log.Printf("Creating group chat: %+v\n", chat)
	query := `
    INSERT INTO group_chats (sender_id, group_id, message, created_at)
    VALUES (?, ?, ?, ?)`

	_, err := db.Exec(
		query,
		chat.Sender, chat.Receiver, chat.Content, chat.MsgDate,
	)
	if err != nil {
		fmt.Printf("Error creating group chat: %v", err)
		return err
	}
	return nil
}

func GetGroupChat(db *sql.DB, group_id int) ([]models.ChatToGet, error) {
	query := `
        SELECT sender_id, group_id, message, created_at
        FROM group_chats
        WHERE group_id = ?`

	rows, err := db.Query(query, group_id)
	if err == sql.ErrNoRows {
		return nil, err
	}
	if err != nil {
		fmt.Println(err)
		return nil, fmt.Errorf("database error: %v", err)
	}

	defer rows.Close()

	var chats []models.ChatToGet

	for rows.Next() {
		var chat models.ChatToGet
		// the receiver is the group id i kept the struct as is becuase i dont need a new struct
		if err := rows.Scan(&chat.Sender, &chat.Receiver, &chat.Content, &chat.MsgDate); err != nil {
			return nil, fmt.Errorf("failed to scan chat: %v", err)
		}
		sender, err := GetUserByID(db, chat.Sender)
		if err != nil {
			return nil, fmt.Errorf("failed to get sender user: %v", err)
		}
		chat.SenderUserName = sender.Username
		chat.SenderFirstName = sender.FirstName
		chat.SenderLastName = sender.LastName
		chat.SenderPfp = sender.Pfp
		chat.IsRead = false
		chat.MsgType = "group_text"
		chats = append(chats, chat)
	}

	return chats, nil
}
