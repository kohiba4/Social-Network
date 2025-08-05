package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/services"

	"github.com/gorilla/mux"
)

func FetchFollowers(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	vars := mux.Vars(r)
	userID := vars["userId"]
	if userID == "" {
		http.Error(w, "User ID is required", http.StatusBadRequest)
		return
	}

	followers, err := services.GetFollowers(sqlite.DB, userID)
	if err != nil {
		http.Error(w, "Failed to fetch followers", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(followers); err != nil {
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
		return
	}
}

func OnlineUsersHandler(w http.ResponseWriter, r *http.Request) {

	onlineUsers := GetOnlineUsers()
	fmt.Println("Online users:", onlineUsers)
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(onlineUsers); err != nil {
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
		return
	}
}
