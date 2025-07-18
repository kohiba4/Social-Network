package handlers

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"sync"

	"social-network/backend/pkg/models"
)

var (
	// Map to store client channels for each user
	clients   = make(map[int][]chan models.NotificationEvent)
	clientsMu sync.RWMutex
)

func NotificationsHandler(w http.ResponseWriter, r *http.Request) {
	log.Printf("NotificationsHandler: New connection attempt")

	// Set headers for SSE
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")
	w.Header().Set("Access-Control-Allow-Origin", "http://localhost:3000")
    w.Header().Set("Access-Control-Allow-Credentials", "true")

	    // Flush headers immediately
    if f, ok := w.(http.Flusher); ok {
        f.Flush()
    } else {
        log.Printf("Streaming unsupported")
        http.Error(w, "Streaming unsupported", http.StatusInternalServerError)
        return
    }

	userIDVal := r.Context().Value(UserIDKey)
	if userIDVal == nil {
		log.Printf("NotificationsHandler: No user ID in context")
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	userID := userIDVal.(int)
	log.Printf("NotificationsHandler: Connection established for user %d", userID)

	// Create channel for this client
	notifications := make(chan models.NotificationEvent)

	// Register client
	clientsMu.Lock()
	clients[userID] = append(clients[userID], notifications)
	log.Printf("NotificationsHandler: Registered new client. Total clients for user %d: %d",
		userID, len(clients[userID]))
	clientsMu.Unlock()

	// Clean up on disconnect
	defer func() {
		clientsMu.Lock()
		for i, ch := range clients[userID] {
			if ch == notifications {
				clients[userID] = append(clients[userID][:i], clients[userID][i+1:]...)
				break
			}
		}
		if len(clients[userID]) == 0 {
			delete(clients, userID)
		}
		clientsMu.Unlock()
		close(notifications)
	}()

	// Keep connection alive and send notifications
	for {
		select {
		case event := <-notifications:
			data, err := json.Marshal(event)
			if err != nil {
				log.Printf("Error marshaling notification: %v", err)
				continue
			}
			log.Printf("Writing notification to stream for user %d: %s", userID, string(data))
			fmt.Fprintf(w, "data: %s\n\n", data)
			w.(http.Flusher).Flush()
		case <-r.Context().Done():
			log.Printf("Client connection closed for user %d", userID)
			return
		}
	}
}

func SendNotification(userID int, event models.NotificationEvent) {
    log.Printf("SendNotification called for user %d", userID)
    
    clientsMu.RLock()
    defer clientsMu.RUnlock()

    channels, exists := clients[userID]
    log.Printf("Active connections for user %d: %v", userID, exists)
    if exists {
        log.Printf("Number of channels for user %d: %d", userID, len(channels))
        for _, ch := range channels {
            ch <- event
            log.Printf("Notification sent to channel for user %d", userID)
        }
    } else {
        log.Printf("No active connections found for user %d", userID)
    }
}