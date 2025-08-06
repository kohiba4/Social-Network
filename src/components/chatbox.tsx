"use client";

import { useWebSocket } from "@/lib/websocketContext";
import { useSession } from "next-auth/react";
import type { SelectedUser } from "./usersList";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFaceSmile, faCheckDouble } from "@fortawesome/free-solid-svg-icons";
import EmojiPicker from "emoji-picker-react";
import type { EmojiClickData } from "emoji-picker-react";
import { UserLogo } from "@/components/user-logo";
import TypingIndicator from "@/components/ui/TypingIndicator";
import React, { useEffect, useRef, useState } from "react";

interface ChatBoxProps {
  selectedUser?: SelectedUser;
  selectedGroup?: number;
}

export default function ChatBox({ selectedUser, selectedGroup }: ChatBoxProps) {
  const [chatInput, setChatInput] = useState("");
  const [error, setError] = useState("");
  const { socket, messages, setMessages, onlineUsers, setOnlineUsers, typingUsers } =
    useWebSocket()!;
  const { data: session } = useSession();
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  useEffect(() => {
    async function fetchChatMessages() {
      if (!session?.user?.id) return;

      console.log(session?.user?.id);

      try {
        const res = selectedUser
          ? // for private chat
            await fetch("http://localhost:8080/api/chatMessages", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                senderID: parseInt(session.user.id),
                receiverID: parseInt(selectedUser.id),
              }),
            })
          : // for group chat
            await fetch("http://localhost:8080/api/groupChatMessages", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ groupID: selectedGroup }),
            });

        if (res.ok) {
          const data = await res.json();
          setMessages(Array.isArray(data) ? data : []);
          console.log("Fetched messages:", data);
          // Only send isRead message for private chats, not group chats
          if (selectedUser && socket && socket.readyState === WebSocket.OPEN) {
            const payload = {
              sender: String(selectedUser.id),
              receiver: String(session.user.id),
              content: "read",
              msgdate: new Date().toISOString(),
              msgtype: "isRead",
            };
            socket.send(JSON.stringify(payload));
          }
        } else {
          await res.json();
          setError("Fetching chat messages failed");
        }
      } catch (error) {
        console.error("Error:", error);
        setError("Failed to connect to the server. Please try again.");
      }
    }

    fetchChatMessages();
  }, [session, selectedUser, selectedGroup, setMessages, socket]);

  useEffect(() => {
    (messages ?? []).forEach((msg) => {
      if (
        msg.sender === String(selectedUser?.id) &&
        msg.receiver === String(session?.user?.id) &&
        !msg.isRead
      ) {
        setMessages((prev) => {
          return prev.map((msg) =>
            msg.sender === String(selectedUser?.id) &&
            msg.receiver === String(session?.user?.id)
              ? { ...msg, isRead: true }
              : msg,
          );
        });
        
        // Send isRead message for private chats only
        if (socket && socket.readyState === WebSocket.OPEN && selectedUser && session?.user?.id) {
          const payload = {
            sender: String(selectedUser.id),
            receiver: String(session.user.id),
            content: "read",
            msgdate: new Date().toISOString(),
            msgtype: "isRead",
          };
          socket.send(JSON.stringify(payload));
        }
      }
    });
  }, [messages, selectedUser, session?.user?.id, setMessages, socket]);

  // Filter and map messages for this chat
  console.log("messages", messages);
  const chatMessages = (messages ?? [])
    .filter(
      (msg) =>
        (msg.sender === String(selectedUser?.id) &&
          msg.receiver === String(session?.user?.id)) ||
        (msg.sender === String(session?.user?.id) &&
          msg.receiver === String(selectedUser?.id)) ||
        msg.receiver === String(selectedGroup),
    )
    .map((msg, idx) => (
      <div
        key={msg.msgdate + idx}
        className={`mb-2 flex ${msg.sender === String(session?.user?.id) ? "justify-end" : "justify-start"}`}
      >
        {msg.msgtype == "group_text" && (
          <div>
            <span className="flex justify_start text-xs">
              <div className="w-10 h-10">
                <UserLogo pfp={msg.senderPfp} username={msg.senderUserName} />
              </div>
              {msg.senderUserName}
            </span>
            <br />
          </div>
        )}
        <span
          className={`inline-block px-2 py-1 rounded max-w-2/3 break-words ${msg.sender === String(session?.user?.id) ? "bg-blue-500 text-white" : "bg-gray-200"} mb-1`}
        >
          {msg.content.split("\n").map((line, i) => (
            <React.Fragment key={i}>
              {line}
              {i < msg.content.split("\n").length - 1 && <br />}
            </React.Fragment>
          ))}
          <br />
          <span
            className={`flex justify-end text-xs ${msg.sender === String(session?.user?.id) ? "text-gray-200" : "text-gray-500"} ml-2`}
          >
            {new Date(msg.msgdate).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })}
            {/* Read ticks for sent messages */}
            {msg.sender === String(session?.user?.id) && (
              <span
                className={`ml-1 ${msg.isRead ? "text-blue-400" : "text-gray-400"}`}
              >
                <FontAwesomeIcon icon={faCheckDouble} />
              </span>
            )}
          </span>
        </span>
      </div>
    ));

  function sendMessage(msgType: string) {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      console.log("WebSocket not connected.");
      return;
    }
    if (!session?.user?.id || (!selectedUser?.id && !selectedGroup)) {
      console.log("Missing sender or receiver ID.");
      return;
    }
    let payload;
    if (selectedGroup && msgType === "text") {
      payload = {
        sender: String(session.user.id),
        receiver: String(selectedGroup),
        content: chatInput,
        msgdate: new Date().toISOString(),
        msgtype: 'group_text'
      };
    } else if (selectedUser && msgType === "isRead") {
      payload = {
        sender: String(selectedUser.id),
        receiver: String(session.user.id),
        content: "read",
        msgdate: new Date().toISOString(),
        msgtype: 'isRead'
      };
    } else if (selectedUser && msgType === "typing") {
      payload = {
        sender: String(session.user.id),
        receiver: String(selectedUser.id),
        content: "typing",
        msgdate: new Date().toISOString(),
        msgtype: 'typing'
      };
    } else if (selectedUser) {
      payload = {
        sender: String(session.user.id),
        receiver: String(selectedUser.id),
        content: chatInput,
        msgdate: new Date().toISOString(),
        msgtype: 'text'
      };
    } else {
      // No valid payload for other cases
      return;
    }
    socket.send(JSON.stringify(payload));
    if (msgType !== "typing" && msgType !== "isRead") {
      setChatInput("");
    }
  }

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    setChatInput((prevText) => prevText + emojiData.emoji);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-white shadow-sm">
        <div className="flex items-center gap-3">
          {/* profile picture if available */}
          {selectedUser && (
            <div className="w-15 h-15">
              <UserLogo
                pfp={selectedUser.pfp}
                username={selectedUser.username}
              />
            </div>
          )}
          <div>
            <div className="font-semibold">{selectedUser?.username}</div>
            {/* online or offline indicator */}
            {selectedUser && (
              <div
                className={`text-sm ${onlineUsers.includes(String(selectedUser?.id)) ? "text-green-500" : "text-gray-500"} `}
              >
                {onlineUsers.includes(String(selectedUser?.id))
                  ? "Online"
                  : "Offline"}
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-4 text-gray-600">
          <button>
            <i className="fas fa-phone"></i>
          </button>
          <button>
            <i className="fas fa-video"></i>
          </button>
          <button>
            <i className="fas fa-ellipsis-v"></i>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {chatMessages.length === 0 ? (
          <div className="text-center text-gray-400">
            No messages yet. Start the conversation!
          </div>
        ) : (
          chatMessages
        )}
        {/* Typing indicator for selected user */}
        {selectedUser && typingUsers && typingUsers.includes(String(selectedUser.id)) && (
          <div className="flex items-center gap-2 mt-2">
            <TypingIndicator />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="flex items-center gap-2 p-4 border-t bg-white">
        <div className="relative">
          <button onClick={() => setShowEmojiPicker((v) => !v)}>
            <FontAwesomeIcon
              icon={faFaceSmile}
              className="text-xl text-gray-500"
            />
          </button>
          {showEmojiPicker && (
            <div className="absolute bottom-full mb-2 z-50">
              <EmojiPicker onEmojiClick={handleEmojiClick} />
            </div>
          )}
        </div>
        <textarea
          className="flex-1 border p-2 rounded-full text-sm resize-none overflow-auto"
          placeholder="Type a message..."
          value={chatInput}
          rows={1}
          style={{
            maxHeight: "4.5em", // ~3 lines
            minHeight: "2.25em", // ~1 line
          }}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage("text");
            }
          }}
          // onKeyUp={() => {
          //   sendMessage("typing");
          // }}
        />
        <button
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-full disabled:bg-gray-300 disabled:text-gray-500"
          onClick={() => sendMessage("text")}
          disabled={chatInput.trim() === ""}
        >
          Send
        </button>
      </div>
    </div>
  );
}
