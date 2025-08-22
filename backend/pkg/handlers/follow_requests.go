package handlers

import (
	"database/sql"
	"encoding/json"
	"log"
	"net/http"
	"strconv"
	"time"

	"social-network/pkg/db/sqlite"
	"social-network/pkg/models"

	"github.com/gorilla/mux"
)

func FollowRequestsHandler(w http.ResponseWriter, r *http.Request) {
	// Extract the user to be followed from the URL param
	vars := mux.Vars(r)
	targetIDStr := vars["id"]
	targetID, err := strconv.Atoi(targetIDStr)
	if err != nil {
		http.Error(w, "Invalid target user ID", http.StatusBadRequest)
		return
	}

	userIDx := r.Header.Get("X-User-ID")
	if userIDx == "" {
		http.Error(w, "Missing user ID", http.StatusBadRequest)
		return
	}
	followerID, err := strconv.Atoi(userIDx)
	if err != nil {
		http.Error(w, "Invalid user ID", http.StatusBadRequest)
		return
	}

	// Prevent users from following themselves, avoid such requests
	if followerID == targetID {
		log.Printf("User %d attempted to follow themselves, rejecting request", followerID)
		http.Error(w, "Cannot follow yourself", http.StatusBadRequest)
		return
	}

	// Check if already following
	isFollowing, err := IsFollowing(sqlite.DB, followerID, targetID)
	if err != nil {
		http.Error(w, "Error checking follow status", http.StatusInternalServerError)
		return
	}

	// Check if a follow request already exists
	hasRequested, err := HasRequested(sqlite.DB, followerID, targetID)
	if err != nil {
		http.Error(w, "Error checking follow request status", http.StatusInternalServerError)
		return
	}
	// log.Printf("User %d is following %d: %v, has requested: %v", followerID, targetID, isFollowing, hasRequested)

	// to get the username of follower and privacy status
	// getProfile, err := GetProfileByID(sqlite.DB, followerID)
	getProfile, err := GetProfileByID(sqlite.DB, followerID)
	if err != nil {
		log.Printf("Error getting username for user %d: %v", followerID, err)
		http.Error(w, "Failed to get username", http.StatusInternalServerError)
		return
	}
	username := getProfile.Username
	// Use display name as fallback if username is empty
	if username == "" {
		displayName, err := GetDisplayNameByID(sqlite.DB, followerID)
		if err != nil {
			log.Printf("Error getting display name for user %d: %v", followerID, err)
			username = "Someone" // final fallback
		} else {
			username = displayName
		}
	}
	isPrivate, err := CheckAccPrivacy(targetID)
	if err != nil {
		log.Printf("Error checking privacy for user %d: %v", targetID, err)
		http.Error(w, "Failed to check privacy", http.StatusInternalServerError)
		return
	}

	// to keep track if the request was to unfollow
	var unfollow bool

	if isFollowing || hasRequested {
		// Unfollow
		if err := UnfollowUser(sqlite.DB, followerID, targetID); err != nil {
			log.Printf("Error unfollowing: %v", err)
			http.Error(w, "Failed to unfollow", http.StatusInternalServerError)
			return
		}

		if err := DeleteFollowNotification(followerID, targetID); err != nil {
			log.Printf("Error deleting notification: %v", err)
		}
		log.Printf("User %d unfollowed user %d", followerID, targetID)
		unfollow = true // set unfollow to true
	} else {
		// Follow
		err = FollowUser(sqlite.DB, followerID, targetID)
		log.Printf("User %d followed user %d", followerID, targetID)
	}

	if err != nil {
		log.Printf("Error toggling follow status for user %d and target %d: %v", followerID, targetID, err)
		http.Error(w, "Failed to toggle follow", http.StatusInternalServerError)
		return
	}

	// Return updated profile according to follow request status
	profile, err := GetUserProfile(sqlite.DB, targetID, followerID)
	if err != nil {
		log.Printf("Error getting updated profile for user %d: %v", targetID, err)
		http.Error(w, "Failed to get updated profile", http.StatusInternalServerError)
		return
	}
	json.NewEncoder(w).Encode(profile)

	// Send notification based on the action
	var notificationType string
	var notificationMessage string

	// If the request was to follow instead
	if !unfollow {

		if isPrivate {
			log.Printf("The user %d is private, sending follow request notification", targetID)
			notificationType = "follow_request"
			notificationMessage = "has requested to follow you" // Custom message for follow_request
		} else {
			log.Printf("The user %d is public, sending new follower notification", targetID)
			notificationType = "new_follower"
			notificationMessage = "started following you"
		}

		notification := models.NotificationEvent{
			ID:        0,
			Type:      notificationType,
			Message:   notificationMessage,
			From:      followerID,
			FromUser:  username,
			ToUser:    targetID,
			Timestamp: time.Now().Format(time.RFC3339),
		}
		log.Printf("Attempting to send notification: %+v", notification)

		go SendNotification(targetID, notification)
		log.Printf("Notification dispatched for user %d", targetID)
	}
}

