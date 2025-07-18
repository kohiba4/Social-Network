package models

type NotificationEvent struct {
    Type      string `json:"type"`
    Message   string `json:"message"`
    FromUser  string `json:"fromUser"`
    ToUser    int    `json:"toUser"`
    Timestamp string `json:"timestamp"`
}