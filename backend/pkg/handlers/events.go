package handlers

import (
	"database/sql"
	"encoding/json"
	"log"
	"net/http"
	"strconv"

	db "social-network/backend/pkg/db/sqlite"

	"github.com/gorilla/mux"
)

func GetGroupEventsWithResponsesHandler(w http.ResponseWriter, r *http.Request) {
	groupIDStr := mux.Vars(r)["id"]
	userIDStr := r.Header.Get("X-User-ID")

	if userIDStr == "" {
		http.Error(w, "Missing X-User-ID header", http.StatusBadRequest)
		return
	}
	
	groupID, err := strconv.Atoi(groupIDStr)
	userID, err2 := strconv.Atoi(userIDStr)
	if err != nil || err2 != nil {
		http.Error(w, "Invalid group ID or user ID", http.StatusBadRequest)
		return
	}

	// Get all events for the group
	rows, err := db.DB.Query(`
		SELECT e.id, e.title, e.description, e.event_time, e.creator_id, e.created_at,
		       r.response
		FROM group_events e
		LEFT JOIN group_events_responses r
		ON e.id = r.event_id AND r.user_id = ?
		WHERE e.group_id = ?
		ORDER BY e.event_time ASC
	`, userID, groupID)
	if err != nil {
		http.Error(w, "Failed to fetch events", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var events []map[string]interface{}
	for rows.Next() {
		var id int
		var title, description string
		var eventTime, createdAt string
		var creatorID int
		var response sql.NullString

		err := rows.Scan(&id, &title, &description, &eventTime, &creatorID, &createdAt, &response)
		if err != nil {
			continue
		}

		event := map[string]interface{}{
			"id":          id,
			"title":       title,
			"description": description,
			"event_time":  eventTime,
			"created_at":  createdAt,
			"creator_id":  creatorID,
		}
		if response.Valid {
			event["user_response"] = response.String
		} else {
			event["user_response"] = nil
		}
		events = append(events, event)
	}

	json.NewEncoder(w).Encode(events)
}

func SubmitEventResponseHandler(w http.ResponseWriter, r *http.Request) {
	eventIDStr := mux.Vars(r)["id"]

	eventID, err := strconv.Atoi(eventIDStr)
	if err != nil {
		http.Error(w, "Invalid event ID", http.StatusBadRequest)
		return
	}

	var req struct {
		UserID   int    `json:"user_id"`
		Response string `json:"response"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	// Validate response option
	if req.Response != "going" && req.Response != "not going" && req.Response != "maybe" {
		http.Error(w, "Invalid response option", http.StatusBadRequest)
		return
	}

	// Upsert (insert or replace)
	_, err = db.DB.Exec(`
		INSERT INTO group_events_responses (user_id, event_id, response, created_at)
		VALUES (?, ?, ?, CURRENT_TIMESTAMP)
		ON CONFLICT(event_id, user_id) DO UPDATE SET response = excluded.response
	`, req.UserID, eventID, req.Response)

	if err != nil {
		http.Error(w, "Failed to submit response", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
}

func GetGroupEventsHandler(w http.ResponseWriter, r *http.Request) {
	userID := r.Header.Get("X-User-ID")
	if userID == "" {
		http.Error(w, "Missing user ID", http.StatusBadRequest)
		return
	}

	vars := mux.Vars(r)
	groupID := vars["id"]

	rows, err := db.DB.Query(`
		SELECT
			e.id, e.title, e.description, e.event_time, e.creator_id, e.created_at,
			COALESCE(SUM(CASE WHEN r.response = 'going' THEN 1 ELSE 0 END), 0) as going_count,
			COALESCE(SUM(CASE WHEN r.response = 'not going' THEN 1 ELSE 0 END), 0) as not_going_count,
			COALESCE(SUM(CASE WHEN r.response = 'maybe' THEN 1 ELSE 0 END), 0) as maybe_count,
			(
				SELECT response
				FROM group_events_responses
				WHERE user_id = ? AND event_id = e.id
				LIMIT 1
			) as user_response
		FROM group_events e
		LEFT JOIN group_events_responses r ON e.id = r.event_id
		WHERE e.group_id = ?
		GROUP BY e.id
		ORDER BY e.created_at DESC
	`, userID, groupID)

	if err != nil {
		http.Error(w, "Failed to fetch events", http.StatusInternalServerError)
		log.Printf("Error fetching group events: %v", err)
		return
	}
	defer rows.Close()

	type Event struct {
		ID            int       `json:"id"`
		Title         string    `json:"title"`
		Description   string    `json:"description"`
		EventTime     string    `json:"event_time"`
		CreatorID     int       `json:"creator_id"`
		CreatedAt     string    `json:"created_at"`
		GoingCount    int       `json:"going_count"`
		NotGoingCount int       `json:"not_going_count"`
		MaybeCount    int       `json:"maybe_count"`
		UserResponse  string    `json:"user_response"`
	}

	var events []Event

	for rows.Next() {
		var e Event
		if err := rows.Scan(
			&e.ID, &e.Title, &e.Description, &e.EventTime, &e.CreatorID, &e.CreatedAt,
			&e.GoingCount, &e.NotGoingCount, &e.MaybeCount, &e.UserResponse,
		); err != nil {
			log.Printf("Error scanning group event row: %v", err)
			continue
		}
		events = append(events, e)
	}

	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(events); err != nil {
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
	}
}
