package main

import (
	"log"
	"net/http"

	"social-network/backend/pkg/db/sqlite"
	"social-network/backend/pkg/handlers"

	"github.com/gorilla/mux"
)

const serverPort = ":8080"

func main() {
	if err := sqlite.InitDB(); err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	log.Println("Database initialized successfully!")

	router := mux.NewRouter()
	router.Use(enableCORS)
	router.HandleFunc("/api/login", handlers.LoginHandler)
	router.HandleFunc("/api/register", handlers.RegisterHandler)
	router.HandleFunc("/api/posts", handlers.CreatePostHandler)
	router.HandleFunc("/api/posts/{userId}/postFetch", handlers.FetchUserPostsHandler).Methods("GET")
	router.HandleFunc("/api/postLikes", handlers.FetchLikesHandler).Methods("GET")
	router.HandleFunc("/api/posts/{postId}/{userId}/like", handlers.LikePostHandler).Methods("POST")
	router.HandleFunc("/api/comments", handlers.CreateCommentHandler).Methods("POST")
	router.HandleFunc("/api/posts/{postId}/comments", handlers.FetchCommentsHandler)
	router.HandleFunc("/api/user/{userId}/followers", handlers.FetchFollowers)

	router.PathPrefix("/images/").Handler(http.StripPrefix("/images/", http.FileServer(http.Dir("./pkg/db/images/"))))
	
	// Groups
	router.HandleFunc("/api/groups", handlers.CreateGroupHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/groups", handlers.GetAllGroupsHandler).Methods("GET", "OPTIONS")
	router.HandleFunc("/api/groups/{id}", handlers.GetGroupByIDHandler).Methods("GET")
	router.HandleFunc("/api/groups/{groupId}/posts", handlers.CreateGroupPostHandler)
	router.HandleFunc("/api/posts/{postId}/{groupId}/{userId}/like", handlers.LikeGroupPostHandler).Methods("POST")
	router.HandleFunc("/api/groups/{id}/postsFetch", handlers.GetGroupPostsHandler).Methods("GET")
	router.HandleFunc("/api/groups/{id}/members", handlers.GetGroupMembersHandler).Methods("GET")
	router.HandleFunc("/api/groups/{id}/search-users", handlers.SearchUsersForGroupHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/groups/{id}/invite", handlers.InviteUserToGroupHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/groups/{id}/search", handlers.GroupUserSearchHandler).Methods("GET", "OPTIONS")
	router.HandleFunc("/api/groups/{id}/request", handlers.RequestToJoinGroupHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/groups/{id:[0-9]+}/events", handlers.CreateGroupEventHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/groups/{id}/events-with-responses", handlers.GetGroupEventsWithResponsesHandler).Methods("GET", "OPTIONS")
	router.HandleFunc("/api/events/{id}/respond", handlers.SubmitEventResponseHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/groups/{id}/events", handlers.GetGroupEventsHandler).Methods("GET", "OPTIONS")
	router.HandleFunc("/api/groups/{id}/requests", handlers.GetJoinRequestsHandler).Methods("GET")
	router.HandleFunc("/api/groups/{id}/requests/accept", handlers.AcceptJoinRequestHandler).Methods("POST", "OPTIONS")
	router.HandleFunc("/api/groups/{id}/requests/reject", handlers.RejectJoinRequestHandler).Methods("POST", "OPTIONS")




	router.HandleFunc("/api/usersList", handlers.UsersListHandler)
	router.HandleFunc("/api/chatMessages", handlers.ChatBoxHandler)
	router.HandleFunc("/ws", handlers.HandleConnections)

	go handlers.HandleMessages()

	log.Printf("Server starting on port %s", serverPort)
	log.Fatal(http.ListenAndServe(serverPort, router))
}

func enableCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-User-ID")

		if r.Method == http.MethodOptions || r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}
		next.ServeHTTP(w, r)
	})
}
