package models

type User struct {
	ID           int    `json:"id"`
	Username     string `json:"username"`
	Dob          string `json:"dob"`
	FirstName    string `json:"firstName"`
	LastName     string `json:"lastName"`
	Gender       string `json:"gender"`
	Email        string `json:"email"`
	About        string `json:"about"`
	Pfp          string `json:"profile_picture"`
	PasswordHash string `json:"-"` // "-" to never send it in JSON responses
	CreatedAt    string `json:"created_at"`
	IsPrivate    bool   `json:"is_private"`
}

type ChatUser struct {
	UserID       string `json:"id"`
	Username     string `json:"username"`
	Pfp          string `json:"profile_picture"`
}
type UserFollowers struct {
	ID          int      `json:"id"`
	FollowerID  string   `json:"follower_id"`  // ID of the user who is following
	FollowingID string   `json:"following_id"` // ID of the user being followed
	User        PostUser `json:"user"`
}
