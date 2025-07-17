package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"sync"
	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/models"
	"github.com/gorilla/websocket"
)

var clients = make(map[string]*websocket.Conn) // Connected clients
var broadcast = make(chan Message)             // Message channel
var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true // Allow all connections (modify for security)
	},
}
var mu sync.Mutex

// Message structure to hold incoming messages
type Message struct {
	Sender  string `json:"sender"`  // ID of the sender
	Receiver string `json:"receiver"` // ID of the recipient
	Content string `json:"content"`  // Message content
	MsgDate string `json:"msgdate"`
	MsgType string `json:"msgtype"`  //chat, online, offline

}

type RecievedMessage struct {
	Receiver string `json:"receiver"` // ID of the recipient
	Content  string `json:"content"`  // Message content
	MsgDate  string `json:"msgdate"`
	MsgType  string `json:"msgtype"`
}

func HandleConnections(w http.ResponseWriter, r *http.Request) {
	// Upgrade HTTP connection to WebSocket
	ws, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		fmt.Println("Error upgrading to WebSocket:", err)
		return
	}
	defer ws.Close()

	userID := r.URL.Query().Get("id")
	if userID == "" {
		http.Error(w, "Missing user ID", http.StatusBadRequest)
		return
	}

	fmt.Println("WebSocket connection from user:", userID)
	// Register new client
	mu.Lock()
	clients[userID] = ws
	mu.Unlock()
	fmt.Println("Clients connected: ", clients)

	newJoinMsg := Message{userID, "", "", "", "online"}
	broadcast <- newJoinMsg

	for {
		fmt.Println("Waiting for messages from", userID)

		_, rawMsg, err := ws.ReadMessage()
		if err != nil {
			fmt.Println("Read error:", err)
			break
		}

		// Log the raw message
		fmt.Println("Raw message received:", string(rawMsg))

		// Unmarshal JSON into the RecievedMessage struct
		var msg Message
		if err := json.Unmarshal(rawMsg, &msg); err != nil {
			fmt.Println("JSON unmarshal error:", err)
			break
		}

		msgStr := Message{msg.Sender, msg.Receiver, msg.Content, msg.MsgDate, msg.MsgType}


		fmt.Println("Received:", string(msg.Content))
		// if msg.MsgType == "chat" {
		// 	if err = model.AddMessage(clientUUID, msg.Receiver, msg.Content, msg.MsgDate); err != nil {
		// 		fmt.Println("message was not added to the database: ", err)
		// 		break
		// 	}
		// }

		chatMessage := &models.Chat{
			Sender:  msg.Sender,
			Receiver: msg.Receiver,
			Content:  msg.Content,
			MsgDate:  msg.MsgDate,
		}

		// Insert the chat into the database
		if err := models.CreateChat(sqlite.DB, *chatMessage); err != nil {
			writeJSONError(w, http.StatusInternalServerError, "Failed to create chat: " + err.Error())
			fmt.Printf("Chat creation error: %v", err)
			return
		}
		broadcast <- msgStr

		
	}

}

func HandleMessages() {
	fmt.Println("Message handler started")
	for {
		msg := <-broadcast
		if msg.MsgType == "text" {
			mu.Lock()
			// fmt.Println("sender: ", msg.Sender, "  Receiver: ", msg.Receiver)
			recipientConn, isRecieverConnected := clients[msg.Receiver]
			// fmt.Println("recipient web socket: ", recipientConn)
			senderConn, isSenderConnected := clients[msg.Sender]
			mu.Unlock()
			if isRecieverConnected && isSenderConnected {
				// Send the message to the recipient
				if err := recipientConn.WriteJSON(msg); err != nil {
					fmt.Println("Error writing message to recipient:", err)
					recipientConn.Close()
					mu.Lock()
					delete(clients, msg.Receiver)
					mu.Unlock()
					leaveMsg := Message{"offline", msg.Receiver, "", "", ""}
					broadcast <- leaveMsg
				}
				// Send the same message back to the sender (if you need to)
				if err := senderConn.WriteJSON(msg); err != nil {
					fmt.Println("Error writing message to sender:", err)
					senderConn.Close()
					mu.Lock()
					delete(clients, msg.Sender)
					mu.Unlock()
					leaveMsg := Message{"offline", msg.Sender, "", "", ""}
					broadcast <- leaveMsg
				}
			} else if isRecieverConnected && !isSenderConnected {
				// If the recipient was not found, log an error
				fmt.Println("sender not found:", msg.Sender)
			} else if isSenderConnected && !isRecieverConnected {
				// If the recipient was not found, log an error
				if err := senderConn.WriteJSON(msg); err != nil {
					fmt.Println("Error writing message to sender:", err)
					senderConn.Close()
					mu.Lock()
					delete(clients, msg.Sender)
					mu.Unlock()
					leaveMsg := Message{"offline", msg.Sender, "", "", ""}
					broadcast <- leaveMsg
				}
				fmt.Println("receiver not found:", msg.Receiver)
			} else {
				fmt.Println("sender not found:", msg.Sender)
				fmt.Println("receiver not found:", msg.Receiver)
			}

		} else if msg.MsgType == "online" || msg.MsgType == "offline" {
			for clientID, conn := range clients {
				if err := conn.WriteJSON(msg); err != nil {
					fmt.Println("Error writing message to receiver:", err)
					conn.Close()
					mu.Lock()
					delete(clients, clientID)
					mu.Unlock()
					leaveMsg := Message{"offline", clientID, "", "", ""}
					broadcast <- leaveMsg

				}
			}
		} else if msg.MsgType == "typing" {
			mu.Lock()
			// fmt.Println("sender: ", msg.Sender, "  Receiver: ", msg.Receiver)
			recipientConn, isReceiverConnected := clients[msg.Receiver]
			// fmt.Println("recipient web socket: ", recipientConn)
			_, isSenderConnected := clients[msg.Sender]
			mu.Unlock()
			if isReceiverConnected && isSenderConnected {
				// Send the message to the recipient
				if err := recipientConn.WriteJSON(msg); err != nil {
					fmt.Println("Error writing message to recipient:", err)
					recipientConn.Close()
					mu.Lock()
					delete(clients, msg.Receiver)
					mu.Unlock()
					leaveMsg := Message{"offline", msg.Receiver, "", "", ""}
					broadcast <- leaveMsg
				}

			} else if isReceiverConnected && !isSenderConnected {
				// If the recipient was not found, log an error
				fmt.Println("sender not found:", msg.Sender)
			} else if isSenderConnected && !isReceiverConnected {

				fmt.Println("receiver not found:", msg.Receiver)
			} else {
				fmt.Println("sender not found:", msg.Sender)
				fmt.Println("receiver not found:", msg.Receiver)
			}
		}
	}

}

func GetOnlineIDs() []string {
	var IDs []string
	for ID, _ := range clients {
		IDs = append(IDs, ID)
	}
	return IDs
}
