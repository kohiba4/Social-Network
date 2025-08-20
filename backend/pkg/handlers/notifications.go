package handlers

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"
	"sync"

	"social-network/pkg/db/sqlite"
	"social-network/pkg/models"
	// "github.com/gorilla/mux"
)

var (
	// Map to store client channels for each user
	clientsNoti   = make(map[int][]chan models.NotificationEvent)
	clientsNotiMu sync.RWMutex
)

func NotificationsHandler(w http.ResponseWriter, r *http.Request) {
	log.Printf("NotificationsHandler: New connection attempt")

	userIDx := r.URL.Query().Get("userId")
	if userIDx == "" {
		http.Error(w, "Missing userId", http.StatusBadRequest)
		return
	}
	userID, err := strconv.Atoi(userIDx)
	if err != nil {
		http.Error(w, "Invalid user ID", http.StatusBadRequest)
		return
	}

	log.Printf("NotificationsHandler: Connection established for user %d", userID)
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
	log.Printf("NotificationsHandler: Connection established for user %d", userID)

	// Create channel for this client
	notifications := make(chan models.NotificationEvent)

	// Register client
	clientsNotiMu.Lock()
	clientsNoti[userID] = append(clientsNoti[userID], notifications)
	log.Printf("NotificationsHandler: Registered new client. Total clientsNoti for user %d: %d",
		userID, len(clientsNoti[userID]))
	clientsNotiMu.Unlock()

	// Clean up on disconnect
	defer func() {
		clientsNotiMu.Lock()
		for i, ch := range clientsNoti[userID] {
			if ch == notifications {
				clientsNoti[userID] = append(clientsNoti[userID][:i], clientsNoti[userID][i+1:]...)
				break
			}
		}
		if len(clientsNoti[userID]) == 0 {
			delete(clientsNoti, userID)
		}
		clientsNotiMu.Unlock()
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

// sends notification to active users
func SendNotification(userID int, event models.NotificationEvent) {
	log.Printf("SendNotification called for user %d", userID)

	// Save to database first
	events, err := SaveNotification(event)
	if err != nil {
		log.Printf("Error saving notification: %v", err)
		return
	}

	// Then send to active connections
	clientsNotiMu.RLock()
	defer clientsNotiMu.RUnlock()

	channels, exists := clientsNoti[userID]
	log.Printf("Active connections for user %d: %v", userID, exists)
	if exists {
		log.Printf("Number of channels for user %d: %d", userID, len(channels))
		for _, ch := range channels {
			ch <- events
			log.Printf("Notification sent to channel for user %d", userID)
		}
	} else {
		log.Printf("No active connections found for user %d", userID)
	}
}

// sends notification removal to active users
// This is used when a follow notification is deleted
func SendNotificationRemoval(userID int, fromUser string) {
	removal := models.NotificationEvent{
		Type:     "notification_removed",
		ToUser:   userID,
		FromUser: fromUser,
	}

	clientsNotiMu.RLock()
	defer clientsNotiMu.RUnlock()

	if channels, exists := clientsNoti[userID]; exists {
		for _, ch := range channels {
			ch <- removal
		}
	}
}

// Inserts notification in db
	func SaveNotification(event models.NotificationEvent) (models.NotificationEvent, error) {
			if event.Type == "group_event_created" || event.Type == "group_join_request" || event.Type == "group_invite" {
			return event, nil
		}
		query := `
			INSERT INTO notifications (user_id, type, reference_id, message, is_read, created_at)
			VALUES (?, ?, ?, ?, ?, ?)
		`
		result, err := sqlite.DB.Exec(query,
			event.ToUser,
			event.Type,
			event.From,
			event.Message,
			event.IsRead,
			event.Timestamp,
		)

		if err != nil {
			return models.NotificationEvent{}, err
		}

		id, err := result.LastInsertId()
		if err != nil {
			return models.NotificationEvent{}, err
		}

		event.ID = int(id) // Set the ID from DB

		return event, err
	}

// Gets notifications for a user from db
func GetUserNotifications(userID int) ([]models.NotificationEvent, error) {
	query := `
       SELECT 
            n.id,
            n.user_id,
            n.type,
            n.reference_id,
            CASE 
                WHEN n.type IN ('follow_request', 'new_follower', 'accepted_follow_request') THEN u.username
                WHEN n.type IN ('group_invite', 'group_event_created', 'group_join_request') THEN g.title || ''  -- or any other useful group info
                ELSE NULL
            END AS from_user,
            n.message,
            n.is_read,
            n.created_at,
			 CASE 
                WHEN n.type = 'group_join_request' THEN gi.group_id
                ELSE NULL
            END AS group_id,
            CASE 
                WHEN n.type = 'group_join_request' THEN gi.user_id
                ELSE NULL
            END AS requester_id
        FROM notifications n
            LEFT JOIN users u 
  ON n.type IN ('follow_request', 'new_follower', 'accepted_follow_request')
  AND u.id = n.reference_id
            LEFT JOIN group_invitations gi 
                ON (
				(n.type = 'group_invite' AND n.reference_id = gi.id)
				OR (n.type = 'group_join_request' AND n.reference_id = gi.id)
			)

           LEFT JOIN groups g
            ON (
                 (n.type = 'group_invite'       AND g.id = gi.group_id)
              OR (n.type ='group_event_created' AND g.id = n.reference_id)
			  OR (n.type = 'group_join_request' AND g.id = gi.group_id)
            )
                    WHERE n.user_id = ?
                    ORDER BY n.created_at DESC    
            `
	rows, err := sqlite.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()



	var notifications []models.NotificationEvent
	for rows.Next() {
		var n models.NotificationEvent
		err := rows.Scan(
			&n.ID,
			&n.ToUser,
			&n.Type,
			&n.From,
			&n.FromUser, // Get username from join
			&n.Message,
			&n.IsRead,
			&n.Timestamp,
			&n.ReferenceID,    // New field
            &n.RequesterId, // New field
		)
		if err != nil {
			return nil, err
		}
		
		notifications = append(notifications, n)
	}
	return notifications, nil
}

func MarkAsReadHandler(w http.ResponseWriter, r *http.Request) {
	log.Printf("MarkAsReadHandler called")
	userIDx := r.Header.Get("X-User-ID")
	if userIDx == "" {
		http.Error(w, "Missing user ID", http.StatusBadRequest)
		return
	}
	userID, err := strconv.Atoi(userIDx)
	if err != nil {
		http.Error(w, "Invalid user ID", http.StatusBadRequest)
		return
	}
	if err := MarkNotificationsAsRead(userID); err != nil {
		log.Printf("Error marking notifications as read: %v", err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}

func MarkNotificationsAsRead(userID int) error {
	query := `UPDATE notifications SET is_read = 1 WHERE user_id = ?`
	_, err := sqlite.DB.Exec(query, userID)
	return err
}

// handles fetching notifications for a user
func GetNotificationsHandler(w http.ResponseWriter, r *http.Request) {
	log.Printf("GetNotificationsHandler called")
	userIDStr := r.URL.Query().Get("userId")
	log.Printf("GetNotificationsHandler called for userId: %s", userIDStr)
	userID, err := strconv.Atoi(userIDStr)
	if err != nil {
		http.Error(w, "Invalid user ID", http.StatusBadRequest)
		return
	}

	notifications, err := GetUserNotifications(userID)
	if err != nil {
		log.Printf("Error fetching notifications: %v", err)
		http.Error(w, "Error fetching notifications", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(notifications)
	log.Printf("GetNotificationsHandler: Fetched %d notifications for user %d", len(notifications), userID)
}

// deletes notification upon unfollow
// fromuserid = follower id
// touserid = following id
func DeleteFollowNotification(fromUserID int, toUserID int) error {
	log.Printf("Deleting follow notification for user %d from user %d", toUserID, fromUserID)

	// Get username for the removal notification
	username, err := GetUsernameByID(sqlite.DB, fromUserID)
	if err != nil {
		log.Printf("Error getting username: %v", err)
		return err
	}

	// Get username for the removal notification of type accepted request
	usernameA, err := GetUsernameByID(sqlite.DB, toUserID)
	if err != nil {
		log.Printf("Error getting username: %v", err)
		return err
	}

	// Check if accepted_follow_request exists with swapped params
	var exists bool
	checkQuery := `
        SELECT EXISTS (
            SELECT 1 FROM notifications 
            WHERE user_id = ? AND reference_id = ? AND type = 'accepted_follow_request'
        )
    `
	err = sqlite.DB.QueryRow(checkQuery, fromUserID, toUserID).Scan(&exists)
	if err != nil {
		log.Printf("Error checking accepted_follow_request existence: %v", err)
		return err
	}

	var query string
	var args []interface{}

	if exists {
		// Delete accepted_follow_request with swapped user_id and reference_id (for previously following a private user)
		query = `
            DELETE FROM notifications 
            WHERE user_id = ? AND reference_id = ? AND type = 'accepted_follow_request'
        `
		args = []interface{}{fromUserID, toUserID}
		_, err = sqlite.DB.Exec(query, args...)
		if err != nil {
			log.Printf("Error deleting follow notification of type= accepted_follow_request: %v", err)
			return err
		}
		// Send real-time notification removal with username
		go SendNotificationRemoval(fromUserID, usernameA)

	} 
		// Delete normal follow notifications
		query = `
            DELETE FROM notifications 
            WHERE reference_id = ? AND user_id = ? AND type IN ('new_follower', 'follow_request')
        `
		args = []interface{}{fromUserID, toUserID}

		_, err = sqlite.DB.Exec(query, args...)
		if err != nil {
			log.Printf("Error deleting follow notification: %v", err)
			return err
		}
		// Send real-time notification removal with username
		go SendNotificationRemoval(toUserID, username)


	return nil
}