func CheckAccPrivacy(userID int) (bool, error) {
	var isPrivate bool
	query := `SELECT is_private FROM users WHERE id = ?`
	err := sqlite.DB.QueryRow(query, userID).Scan(&isPrivate)
	if err != nil {
		log.Printf("Error checking account privacy for user %d: %v", userID, err)
		return false, err
	}
	return isPrivate, nil
}

func GetUserProfile(db *sql.DB, userID int, viewerID int) (*models.FollowRequest, error) {
	profile, err := GetProfileByID(db, userID)
	if err != nil {
		return nil, err
	}

	// Get follower count
	followers, err := getFollowersList(userID)
	if err != nil {
		log.Printf("Error getting followers: %v", err)
		followers = []map[string]interface{}{}
	}
	followersCount := len(followers)

	// Check if the viewer is following the profile
	isFollowing, err := IsFollowing(db, viewerID, userID)
	if err != nil {
		return nil, err
	}

	hasRequested, err := HasRequested(db, viewerID, userID)
	if err != nil {
		return nil, err
	}

	response := &models.FollowRequest{
		FollowerID:         viewerID,
		TargetID:           profile.ID,
		IsFollowing:        isFollowing,
		HasRequestedFollow: hasRequested,
		FollowersCount:     followersCount,
	}

	return response, nil
}

func IsFollowing(db *sql.DB, followerID int, targetID int) (bool, error) {
	var exists bool
	query := `SELECT EXISTS(
  SELECT 1 FROM followers
  WHERE follower_id = ? AND following_id = ? AND status = 'accepted'
);`
	err := db.QueryRow(query, followerID, targetID).Scan(&exists)
	if err != nil {
		return false, err
	}
	return exists, nil
}

func HasRequested(db *sql.DB, followerID int, targetID int) (bool, error) {
	var exists bool
	query := `SELECT EXISTS(
  SELECT 1 FROM followers
  WHERE follower_id = ? AND following_id = ? AND status = 'requested'
);`
	err := db.QueryRow(query, followerID, targetID).Scan(&exists)
	if err != nil {
		return false, err
	}
	return exists, nil
}

func FollowUser(db *sql.DB, followerID int, targetID int) error {
	// first check if the user is private
	query1 := `SELECT is_private FROM users WHERE id = ?`
	var isPrivate bool
	err1 := db.QueryRow(query1, targetID).Scan(&isPrivate)
	if err1 != nil {
		log.Printf("Error checking if user %d is private: %v", targetID, err1)
		return err1
	}

	var status string
	if isPrivate {
		status = "requested" // If private, set status to requested
	} else {
		status = "accepted" // If public, set status to accepted
	}
	// then insert the follow request to either accepted or requested status
	query2 := `INSERT INTO followers (follower_id, following_id, status) VALUES (?, ?, ?)`
	_, err2 := db.Exec(query2, followerID, targetID, status)
	if err2 != nil {
		log.Printf("Error inserting follow request: %v", err2)
		return err2
	}
	return nil
}

func UnfollowUser(db *sql.DB, followerID int, targetID int) error {
	query := `DELETE FROM followers WHERE follower_id = ? AND following_id = ?`
	_, err := db.Exec(query, followerID, targetID)
	if err != nil {
		return err
	}
	return nil
}

func GetProfileByID(db *sql.DB, userID int) (*models.ProfileResponse, error) {
	query := `SELECT id, firstName, lastName, profile_picture, username, about, is_private, created_at FROM users WHERE id = ?`
	row := db.QueryRow(query, userID)

	var profile models.ProfileResponse
	err := row.Scan(&profile.ID, &profile.FirstName, &profile.LastName, &profile.Pfp,
		&profile.Username, &profile.About, &profile.IsPrivate, &profile.CreatedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil // No profile found
		}
		return nil, err
	}

	return &profile, nil
}

