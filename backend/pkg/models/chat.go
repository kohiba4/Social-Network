package models

type Chat struct {
	Sender   string `json:"sender"`   // ID of the sender
	Receiver string `json:"receiver"` // ID of the recipient
	Content  string `json:"content"`  // Message content
	MsgDate  string `json:"msgdate"`
}

type ChatToGet struct {
	Sender          string `json:"sender"`          // ID of the sender
	SenderUserName  string `json:"senderUserName"`  // Username of the sender
	SenderFirstName string `json:"senderFirstName"` // First name of the sender
	SenderLastName  string `json:"senderLastName"`  // Last name of the sender
	SenderPfp       string `json:"senderPfp"`       // Profile picture URL of the sender
	Receiver        string `json:"receiver"`        // ID of the recipient
	Content         string `json:"content"`         // Message content
	MsgDate         string `json:"msgdate"`
	IsRead          bool   `json:"isRead"`
	MsgType         string `json:"msgtype"`
}
