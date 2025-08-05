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
}