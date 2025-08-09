"use client";

import { useWebSocket } from "@/lib/websocketContext";
import { useSession } from "next-auth/react";
import type { SelectedUser } from "./usersList";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFaceSmile,
  faCheckDouble,
  faPhone,
  faVideo,
  faEllipsisV,
  faPaperPlane,
  faArrowLeft
} from "@fortawesome/free-solid-svg-icons";
import EmojiPicker from "emoji-picker-react";
import type { EmojiClickData } from "emoji-picker-react";
import { UserLogo } from "@/components/user-logo";
import TypingIndicator from "@/components/ui/TypingIndicator";
import React, { useEffect, useRef, useState } from "react";

interface ChatBoxProps {
  selectedUser?: SelectedUser;
  selectedGroup?: number;
  variant?: 'sidebar' | 'fullpage' | 'embedded';
  onBack?: () => void;
  className?: string;
}

export default function ChatBox({
  selectedUser,
  selectedGroup,
  variant = 'embedded',
  onBack,
  className = ""
}: ChatBoxProps) {
  const [chatInput, setChatInput] = useState("");
  const [error, setError] = useState("");
  const { socket, messages, setMessages, onlineUsers, typingUsers } = useWebSocket()!;
  const { data: session } = useSession();
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [chatInput]);

  // Fetch chat messages
  useEffect(() => {
    async function fetchChatMessages() {
      if (!session?.user?.id) return;

      console.log("Fetching messages for user:", session?.user?.id);
      console.log("Selected user:", selectedUser?.id);
      console.log("Selected group:", selectedGroup);

      try {
        const res = selectedUser
          ? // for private chat
          await fetch("http://localhost:8080/api/chatMessages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              senderID: parseInt(session.user.id),
              receiverID: parseInt(selectedUser.id),
            }),
          })
          : // for group chat
          await fetch("http://localhost:8080/api/groupChatMessages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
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

  // Mark messages as read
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

  // Filter and render messages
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
        className={`mb-3 flex ${msg.sender === String(session?.user?.id) ? "justify-end" : "justify-start"
          }`}
      >
        <div className={`max-w-[85%] sm:max-w-[75%] ${msg.sender === String(session?.user?.id) ? "order-2" : "order-1"
          }`}>
          {/* Group message sender info */}
          {msg.msgtype === "group_text" && msg.sender !== String(session?.user?.id) && (
            <div className="flex items-center gap-2 mb-1 px-2">
              <div className="w-6 h-6 flex-shrink-0">
                <UserLogo pfp={msg.senderPfp} username={msg.senderUserName} />
              </div>
              <span className="text-xs font-medium text-gray-600 dark:text-gray-400 truncate">
                {msg.senderUserName}
              </span>
            </div>
          )}

          {/* Message bubble */}
          <div
            className={`inline-block px-3 py-2 rounded-2xl break-words 
              max-w-[75%] sm:max-w-[400px] 
              ${msg.sender === String(session?.user?.id)
                ? "bg-blue-500 text-white rounded-br-md"
                : "bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded-bl-md"
              } shadow-sm`}
          >
            {/* Message content */}
            <div className="whitespace-pre-wrap overflow-wrap-anywhere">
              {msg.content.split("\n").map((line, i) => (
                <React.Fragment key={i}>
                  {line}
                  {i < msg.content.split("\n").length - 1 && <br />}
                </React.Fragment>
              ))}
            </div>

            {/* Message metadata */}
            <div
              className={`flex items-center justify-end gap-1 mt-1 text-xs ${
                msg.sender === String(session?.user?.id)
                  ? "text-blue-100"
                  : "text-gray-500 dark:text-gray-400"
              }`}
            >
              <span>
                {new Date(msg.msgdate).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                })}
              </span>
              {msg.sender === String(session?.user?.id) && selectedUser && (
                <FontAwesomeIcon
                  icon={faCheckDouble}
                  className={`w-3 h-3 ${
                    msg.isRead ? "text-blue-200" : "text-blue-300 opacity-60"
                  }`}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    ));

