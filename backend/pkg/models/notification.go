package models

type NotificationEvent struct {
    ID        int  `json:"id"`
    ToUser    int    `json:"toUser"`
    Type      string `json:"type"`
    Message   string `json:"message"`
    From  string `json:"from"`
    Timestamp string `json:"timestamp"`
}