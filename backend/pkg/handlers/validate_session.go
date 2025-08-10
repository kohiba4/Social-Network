package handlers

import (
	"encoding/json"
	"log"
	"net/http"
)

type ValidateSessionRequest struct {
	SessionToken string `json:"sessionToken,omitempty"`
}

type ValidateSessionResponse struct {
	Valid  bool `json:"valid"`
	UserID int  `json:"userId,omitempty"`
}

func ValidateSessionHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	// Only allow POST requests
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var sessionToken string

	// First try to get session token from cookie
	cookie, err := r.Cookie("session_id")
	if err == nil && cookie.Value != "" {
		sessionToken = cookie.Value
	} else {
		// Fallback to request body
		var req ValidateSessionRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err == nil {
			sessionToken = req.SessionToken
		}
	}

	if sessionToken == "" {
		log.Printf("No session token found in cookie or request body")
		response := ValidateSessionResponse{
			Valid: false,
		}
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(response)
		return
	}

	// Validate the session using existing function
	userID, err := ValidateSession(sessionToken)
	if err != nil {
		log.Printf("Session validation failed for token %s: %v", sessionToken, err)
		// Return success with valid: false instead of error to let frontend handle
		response := ValidateSessionResponse{
			Valid: false,
		}
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(response)
		return
	}

	// Session is valid
	response := ValidateSessionResponse{
		Valid:  true,
		UserID: userID,
	}

	log.Printf("Session validated successfully for user %d", userID)
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(response)
}
