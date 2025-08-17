package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/models"
	"social-network/pkg/services"
	"sync"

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
var connMutexes = make(map[string]*sync.Mutex) // Mutex for each connection
var once sync.Once                             // Ensure HandleMessages is only started once

// Message structure to hold incoming messages
type Message struct {
	Sender          string `json:"sender"`          // ID of the sender
	SenderUserName  string `json:"senderUserName"`  // Username of the sender
	SenderFirstName string `json:"senderFirstName"` // First name of the sender
	SenderLastName  string `json:"senderLastName"`  // Last name of the sender
	SenderPfp       string `json:"senderPfp"`       // Profile picture URL of the sender
	Receiver        string `json:"receiver"`        // ID of the recipient
	Content         string `json:"content"`         // Message content
	MsgDate         string `json:"msgdate"`
	IsRead          bool   `json:"isRead"`
	MsgType         string `json:"msgtype"` // text, group_text, online, offline, isRead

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
	connMutexes[userID] = &sync.Mutex{} // Create mutex for this connection
	mu.Unlock()
	fmt.Println("Clients connected: ", clients)

	// Start message handler only once
	once.Do(func() {
		go HandleMessages()
	})

	newJoinMsg := Message{userID, "", "", "", "", "", "", "", false, "online"}
	broadcast <- newJoinMsg

	for {
		fmt.Println("Waiting for messages from", userID)

		_, rawMsg, err := ws.ReadMessage()
		if err != nil {
			leaveMsg := Message{userID, "", "", "", "", "", "", "", false, "offline"}
			broadcast <- leaveMsg
			fmt.Println("Read error:", err)

			// Clean up client and mutex
			mu.Lock()
			delete(clients, userID)
			delete(connMutexes, userID)
			mu.Unlock()
			break
		}

		// Log the raw message
		fmt.Println("Raw message received:", string(rawMsg))

		// Unmarshal JSON into the RecievedMessage struct
		var msg Message
		if err := json.Unmarshal(rawMsg, &msg); err != nil {
			leaveMsg := Message{userID, "", "", "", "", "", "", "", false, "offline"}
			broadcast <- leaveMsg
			fmt.Println("JSON unmarshal error:", err)
			break
		}

		fmt.Println("Received:", string(msg.Content))

		chatMessage := &models.Chat{
			Sender:   msg.Sender,
			Receiver: msg.Receiver,
			Content:  msg.Content,
			MsgDate:  msg.MsgDate,
		}

		var msgStr Message
		switch msg.MsgType {
		case "group_text":
			if err := services.CreateGroupChat(sqlite.DB, *chatMessage); err != nil {
				writeJSONError(w, http.StatusInternalServerError, "Failed to create chat: "+err.Error())
				fmt.Printf("Chat creation error: %v", err)
				return
			}

			user, err := services.GetUserByID(sqlite.DB, userID)
			if err != nil {
				writeJSONError(w, http.StatusInternalServerError, "Failed get user: "+err.Error())
				fmt.Printf("couldn't get user info: %v", err)
				return
			}
			msgStr = Message{user.UserID, user.Username, user.FirstName, user.LastName, user.Pfp, msg.Receiver, msg.Content, msg.MsgDate, false, msg.MsgType}

		case "text":
			if err := services.CreateChat(sqlite.DB, *chatMessage); err != nil {
				writeJSONError(w, http.StatusInternalServerError, "Failed to create chat: "+err.Error())
				fmt.Printf("Chat creation error: %v", err)
				return
			}

			// Get user info for the sender to populate sender details
			user, err := services.GetUserByID(sqlite.DB, userID)
			if err != nil {
				writeJSONError(w, http.StatusInternalServerError, "Failed get user: "+err.Error())
				fmt.Printf("couldn't get user info: %v", err)
				return
			}
			msgStr = Message{user.UserID, user.Username, user.FirstName, user.LastName, user.Pfp, msg.Receiver, msg.Content, msg.MsgDate, false, msg.MsgType}

		case "isRead":
			if err := services.UpdateChatReadStatus(sqlite.DB, msg.Sender, msg.Receiver); err != nil {
				writeJSONError(w, http.StatusInternalServerError, "Failed to update chat read status: "+err.Error())
				fmt.Printf("Chat read status update error: %v", err)
				return
			}
			msgStr = Message{msg.Sender, "", "", "", "", msg.Receiver, "", "", true, msg.MsgType}
		case "typing":
			msgStr = Message{msg.Sender, "", "", "", "", msg.Receiver, "", "", false, msg.MsgType}
		case "stop_typing":
			msgStr = Message{msg.Sender, "", "", "", "", msg.Receiver, "", "", false, msg.MsgType}
		}
		broadcast <- msgStr

	}

	// Clean up when connection closes
	mu.Lock()
	delete(clients, userID)
	delete(connMutexes, userID)
	mu.Unlock()
}

