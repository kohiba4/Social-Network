package handlers

import (
	"encoding/json"
	"log"
	"net/http"
	"strconv"
	"time"

	db "social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/models"
	"social-network/backend/pkg/services"

	"github.com/gorilla/mux"
)

type CreateGroupRequest struct {
	Title       string `json:"title"`
	Description string `json:"description"`
	CreatorID   int    `json:"creator_id"`
	Category    string `json:"category"`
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

	if err := services.CreateGroupPost(db.DB, *postReq); err != nil {
		writeJSONError(w, http.StatusInternalServerError, "Failed to create group post: "+err.Error())
		log.Printf("Group post creation error: %v", err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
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
		SELECT users.id, users.username, group_members.role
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
		ID       int    `json:"id"`
		Username string `json:"username"`
		Role     string `json:"role"`
	}

	var members []Member
	for rows.Next() {
		var m Member
		if err := rows.Scan(&m.ID, &m.Username, &m.Role); err != nil {
			http.Error(w, "Failed to scan member", http.StatusInternalServerError)
			return
		}
		members = append(members, m)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(members)
}
