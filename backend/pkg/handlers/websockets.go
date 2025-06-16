package handlers

import (
	// "encoding/json"
	"fmt"
	"net/http"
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

// Message structure to hold incoming messages
type Message struct {
	MsgType   string `json:"msgtype"`   //chat, online, offline
	Sender    string `json:"sender"`    // ID of the sender
	Recipient string `json:"recipient"` // ID of the recipient
	Content   string `json:"content"`   // Message content
	MsgDate   string `json:"msgdate"`
}

type RecievedMessage struct {
	Recipient string `json:"recipient"` // ID of the recipient
	Content   string `json:"content"`   // Message content
	MsgDate   string `json:"msgdate"`
	MsgType   string `json:"msgtype"`
}

// func HandleConnections(w http.ResponseWriter, r *http.Request) {
// 	// Upgrade HTTP connection to WebSocket
// 	ws, err := upgrader.Upgrade(w, r, nil)
// 	if err != nil {
// 		fmt.Println("Error upgrading to WebSocket:", err)
// 		return
// 	}
// 	defer ws.Close()

// 	// Get user ID from cookie
// 	clientUUID := assist.GetUserIDCookie(w, r)
// 	if clientUUID == "" {
// 		fmt.Println("Client ID is empty, closing connection")
// 		return
// 	}

// 	clientID, err := model.GetUserIdFromUUID(clientUUID)
// 	if err != nil {
// 		fmt.Println("couldn't find user id: ", err)
// 		return
// 	}
// 	// Register new client
// 	mu.Lock()
// 	clients[clientID] = ws
// 	mu.Unlock()
// 	// fmt.Println("Clients connected: ", clients)

// 	newJoinMsg := Message{"online", clientID, "", "", ""}
// 	broadcast <- newJoinMsg

// 	for {
// 		_, rawMsg, err := ws.ReadMessage()
// 		if err != nil {
// 			fmt.Println("Read error:", err)
// 			break
// 		}

// 		// Log the raw message
// 		// fmt.Println("Raw message received:", string(rawMsg))

// 		// Unmarshal JSON into the RecievedMessage struct
// 		var msg RecievedMessage
// 		if err := json.Unmarshal(rawMsg, &msg); err != nil {
// 			fmt.Println("JSON unmarshal error:", err)
// 			break
// 		}

// 		msgStr := Message{msg.MsgType, clientID, msg.Recipient, msg.Content, msg.MsgDate}

// 		// fmt.Println("Received:", string(msg.Content))
// 		if msg.MsgType == "chat" {
// 			if err = model.AddMessage(clientUUID, msg.Recipient, msg.Content, msg.MsgDate); err != nil {
// 				fmt.Println("message was not added to the database: ", err)
// 				break
// 			}
// 		}

// 		broadcast <- msgStr
// 	}
// 	HandleMessages()

// }

func HandleMessages() {
	fmt.Println("Message handler started")
	for {
		msg := <-broadcast
		if msg.MsgType == "chat" {
			mu.Lock()
			// fmt.Println("sender: ", msg.Sender, "  Receiver: ", msg.Recipient)
			recipientConn, isRecieverConnected := clients[msg.Recipient]
			// fmt.Println("recipient web socket: ", recipientConn)
			senderConn, isSenderConnected := clients[msg.Sender]
			mu.Unlock()
			if isRecieverConnected && isSenderConnected {
				// Send the message to the recipient
				if err := recipientConn.WriteJSON(msg); err != nil {
					fmt.Println("Error writing message to recipient:", err)
					recipientConn.Close()
					mu.Lock()
					delete(clients, msg.Recipient)
					mu.Unlock()
					leaveMsg := Message{"offline", msg.Recipient, "", "", ""}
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
				fmt.Println("reciever not found:", msg.Recipient)
			} else {
				fmt.Println("sender not found:", msg.Sender)
				fmt.Println("reciever not found:", msg.Recipient)
			}

		} else if msg.MsgType == "online" || msg.MsgType == "offline" {
			for clientID, conn := range clients {
				if err := conn.WriteJSON(msg); err != nil {
					fmt.Println("Error writing message to reciever:", err)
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
			// fmt.Println("sender: ", msg.Sender, "  Receiver: ", msg.Recipient)
			recipientConn, isRecieverConnected := clients[msg.Recipient]
			// fmt.Println("recipient web socket: ", recipientConn)
			_, isSenderConnected := clients[msg.Sender]
			mu.Unlock()
			if isRecieverConnected && isSenderConnected {
				// Send the message to the recipient
				if err := recipientConn.WriteJSON(msg); err != nil {
					fmt.Println("Error writing message to recipient:", err)
					recipientConn.Close()
					mu.Lock()
					delete(clients, msg.Recipient)
					mu.Unlock()
					leaveMsg := Message{"offline", msg.Recipient, "", "", ""}
					broadcast <- leaveMsg
				}

			} else if isRecieverConnected && !isSenderConnected {
				// If the recipient was not found, log an error
				fmt.Println("sender not found:", msg.Sender)
			} else if isSenderConnected && !isRecieverConnected {

				fmt.Println("reciever not found:", msg.Recipient)
			} else {
				fmt.Println("sender not found:", msg.Sender)
				fmt.Println("reciever not found:", msg.Recipient)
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