// Safe WebSocket write with mutex protection
func safeWriteJSON(userID string, conn *websocket.Conn, msg Message) error {
	mu.Lock()
	connMutex, exists := connMutexes[userID]
	mu.Unlock()

	if !exists {
		return fmt.Errorf("connection mutex not found for user %s", userID)
	}

	connMutex.Lock()
	defer connMutex.Unlock()

	// Check if connection is still valid
	mu.Lock()
	_, stillExists := clients[userID]
	mu.Unlock()

	if !stillExists {
		return fmt.Errorf("connection no longer exists for user %s", userID)
	}

	return conn.WriteJSON(msg)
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
				if err := safeWriteJSON(msg.Receiver, recipientConn, msg); err != nil {
					fmt.Println("Error writing message to recipient:", err)
					recipientConn.Close()
					mu.Lock()
					delete(clients, msg.Receiver)
					delete(connMutexes, msg.Receiver)
					mu.Unlock()
					leaveMsg := Message{msg.Receiver, "", "", "", "", "", "", "", false, "offline"}
					broadcast <- leaveMsg
				}
				// Send the same message back to the sender (if you need to)
				if err := safeWriteJSON(msg.Sender, senderConn, msg); err != nil {
					fmt.Println("Error writing message to sender:", err)
					senderConn.Close()
					mu.Lock()
					delete(clients, msg.Sender)
					delete(connMutexes, msg.Sender)
					mu.Unlock()
					leaveMsg := Message{msg.Sender, "", "", "", "", "", "", "", false, "offline"}
					broadcast <- leaveMsg
				}
			} else if isRecieverConnected && !isSenderConnected {
				// If the recipient was not found, log an error
				fmt.Println("sender not found:", msg.Sender)
			} else if isSenderConnected && !isRecieverConnected {
				// If the recipient was not found, log an error
				if err := safeWriteJSON(msg.Sender, senderConn, msg); err != nil {
					fmt.Println("Error writing message to sender:", err)
					senderConn.Close()
					mu.Lock()
					delete(clients, msg.Sender)
					delete(connMutexes, msg.Sender)
					mu.Unlock()
					leaveMsg := Message{msg.Sender, "", "", "", "", "", "", "", false, "offline"}
					broadcast <- leaveMsg
				}
				fmt.Println("receiver not found:", msg.Receiver)
			} else {
				fmt.Println("sender not found:", msg.Sender)
				fmt.Println("receiver not found:", msg.Receiver)
			}
		} else if msg.MsgType == "group_text" {
			err, membersIDs := services.GetGroupMemberID(sqlite.DB, msg.Receiver)
			if err != nil {
				fmt.Println("Error getting group members ids:", err)
			}

			mu.Lock()
			for _, memberID := range membersIDs {
				memberConn, isMemberConnected := clients[memberID]
				if isMemberConnected {
					// Use goroutine for concurrent sending to multiple members
					go func(id string, conn *websocket.Conn) {
						if err := safeWriteJSON(id, conn, msg); err != nil {
							fmt.Println("Error writing message to member:", err)
							conn.Close()
							mu.Lock()
							delete(clients, id)
							delete(connMutexes, id)
							mu.Unlock()
							leaveMsg := Message{id, "", "", "", "", "", "", "", false, "offline"}
							broadcast <- leaveMsg
						}
					}(memberID, memberConn)
				}
			}
			mu.Unlock()
		} else if msg.MsgType == "online" || msg.MsgType == "offline" {
			mu.Lock()
			clientsCopy := make(map[string]*websocket.Conn)
			for id, conn := range clients {
				clientsCopy[id] = conn
			}
			mu.Unlock()

			for clientID, conn := range clientsCopy {
				go func(id string, c *websocket.Conn) {
					if err := safeWriteJSON(id, c, msg); err != nil {
						fmt.Println("Error writing message to receiver:", err)
						c.Close()
						mu.Lock()
						delete(clients, id)
						delete(connMutexes, id)
						mu.Unlock()
						leaveMsg := Message{id, "", "", "", "", "", "", "", false, "offline"}
						broadcast <- leaveMsg
					}
				}(clientID, conn)
			}
		} else if msg.MsgType == "isRead" {
			mu.Lock()
			_, isReceiverConnected := clients[msg.Receiver]
			senderConn, isSenderConnected := clients[msg.Sender]
			mu.Unlock()
			if isReceiverConnected && isSenderConnected {
				// Send the message to the sender
				if err := safeWriteJSON(msg.Sender, senderConn, msg); err != nil {
					fmt.Println("Error writing message to sender:", err)
					senderConn.Close()
					mu.Lock()
					delete(clients, msg.Sender)
					delete(connMutexes, msg.Sender)
					mu.Unlock()
					leaveMsg := Message{msg.Sender, "", "", "", "", "", "", "", false, "offline"}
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
		} else if msg.MsgType == "typing" || msg.MsgType == "stop_typing" {
			mu.Lock()
			// fmt.Println("sender: ", msg.Sender, "  Receiver: ", msg.Receiver)
			recipientConn, isReceiverConnected := clients[msg.Receiver]
			// fmt.Println("recipient web socket: ", recipientConn)
			_, isSenderConnected := clients[msg.Sender]
			mu.Unlock()
			if isReceiverConnected && isSenderConnected {
				// Send the message to the recipient
				if err := safeWriteJSON(msg.Receiver, recipientConn, msg); err != nil {
					fmt.Println("Error writing message to recipient:", err)
					recipientConn.Close()
					mu.Lock()
					delete(clients, msg.Receiver)
					delete(connMutexes, msg.Receiver)
					mu.Unlock()
					leaveMsg := Message{msg.Receiver, "", "", "", "", "", "", "", false, "offline"}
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

func GetOnlineUsers() []string {
	var IDs []string
	for ID, _ := range clients {
		IDs = append(IDs, ID)
	}
	return IDs
}
