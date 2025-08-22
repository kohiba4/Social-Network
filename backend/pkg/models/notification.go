package models

type NotificationEvent struct {
    ID        int  `json:"id"`
    ToUser    int    `json:"toUser"`
    Type      string `json:"type"`
    From      int    `json:"-"`           // For database storage (user ID)
    FromUser  string `json:"fromUser"`        // For frontend display (username) in follow notifications
    Message   string `json:"message"`
    IsRead    bool   `json:"isRead"`
    Timestamp string `json:"timestamp"`
    ReferenceID *int    `json:"referenceId,omitempty"` // For group join requests, the group invitation id
    RequesterId *int    `json:"requesterId,omitempty"` // For group join requests, the user ID of the requester
}