func AcceptFollowRequestHandler(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	notificationIdStr := vars["notificationId"]

	notificationId, err := strconv.Atoi(notificationIdStr)
	if err != nil {
		http.Error(w, "Invalid notification ID", http.StatusBadRequest)
		return
	}

	// Fetch user_id (acceptor) and reference_id (follower) from notifications table
	var userID, referenceID int
	var username string // to send in notification

	query := `SELECT user_id, reference_id FROM notifications WHERE id = ?`
	err = sqlite.DB.QueryRow(query, notificationId).Scan(&userID, &referenceID)
	if err != nil {
		http.Error(w, "Notification not found", http.StatusNotFound)
		return
	}

	// fetch usernames for notifications
	username, err = GetUsernameByID(sqlite.DB, userID)
	if err != nil {
		username = "Someone" // fallback name
	}
	followerUsername, err := GetDisplayNameByID(sqlite.DB, referenceID)
	if err != nil {
		followerUsername = "Someone"
	}

	// Delete the notification
	_, err = sqlite.DB.Exec(`DELETE FROM notifications WHERE id = ?`, notificationId)
	if err != nil {
		http.Error(w, "Failed to delete notification", http.StatusInternalServerError)
		return
	}

	// Update followers table to accepted
	err = AcceptFollowRequest(sqlite.DB, referenceID, userID)
	if err != nil {
		http.Error(w, "Failed to accept follow request", http.StatusInternalServerError)
		return
	}

	// Return updated profile or confirmation
	profile, err := GetUserProfile(sqlite.DB, userID, referenceID)
	if err != nil {
		log.Printf("Error getting updated profile for user %d: %v", userID, err)
		http.Error(w, "Failed to get updated profile", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(profile)

	// Send notification to follower (referenceID)
	go func() {
		notif := models.NotificationEvent{
			Type:      "accepted_follow_request",
			Message:   "has accepted your follow request",
			From:      userID,
			FromUser:  username,
			ToUser:    referenceID,
			Timestamp: time.Now().Format(time.RFC3339),
		}
		SendNotification(referenceID, notif)
		log.Printf("Accepted follow notification sent to user %d", referenceID)
	}()

	// Send notification to acceptor (userID)
	go func() {
		notif := models.NotificationEvent{
			Type:      "new_follower",
			Message:   "has started following you",
			From:      referenceID,
			FromUser:  followerUsername,
			ToUser:    userID,
			Timestamp: time.Now().Format(time.RFC3339),
		}
		SendNotification(userID, notif)
		log.Printf("New follower notification sent to user %d", userID)
	}()
}

func RejectFollowRequestHandler(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	notificationIdStr := vars["notificationId"]

	notificationId, err := strconv.Atoi(notificationIdStr)
	if err != nil {
		http.Error(w, "Invalid notification ID", http.StatusBadRequest)
		return
	}
	// Reject the follow request
	err = RejectFollowRequest(sqlite.DB, notificationId)
	if err != nil {
		http.Error(w, "Failed to reject follow request", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func AcceptFollowRequest(db *sql.DB, followerID int, targetID int) error {
	query := `UPDATE followers SET status = 'accepted' WHERE follower_id = ? AND following_id = ? AND status = 'requested'`
	_, err := db.Exec(query, followerID, targetID)
	return err
}

func RejectFollowRequest(db *sql.DB, notificationId int) error {
	// Get user_id and reference_id from notifications table
	var userID, referenceID int
	query := `SELECT user_id, reference_id FROM notifications WHERE id = ?`
	err := db.QueryRow(query, notificationId).Scan(&userID, &referenceID)
	if err != nil {
		return err
	}

	// Delete the notification
	_, err = db.Exec(`DELETE FROM notifications WHERE id = ?`, notificationId)
	if err != nil {
		return err
	}

	// Delete the follow request row where follower_id = referenceID and following_id = userID and status = 'requested'
	delQuery := `DELETE FROM followers WHERE follower_id = ? AND following_id = ? AND status = 'requested'`
	_, err = db.Exec(delQuery, referenceID, userID)
	if err != nil {
		return err
	}

	return nil
}