function typing() {
  if (!isTyping) {
    // First keystroke in a while → send typing
    sendMessage("typing");
    setIsTyping(true);
  }

  // Clear any previous timeout
  if (typingTimeoutRef.current) {
    clearTimeout(typingTimeoutRef.current);
  }

  // If no typing happens for 2s → send stop_typing
  typingTimeoutRef.current = setTimeout(() => {
    sendMessage("stop_typing");
    setIsTyping(false);
  }, 2000);
}

  function sendMessage(msgType: string) {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      console.log("WebSocket not connected.");
      return;
    }
    if (!session?.user?.id || (!selectedUser?.id && !selectedGroup)) {
      console.log("Missing sender or receiver ID.");
      console.log("Session user ID:", session?.user?.id);
      console.log("Selected user ID:", selectedUser?.id);
      console.log("Selected group ID:", selectedGroup);
      return;
    }

    let payload;
    if (selectedGroup && msgType === "text") {
      console.log("Sending group message to group:", selectedGroup);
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
    } else if (selectedUser && (msgType === "typing" || msgType === "stop_typing")) {
      payload = {
        sender: String(session.user.id),
        receiver: String(selectedUser.id),
        content: '',
        msgdate: new Date().toISOString(),
        msgtype: msgType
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
      console.log("No valid payload configuration");
      return;
    }

    console.log("Sending WebSocket payload:", payload);
    socket.send(JSON.stringify(payload));
    if (msgType !== "typing" && msgType !== "isRead" && msgType !== "stop_typing") {
      setChatInput("");
    }
  }

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    setChatInput((prevText) => prevText + emojiData.emoji);
    setShowEmojiPicker(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage("text");
    }
  };

  // Dynamic sizing based on variant
  const containerClasses = {
    sidebar: "flex flex-col h-full max-h-[calc(100vh-8rem)]",
    fullpage: "flex flex-col h-[calc(100vh-2rem)] max-h-screen",
    embedded: "flex flex-col h-[500px] sm:h-[900px] max-h-[80vh]"
  };

  const headerTitle = selectedUser?.username || (selectedGroup ? "Group Chat" : "Chat");
  const isOnline = selectedUser ? onlineUsers.includes(String(selectedUser.id)) : false;

  return (
    <div className={`
      ${containerClasses[variant]} 
      w-full 
      border border-gray-200 dark:border-gray-700 
      rounded-xl 
      shadow-lg 
      bg-white dark:bg-gray-900 
      overflow-hidden
      ${className}
    `}>
      {/* Header */}
      <div className="flex items-center justify-between p-3 sm:p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Back button for mobile */}
          {onBack && (
            <button
              onClick={onBack}
              className="sm:hidden p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="w-4 h-4" />
            </button>
          )}

          {/* User/Group avatar */}
          {selectedUser && (
            <div className="w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0">
              <UserLogo pfp={selectedUser.pfp} username={selectedUser.username} />
            </div>
          )}

          {/* Header info */}
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white truncate">
              {headerTitle}
            </h3>
            {selectedUser && (
              <p className={`text-sm ${isOnline ? "text-green-500" : "text-gray-500"
                }`}>
                {isOnline ? "Online" : "Offline"}
              </p>
            )}
            {selectedGroup && (
              <p className="text-sm text-gray-500">Group Chat</p>
            )}
          </div>
        </div>

        {/* Action buttons */}
        {selectedUser && (
          <div className="flex gap-2 text-gray-500">
            <button className="hidden sm:block p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full">
              <FontAwesomeIcon icon={faPhone} className="w-4 h-4" />
            </button>
            <button className="hidden sm:block p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full">
              <FontAwesomeIcon icon={faVideo} className="w-4 h-4" />
            </button>
            <button className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full">
              <FontAwesomeIcon icon={faEllipsisV} className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-3 bg-gray-50 dark:bg-gray-800 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {chatMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-gray-400">
              <div className="text-4xl mb-2">💬</div>
              <p>No messages yet</p>
              <p className="text-sm">Start the conversation!</p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {chatMessages}
            <div ref={messagesEndRef} />
          </div>
        )}

        {/* Typing indicator */}
        {selectedUser &&
          typingUsers &&
          typingUsers.includes(String(selectedUser.id)) && (
            <div className="flex items-center gap-2 mt-2 px-2">
              <TypingIndicator />
              {/* <span className="text-sm text-gray-500">
                {selectedUser.username} is typing...
              </span> */}
            </div>
          )}
      </div>

      {/* Input area */}
      <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-3 sm:p-4">
        <div className="flex items-end gap-2 sm:gap-3">
          {/* Emoji picker */}
          <div className="relative">
            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
            >
              <FontAwesomeIcon icon={faFaceSmile} className="w-5 h-5" />
            </button>

            {showEmojiPicker && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowEmojiPicker(false)}
                />
                <div className="absolute bottom-full left-0 mb-2 z-50">
                  <EmojiPicker
                    onEmojiClick={handleEmojiClick}
                    width={280}
                    height={350}
                  />
                </div>
              </>
            )}
          </div>

          {/* Text input */}
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              className="w-full border border-gray-300 dark:border-gray-600 rounded-2xl px-4 py-2 text-sm resize-none bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              placeholder="Type a message..."
              value={chatInput}
              rows={1}
              style={{ minHeight: "2.5rem", maxHeight: "7.5rem" }}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onInput={adjustTextareaHeight}
              onKeyUp={typing}
            />
          </div>

          {/* Send button */}
          <button
            onClick={() => sendMessage("text")}
            disabled={!chatInput.trim()}
            className={`p-2.5 rounded-full transition-all ${chatInput.trim()
                ? "bg-blue-500 hover:bg-blue-600 text-white shadow-md hover:shadow-lg"
                : "bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
              }`}
          >
            <FontAwesomeIcon icon={faPaperPlane} className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}