package models

// Profiles represents a user profile in a simplified format (usage in lists)
type Profiles struct {
    ID        int    `json:"id"`
    Username  string `json:"username"`
	Name    string `json:"name"`
	About        string `json:"about"`
	Pfp          string `json:"pfp"`
	IsPrivate    bool   `json:"is_private"`
}

// ProfileResponse represents profile data for API responses
type ProfileResponse struct {
	ID          int    `json:"id"`
	Email       string `json:"email,omitempty"` // Only show to profile owner
	FirstName   string `json:"firstName"`
	LastName    string `json:"lastName"`
	DateOfBirth string `json:"dateOfBirth,omitempty"` // Only show to profile owner
	Pfp         string `json:"pfp"`
	Cover	   string `json:"cover"` // Optional cover image
	Username    string `json:"username"`
	About       string `json:"about"`
	IsPrivate   bool   `json:"isPrivate"`
	IsFollowing bool   `json:"isFollowing,omitempty"` // For other users viewing
	HasRequestedFollow bool `json:"hasRequestedFollow,omitempty"` // optional
	CanView     bool   `json:"canView"`
	CreatedAt   string `json:"createdAt"`
	Followers   int    `json:"followers"`
	Following   int    `json:"following"`
	Posts       []Post `json:"posts"`
	PostsCount  int    `json:"postsCount"`
}

// FollowRequest represents a follow request
type FollowRequest struct {
	FollowerID int    `json:"followerId"`
	TargetID   int    `json:"targetId"`
	IsFollowing bool  `json:"isFollowing,omitempty"`
	HasRequestedFollow bool `json:"hasRequestedFollow,omitempty"` // optional
	FollowersCount       int    `json:"followers"`
}

// type AcceptFollowRequest struct {
// 	FollowerID int    `json:"followerId"`
// 	TargetID   int    `json:"targetId"`
// 	IsFollowing bool  `json:"isFollowing,omitempty"`
// 	FollowersCount       int    `json:"followers"`
// }

// type RejectFollowRequest struct {
// 	FollowerID int    `json:"followerId"`
// 	TargetID   int    `json:"targetId"`
// 	IsFollowing bool  `json:"isFollowing,omitempty"`
// 	FollowersCount       int    `json:"followers"`
// }