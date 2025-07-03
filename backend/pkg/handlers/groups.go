package handlers

import (
	"encoding/json"
	"log"
	"net/http"

	db "social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/models"
)

type CreateGroupRequest struct {
	Title       string `json:"title"`
	Description string `json:"description"`
	CreatorID   int    `json:"creator_id"`
	Category    string `json:"category"`
}

// GetAllGroupsHandler handles GET requests for all groups
func GetAllGroupsHandler(w http.ResponseWriter, r *http.Request) {
	// Fetch all groups from the database
	groups, err := models.GetAllGroups(db.DB)
	if err != nil {
		http.Error(w, "Failed to retrieve groups", http.StatusInternalServerError)
		log.Printf("Error fetching groups: %v", err)
		return
	}

	// Set the response header and send the JSON response
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(groups); err != nil {
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
		log.Printf("Error encoding response: %v", err)
	}
}

func CreateGroupHandler(w http.ResponseWriter, r *http.Request) {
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
