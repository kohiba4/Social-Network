package handlers

import (
	"database/sql"
	"encoding/json"
	"log"
	"net/http"
	"strconv"
	"time"

	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/models"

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

	// Get the follower's user ID from context middleware
	userIDVal := r.Context().Value(UserIDKey)
	if userIDVal == nil {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	followerID := userIDVal.(int)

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

	// to get the username of follower and privacy status
		getProfile, err := GetProfileByID(sqlite.DB, followerID)
		if err != nil {
			log.Printf("Error getting username for user %d: %v", followerID, err)
			http.Error(w, "Failed to get username", http.StatusInternalServerError)
			return
		}
		username := getProfile.Username
		isPrivate := getProfile.IsPrivate

	if isFollowing || hasRequested {
 // Unfollow and remove notification
    if err := UnfollowUser(sqlite.DB, followerID, targetID); err != nil {
        log.Printf("Error unfollowing: %v", err)
        http.Error(w, "Failed to unfollow", http.StatusInternalServerError)
        return
    }
    if err := DeleteFollowNotification(followerID, targetID); err != nil {
        log.Printf("Error deleting notification: %v", err)
    }
    log.Printf("User %d unfollowed user %d", followerID, targetID)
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

		

	if err == nil {
		// Send notification based on the action
		var notificationType string

		if isFollowing || hasRequested {
			// Delete the previous follow notification instead of creating an unfollow notification
			if err := DeleteFollowNotification(followerID, targetID); err != nil {
				log.Printf("Error deleting follow notification: %v", err)
			}
		} else {
			if isPrivate {
				notificationType = "follow_request"
			} else {
				notificationType = "new_follower"
			}

			notification := models.NotificationEvent{
				Type:      notificationType,
				Message:   "started following you",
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
		FollowerID: viewerID,
		TargetID:   profile.ID,
		IsFollowing: isFollowing,
		HasRequestedFollow: hasRequested,
		FollowersCount: followersCount,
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
	query1:= `SELECT is_private FROM users WHERE id = ?`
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
