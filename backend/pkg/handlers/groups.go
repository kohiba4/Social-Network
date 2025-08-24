package handlers

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"
	"time"

	"social-network/pkg/db/sqlite"
	db "social-network/pkg/db/sqlite"
	"social-network/pkg/models"
	"social-network/pkg/services"

	"github.com/gorilla/mux"
)

type CreateGroupRequest struct {
	Title       string `json:"title"`
	Description string `json:"description"`
	CreatorID   int    `json:"creator_id"`
	Category    string `json:"category"`
}

type SearchUsersRequest struct {
	SearchTerm string `json:"searchTerm"`
	UserID     int    `json:"userId"`
}

type UserSearchResult struct {
	ID       int    `json:"id"`
	Username string `json:"username"`
}

type InviteUserRequest struct {
	UserID int `json:"userId"`
}

type InviteRequest struct {
	UserId int `json:"userId"`
}

// GET /api/groups/{id}
func GetGroupByIDHandler(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	groupID, err := strconv.Atoi(vars["id"])
	if err != nil {
		http.Error(w, "Invalid group ID", http.StatusBadRequest)
		return
	}

	group, err := models.GetGroupByID(db.DB, groupID)
	if err != nil {
		http.Error(w, "Group not found", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(group)
}

func CreateGroupPostHandler(w http.ResponseWriter, r *http.Request) {
	if err := r.ParseMultipartForm(10 << 20); err != nil { // 10MB limit
		http.Error(w, "Failed to parse multipart form data", http.StatusBadRequest)
		log.Printf("Multipart form parsing error: %v", err)
		return
	}

	vars := mux.Vars(r)
	groupID := vars["groupId"]

	postReq := &models.GroupPostResponse{
		UserID:    r.FormValue("userId"),
		GroupID:   groupID,
		Content:   r.FormValue("text"),
		Image:     r.FormValue("photo"),
		Gif:       r.FormValue("video"),
		CreatedAt: time.Now(),
	}

	file, header, err := r.FormFile("photo")
	if err != nil && err != http.ErrMissingFile {
		http.Error(w, "Error processing file upload", http.StatusBadRequest)
		log.Printf("File upload error: %v", err)
		return
	}

	if file != nil {
		filepath, err := saveFile(file, header.Filename)
		if err != nil {
			http.Error(w, "Error saving file", http.StatusInternalServerError)
			log.Printf("File save error: %v", err)
			return
		}
		postReq.Image = filepath
		defer file.Close()
	}

	if err := services.CreateGroupPost(db.DB, *postReq); err != nil {
		writeJSONError(w, http.StatusInternalServerError, "Failed to create group post: "+err.Error())
		log.Printf("Group post creation error: %v", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
}

func LikeGroupPostHandler(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	postId := vars["postId"]
	if postId == "" {
		http.Error(w, "Invalid post ID", http.StatusBadRequest)
		return
	}

	groupId := vars["groupId"]
	userId := vars["userId"]

	if userId == "" || groupId == "" {
		http.Error(w, "Missing user ID or group ID", http.StatusBadRequest)
		return
	}

	err := services.LikeGroupPost(db.DB, postId, groupId, userId)
	if err != nil {
		http.Error(w, "Failed to like post: "+err.Error(), http.StatusInternalServerError)
		log.Printf("Error liking group post: %v", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{
		"message": "Post like status updated successfully",
	})
}

// GET /api/groups/{id}/posts
func GetGroupPostsHandler(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	groupID, err := strconv.Atoi(vars["id"])
	if err != nil {
		http.Error(w, "Invalid group ID", http.StatusBadRequest)
		return
	}

	posts, err := models.GetPostsByGroupID(db.DB, groupID)
	if err != nil {
		http.Error(w, "Failed to fetch posts", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(posts)
}

func GetAllGroupsHandler(w http.ResponseWriter, r *http.Request) {
	userID := r.Header.Get("X-User-ID")
	if userID == "" {
		http.Error(w, "Missing user ID", http.StatusBadRequest)
		return
	}

	groups, err := models.GetAllGroupsWithMembership(db.DB, userID)
	if err != nil {
		http.Error(w, "Failed to retrieve groups", http.StatusInternalServerError)
		log.Printf("Error fetching groups: %v", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(groups); err != nil {
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
		log.Printf("Error encoding response: %v", err)
	}
}

func CreateGroupHandler(w http.ResponseWriter, r *http.Request) {
	log.Printf("Creating group...")
	var req CreateGroupRequest

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		log.Printf("Failed to parse request: %v", err)
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	log.Printf("Creating group with title: %s, description: %s, creatorID: %d, category: %s", req.Title, req.Description, req.CreatorID, req.Category)

	// Pass the category now to CreateGroup
	group, err := models.CreateGroup(req.Title, req.Description, req.Category, req.CreatorID)
	if err != nil {
		log.Printf("Failed to create group: %v", err)
		http.Error(w, "Failed to create group", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(group)
}

func GetGroupMembersHandler(w http.ResponseWriter, r *http.Request) {
	groupID := mux.Vars(r)["id"]

	rows, err := db.DB.Query(`
		SELECT users.id, users.username, group_members.role, users.firstName, users.lastName
		FROM group_members
		JOIN users ON group_members.user_id = users.id
		WHERE group_members.group_id = ?
	`, groupID)
	if err != nil {
		http.Error(w, "Failed to query group members", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	type Member struct {
		ID        int    `json:"id"`
		Username  string `json:"username"`
		Role      string `json:"role"`
		FirstName string `json:"firstName"`
		LastName  string `json:"lastName"`
	}

	var members []Member
	for rows.Next() {
		var m Member
		if err := rows.Scan(&m.ID, &m.Username, &m.Role, &m.FirstName, &m.LastName); err != nil {
			http.Error(w, "Failed to scan member", http.StatusInternalServerError)
			return
		}
		members = append(members, m)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(members)
}

func SearchUsersForGroupHandler(w http.ResponseWriter, r *http.Request) {
	groupIDStr := mux.Vars(r)["id"]
	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil {
		http.Error(w, "Invalid group ID", http.StatusBadRequest)
		return
	}

	var req SearchUsersRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	query := `
		SELECT id, username FROM users
		WHERE username LIKE '%' || ? || '%'
		AND id != ?
		AND id NOT IN (
			SELECT user_id FROM group_members WHERE group_id = ?
			UNION
			SELECT user_id FROM group_invitations WHERE group_id = ? AND status = 'pending'
		)
		LIMIT 5
	`

	rows, err := db.DB.Query(query, req.SearchTerm, req.UserID, groupID, groupID)
	if err != nil {
		http.Error(w, "Database query failed", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var users []UserSearchResult
	for rows.Next() {
		var user UserSearchResult
		if err := rows.Scan(&user.ID, &user.Username); err != nil {
			http.Error(w, "Row scan failed", http.StatusInternalServerError)
			return
		}
		users = append(users, user)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(users)
}

func InviteUserToGroupHandler(w http.ResponseWriter, r *http.Request) {
	groupIDStr := mux.Vars(r)["id"]
	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil {
		http.Error(w, "Invalid group ID", http.StatusBadRequest)
		return
	}

	var req InviteUserRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	// Check if user is already a member
	var count int
	err = sqlite.DB.QueryRow(`
		SELECT COUNT(*) FROM group_members WHERE user_id = ? AND group_id = ?
	`, req.UserID, groupID).Scan(&count)
	if err != nil {
		http.Error(w, "Failed to check membership", http.StatusInternalServerError)
		return
	}
	if count > 0 {
		http.Error(w, "User is already a member", http.StatusConflict)
		return
	}

	// Check if already invited
	err = sqlite.DB.QueryRow(`
		SELECT COUNT(*) FROM group_invitations
		WHERE user_id = ? AND group_id = ? AND status = 'pending'
	`, req.UserID, groupID).Scan(&count)
	if err != nil {
		http.Error(w, "Failed to check existing invitation", http.StatusInternalServerError)
		return
	}
	if count > 0 {
		http.Error(w, "User is already invited", http.StatusConflict)
		return
	}

	// Insert invitation
	res, err := db.DB.Exec(`
		INSERT INTO group_invitations (user_id, group_id, status)
		VALUES (?, ?, 'pending')
	`, req.UserID, groupID)
	if err != nil {
		http.Error(w, "Failed to insert invitation", http.StatusInternalServerError)
		return
	}

	// Get the ID of the inserted invitation
	invitationID, err := res.LastInsertId()
	if err != nil {
		http.Error(w, "Failed to get invitation ID", http.StatusInternalServerError)
		return
	}

	var groupName string
	var message string
	err = db.DB.QueryRow("SELECT title FROM groups WHERE id = ?", groupID).Scan(&groupName)
	if err == nil {
		message = fmt.Sprintf("You have been invited to join %s", groupName)

		// insert notification using message
		_, err = db.DB.Exec(`
			INSERT INTO notifications (user_id, type, reference_id, message, is_read, created_at)
			VALUES (?, 'group_invite', ?, ?, ?, ?)
		`, req.UserID, invitationID, message, false, time.Now().Format(time.RFC3339))
		if err != nil {
			http.Error(w, "Failed to insert notification", http.StatusInternalServerError)
			return
		}
	}

	// Send notification to user
	notification := models.NotificationEvent{
		ID:        0,
		Type:      "group_invite",
		Message:   message,
		ToUser:    req.UserID,
		IsRead:    false,
		Timestamp: time.Now().Format(time.RFC3339),
	}
	go SendNotification(req.UserID, notification)
	w.WriteHeader(http.StatusCreated)
	w.Write([]byte("Invitation sent"))
}

func RequestToJoinGroupHandler(w http.ResponseWriter, r *http.Request) {
	groupID := mux.Vars(r)["id"]
	userID := r.Header.Get("X-User-ID")

	if groupID == "" || userID == "" {
		http.Error(w, "Missing group ID or user ID", http.StatusBadRequest)
		return
	}

	// Check if already a member
	isMember, err := models.IsGroupMember(groupID, userID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	if isMember {
		http.Error(w, "Already a group member", http.StatusBadRequest)
		return
	}

	// Check if there's already a pending invitation/request
	exists, err := models.IsInvitationPending(groupID, userID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	if exists {
		w.WriteHeader(http.StatusNoContent)
		json.NewEncoder(w).Encode(map[string]string{
			"message": "Request already pending",
		})
		return
	}

	// Create a "request" (tracked the same as invitation)
	res, err := sqlite.DB.Exec(`
		INSERT INTO group_invitations (group_id, user_id, status, created_at)
		VALUES (?, ?, 'requested', datetime('now'))
	`, groupID, userID)
	if err != nil {
		http.Error(w, "Failed to insert invitation", http.StatusInternalServerError)
		return
	}

	// Insert into notifications table and send SSE notification
	invitationID, err := res.LastInsertId()
	if err != nil {
		http.Error(w, "Failed to get invitation ID", http.StatusInternalServerError)
		return
	}

	var groupName string
	err = db.DB.QueryRow("SELECT title FROM groups WHERE id = ?", groupID).Scan(&groupName)
	if err != nil {
		http.Error(w, "Failed to get group name", http.StatusInternalServerError)
		return
	}
	var creatorID int
	err = db.DB.QueryRow("SELECT creator_id FROM groups WHERE id = ?", groupID).Scan(&creatorID)
	if err != nil {
		http.Error(w, "Failed to get creator ID", http.StatusInternalServerError)
		return
	}

	var message string
	userId, err := strconv.Atoi(userID)
	if err != nil {
		http.Error(w, "Failed to convert userID", http.StatusInternalServerError)
		return
	}
	username, err := GetDisplayNameByID(db.DB, userId)
	if err != nil {
		http.Error(w, "Failed to get username", http.StatusInternalServerError)
		return
	}
	message = fmt.Sprintf("%s has requested to join your group %s", username, groupName)
	// insert notification using message
	_, err = db.DB.Exec(`
			INSERT INTO notifications (user_id, type, reference_id, message, is_read, created_at)
			VALUES (?, 'group_join_request', ?, ?, ?, ?)
		`, creatorID, invitationID, message, false, time.Now().Format(time.RFC3339))
	if err != nil {
		http.Error(w, "Failed to insert notification", http.StatusInternalServerError)
		return
	}

	// get the notification id
	var notificationID int
	err = db.DB.QueryRow(`
	    SELECT id FROM notifications 
	    WHERE user_id = ? AND type = 'group_join_request' AND reference_id = ?
	    ORDER BY created_at DESC LIMIT 1
	`, creatorID, invitationID).Scan(&notificationID)
	if err != nil {
		log.Printf("Failed to get notification ID: %v", err)
		notificationID = 0 // fallback
	}

	groupIDInt, err := strconv.Atoi(groupID)
	if err != nil {
		http.Error(w, "Failed to convert groupID", http.StatusInternalServerError)
		return
	}

	// Send notification to group owner
	notification := models.NotificationEvent{
		ID:          notificationID,
		Type:        "group_join_request",
		Message:     message,
		RequesterId: &userId,
		ToUser:      creatorID,
		ReferenceID: &groupIDInt,
		From:        int(invitationID),
		IsRead:      false,
		Timestamp:   time.Now().Format(time.RFC3339),
	}
	go SendNotification(creatorID, notification)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]string{
		"message": "Request to join group sent successfully",
	})
}

// Events
func CreateGroupEventHandler(w http.ResponseWriter, r *http.Request) {
	userIDStr := r.Header.Get("X-User-ID")
	userID, err := strconv.Atoi(userIDStr)
	if err != nil || userID == 0 {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	vars := mux.Vars(r)
	groupID, err := strconv.Atoi(vars["id"])
	if err != nil {
		http.Error(w, "Invalid group ID", http.StatusBadRequest)
		return
	}

	var payload struct {
		Title       string `json:"title"`
		Description string `json:"description"`
		EventTime   string `json:"event_time"`
	}
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		http.Error(w, "Invalid payload", http.StatusBadRequest)
		return
	}

	// Create the event
	err = models.CreateGroupEvent(db.DB, groupID, userID, payload.Title, payload.Description, payload.EventTime)
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	// Begin a short transaction for notifications
	tx, err := db.DB.Begin()
	if err != nil {
		http.Error(w, "Failed to begin transaction", http.StatusInternalServerError)
		return
	}
	defer tx.Rollback() // will rollback unless committed

	rows, err := tx.Query(`
		SELECT user_id FROM group_members WHERE group_id = ? AND user_id != ?
	`, groupID, userID)
	if err != nil {
		http.Error(w, "Failed to get group members", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var groupName string
	err = tx.QueryRow(`SELECT title FROM groups WHERE id = ?`, groupID).Scan(&groupName)
	if err != nil {
		http.Error(w, "Failed to get group name", http.StatusInternalServerError)
		return
	}
	message := fmt.Sprintf("New event %s has been added in group %s", payload.Title, groupName)
	count := 0

	for rows.Next() {
		var memberID int
		if err := rows.Scan(&memberID); err == nil {
			log.Println("👤 Found group member ID:", memberID)
			_, err := tx.Exec(`
				INSERT INTO notifications (user_id, type, message, reference_id, is_read, created_at) 
				VALUES (?, 'group_event_created', ?, ?, ?, ?)`,
				memberID,
				message,
				groupID,
				false,
				time.Now().Format("2006-01-02 15:04:05"),
			)
			if err != nil {
				log.Println("Failed to insert notification for user", memberID, ":", err)
			} else {
				log.Println("Inserted notification for user", memberID)
				count++
			}

			// Launch each notification in its own goroutine (to each member of the group)
			go func(userID int) {
				notification := models.NotificationEvent{
					ID:        0,
					Type:      "group_event_created",
					Message:   message,
					From:      userID,
					ToUser:    memberID,
					Timestamp: time.Now().Format(time.RFC3339),
				}
				SendNotification(userID, notification)
			}(memberID)
		}
	}

	// Commit the transaction if everything succeeded
	if err := tx.Commit(); err != nil {
		http.Error(w, "Failed to commit notification inserts", http.StatusInternalServerError)
		return
	}

	log.Println("Inserted notifications for", count, "members")
	w.WriteHeader(http.StatusCreated)
}

func GetJoinRequestsHandler(w http.ResponseWriter, r *http.Request) {
	groupID := mux.Vars(r)["id"]

	query := `
    SELECT u.id, u.username, u.firstName, u.lastName
    FROM group_invitations gi
    JOIN users u ON gi.user_id = u.id
    WHERE gi.group_id = ? AND gi.status = 'requested'
`

	rows, err := db.DB.Query(query, groupID)
	if err != nil {
		http.Error(w, "Failed to fetch join requests", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	type RequestUser struct {
		ID        int    `json:"id"`
		Username  string `json:"username"`
		FirstName string `json:"firstName"`
		LastName  string `json:"lastName"`
	}

	var requests []RequestUser
	for rows.Next() {
		var user RequestUser
		if err := rows.Scan(&user.ID, &user.Username, &user.FirstName, &user.LastName); err != nil {
			http.Error(w, "Failed to scan request user", http.StatusInternalServerError)
			return
		}
		requests = append(requests, user)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(requests)
}

// NOTE: The AcceptGroupInviteHandler and RejectGroupInviteHandler remain unchanged
// These handle when users are INVITED to groups and can accept/reject their own invitations
// Only the join REQUEST handlers (below) are modified for creator-only access

func AcceptJoinRequestHandler(w http.ResponseWriter, r *http.Request) {
	groupID := mux.Vars(r)["id"]
	currentUserID := r.Header.Get("X-User-ID") // Get current user from header
	
	// Check if current user is the group creator
	isCreator, err := isGroupCreator(groupID, currentUserID)
	if err != nil {
		http.Error(w, "Failed to verify permissions", http.StatusInternalServerError)
		return
	}
	if !isCreator {
		http.Error(w, "Only group creators can accept join requests", http.StatusForbidden)
		return
	}

	var req struct {
		UserID int `json:"userId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	tx, err := db.DB.Begin()
	if err != nil {
		http.Error(w, "Failed to start transaction", http.StatusInternalServerError)
		return
	}
	defer tx.Rollback()

	// Add user to group_members
	_, err = tx.Exec(`
	INSERT INTO group_members (group_id, user_id, role, created_at)
	VALUES (?, ?, ?, ?)
`, groupID, req.UserID, "member", time.Now())
	if err != nil {
		http.Error(w, "Failed to add user to group", http.StatusInternalServerError)
		return
	}

	// Get the invitation ID first
	var invitationID int
	err = tx.QueryRow(`
        SELECT id FROM group_invitations 
        WHERE group_id = ? AND user_id = ? AND status = 'requested'
    `, groupID, req.UserID).Scan(&invitationID)
	if err != nil {
		http.Error(w, "Failed to find join request", http.StatusInternalServerError)
		return
	}

	// Update invitation status to 'accepted'
	_, err = tx.Exec(`
		UPDATE group_invitations
		SET status = 'accepted'
		WHERE group_id = ? AND user_id = ? AND status = 'requested'
	`, groupID, req.UserID)
	if err != nil {
		http.Error(w, "Failed to update request status", http.StatusInternalServerError)
		return
	}

	// Delete the notification using the invitation ID as reference_id
	_, err = tx.Exec(`
        DELETE FROM notifications 
        WHERE reference_id = ? AND type = 'group_join_request'
    `, invitationID)
	if err != nil {
		http.Error(w, "Failed to remove notification", http.StatusInternalServerError)
		return
	}

	if err := tx.Commit(); err != nil {
		http.Error(w, "Failed to commit transaction", http.StatusInternalServerError)
		return
	}

	// Send success notification to the user who requested to join
	var groupName string
	err = db.DB.QueryRow("SELECT title FROM groups WHERE id = ?", groupID).Scan(&groupName)
	if err == nil {
		message := fmt.Sprintf("Your request to join %s has been accepted", groupName)
		
		// Insert notification
		_, err = db.DB.Exec(`
			INSERT INTO notifications (user_id, type, reference_id, message, is_read, created_at)
			VALUES (?, 'group_join_accepted', ?, ?, ?, ?)
		`, req.UserID, groupID, message, false, time.Now().Format(time.RFC3339))
		if err == nil {
			// Send real-time notification
			notification := models.NotificationEvent{
				ID:        0,
				Type:      "group_join_accepted",
				Message:   message,
				ToUser:    req.UserID,
				IsRead:    false,
				Timestamp: time.Now().Format(time.RFC3339),
			}
			go SendNotification(req.UserID, notification)
		}
	}

	// Send real-time notification removal to creator
	creatorIDInt, _ := strconv.Atoi(currentUserID)
	var username string
	err = db.DB.QueryRow("SELECT username FROM users WHERE id = ?", req.UserID).Scan(&username)
	if err != nil {
		http.Error(w, "Failed to get username", http.StatusInternalServerError)
		return
	}
	go SendNotificationRemoval(creatorIDInt, username)

	w.WriteHeader(http.StatusOK)
}

func RejectJoinRequestHandler(w http.ResponseWriter, r *http.Request) {
	groupID := mux.Vars(r)["id"]
	currentUserID := r.Header.Get("X-User-ID") // Get current user from header
	
	// Check if current user is the group creator
	isCreator, err := isGroupCreator(groupID, currentUserID)
	if err != nil {
		http.Error(w, "Failed to verify permissions", http.StatusInternalServerError)
		return
	}
	if !isCreator {
		http.Error(w, "Only group creators can reject join requests", http.StatusForbidden)
		return
	}

	var req struct {
		UserID int `json:"userId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	tx, err := db.DB.Begin()
	if err != nil {
		http.Error(w, "Failed to start transaction", http.StatusInternalServerError)
		return
	}
	defer tx.Rollback()

	// Get the invitation ID first
	var invitationID int
	err = tx.QueryRow(`
        SELECT id FROM group_invitations 
        WHERE group_id = ? AND user_id = ? AND status = 'requested'
    `, groupID, req.UserID).Scan(&invitationID)
	if err != nil {
		http.Error(w, "Failed to find join request", http.StatusInternalServerError)
		return
	}

	// Update invitation status to 'declined'
	_, err = tx.Exec(`
		UPDATE group_invitations
		SET status = 'declined'
		WHERE group_id = ? AND user_id = ? AND status = 'requested'
	`, groupID, req.UserID)
	if err != nil {
		http.Error(w, "Failed to reject join request", http.StatusInternalServerError)
		return
	}

	// Delete the notification using the invitation ID as reference_id
	_, err = tx.Exec(`
        DELETE FROM notifications 
        WHERE reference_id = ? AND type = 'group_join_request'
    `, invitationID)
	if err != nil {
		log.Printf("Failed to remove notification: %v", err)
		// Don't fail the request for this
	}

	if err := tx.Commit(); err != nil {
		http.Error(w, "Failed to commit transaction", http.StatusInternalServerError)
		return
	}

	// Send rejection notification to the user who requested to join
	var groupName string
	err = db.DB.QueryRow("SELECT title FROM groups WHERE id = ?", groupID).Scan(&groupName)
	if err == nil {
		message := fmt.Sprintf("Your request to join %s has been declined", groupName)
		
		// Insert notification
		_, err = db.DB.Exec(`
			INSERT INTO notifications (user_id, type, reference_id, message, is_read, created_at)
			VALUES (?, 'group_join_declined', ?, ?, ?, ?)
		`, req.UserID, groupID, message, false, time.Now().Format(time.RFC3339))
		if err == nil {
			// Send real-time notification
			notification := models.NotificationEvent{
				ID:        0,
				Type:      "group_join_declined",
				Message:   message,
				ToUser:    req.UserID,
				IsRead:    false,
				Timestamp: time.Now().Format(time.RFC3339),
			}
			go SendNotification(req.UserID, notification)
		}
	}

	// Send real-time notification removal to creator
	creatorIDInt, _ := strconv.Atoi(currentUserID)
	var username string
	err = db.DB.QueryRow("SELECT username FROM users WHERE id = ?", req.UserID).Scan(&username)
	if err != nil {
		http.Error(w, "Failed to get username", http.StatusInternalServerError)
		return
	}
	go SendNotificationRemoval(creatorIDInt, username)

	w.WriteHeader(http.StatusOK)
}

func AcceptGroupInviteHandler(w http.ResponseWriter, r *http.Request) {
	userID := r.Header.Get("X-User-ID")
	notificationID := mux.Vars(r)["id"]

	// Get group_invitation info from notification
	var inviteID, groupID string
	err := db.DB.QueryRow(`
		SELECT reference_id FROM notifications WHERE id = ? AND user_id = ?
	`, notificationID, userID).Scan(&inviteID)
	if err != nil {
		http.Error(w, "Invite not found", http.StatusNotFound)
		return
	}

	// Start transaction
	tx, err := db.DB.Begin()
	if err != nil {
		http.Error(w, "Transaction start failed", http.StatusInternalServerError)
		return
	}
	defer tx.Rollback()

	// Get group_id from invitation
	err = tx.QueryRow(`SELECT group_id FROM group_invitations WHERE id = ? AND user_id = ?`, inviteID, userID).Scan(&groupID)
	if err != nil {
		http.Error(w, "Group invite not found", http.StatusNotFound)
		return
	}

	// Insert into group_members
	_, err = tx.Exec(`
		INSERT INTO group_members (group_id, user_id, role, created_at)
		VALUES (?, ?, 'member', CURRENT_TIMESTAMP)
	`, groupID, userID)
	if err != nil {
		http.Error(w, "Failed to add user to group", http.StatusInternalServerError)
		return
	}

	// Delete the invite
	_, err = tx.Exec(`UPDATE group_invitations
		SET status = 'accepted'
		WHERE id = ?`, inviteID)
	if err != nil {
		http.Error(w, "Failed to update invite", http.StatusInternalServerError)
		return
	}

	// Delete the notification
	_, err = tx.Exec(`DELETE FROM notifications WHERE id = ? AND user_id = ?`, notificationID, userID)
	if err != nil {
		http.Error(w, "Failed to remove notification", http.StatusInternalServerError)
		return
	}

	if err = tx.Commit(); err != nil {
		http.Error(w, "Transaction commit failed", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}

func RejectGroupInviteHandler(w http.ResponseWriter, r *http.Request) {
	userID := r.Header.Get("X-User-ID")
	notificationID := mux.Vars(r)["id"]

	// Get group_invitation info from notification
	var inviteID, groupID string
	err := db.DB.QueryRow(`
		SELECT reference_id FROM notifications WHERE id = ? AND user_id = ?
	`, notificationID, userID).Scan(&inviteID)
	if err != nil {
		http.Error(w, "Invite not found", http.StatusNotFound)
		return
	}

	// Start transaction
	tx, err := db.DB.Begin()
	if err != nil {
		http.Error(w, "Transaction start failed", http.StatusInternalServerError)
		return
	}
	defer tx.Rollback()

	// Get group_id from invitation
	err = tx.QueryRow(`SELECT group_id FROM group_invitations WHERE id = ? AND user_id = ?`, inviteID, userID).Scan(&groupID)
	if err != nil {
		http.Error(w, "Group invite not found", http.StatusNotFound)
		return
	}

	// Delete the invite
	_, err = tx.Exec(`UPDATE group_invitations
		SET status = 'declined'
		WHERE id = ?`, inviteID)
	if err != nil {
		http.Error(w, "Failed to update invite", http.StatusInternalServerError)
		return
	}

	// Delete the notification
	_, err = tx.Exec(`DELETE FROM notifications WHERE id = ? AND user_id = ?`, notificationID, userID)
	if err != nil {
		http.Error(w, "Failed to remove notification", http.StatusInternalServerError)
		return
	}

	if err = tx.Commit(); err != nil {
		http.Error(w, "Transaction commit failed", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}

func isGroupCreator(groupID string, userID string) (bool, error) {
	var creatorID int
	err := db.DB.QueryRow("SELECT creator_id FROM groups WHERE id = ?", groupID).Scan(&creatorID)
	if err != nil {
		return false, err
	}
	
	userIDInt, err := strconv.Atoi(userID)
	if err != nil {
		return false, err
	}
	
	return creatorID == userIDInt, nil
}
