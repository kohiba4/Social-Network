"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { useSession } from "next-auth/react";

type Message = {
  sender: string;
  senderUserName: string;
  senderPfp: string;
  receiver: string;
  content: string;
  msgdate: string;
  isRead: boolean;
  msgtype: string;
};

type WebSocketContextType = {
  socket: WebSocket | null;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  onlineUsers: string[];
  setOnlineUsers: React.Dispatch<React.SetStateAction<string[]>>;
  typingUsers: string[];
};

const WebSocketContext = createContext<WebSocketContextType | null>(null);

export const WebSocketProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { data: session } = useSession();
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);

  useEffect(() => {
    if (!session?.user?.id) return;

    const ws = new WebSocket(`ws://localhost:8080/ws?id=${session.user.id}`);
    setSocket(ws);

    ws.onopen = async () => {
      console.log("✅ WebSocket connected");
      // Send online status
      try {
        const res = await fetch("http://localhost:8080/api/onlineUsers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: session.user.id }),
        });
        if (res.ok) {
          const data = await res.json();
          setOnlineUsers(data);
        }
      } catch (error) {
        // handle error
        console.error("Error fetching online users:", error);
      }
    };

    ws.onclose = () => {
      console.log("❌ WebSocket disconnected");
    };

    ws.onerror = (err) => {
      console.error("WebSocket error:", err);
    };

    // Handle incoming messages
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.msgtype === "text" || data.msgtype === "group_text") {
        setMessages(prev => {
          const updated = [...prev, data];
          console.log("Updated messages array:", updated);
          return updated;
        });
      } else if (data.msgtype === "online" || data.msgtype === "offline") {
        setOnlineUsers(prev => {
          const updated = [...prev];
          if (data.msgtype === "online" && !updated.includes(data.sender)) {
            updated.push(data.sender);
          } else if (data.msgtype === "offline") {
            const index = updated.indexOf(data.sender);
            if (index !== -1) {
              updated.splice(index, 1);
            }

            setTypingUsers(prev => {
              if (prev.includes(data.sender)) {
                return prev.filter(id => id !== data.sender);
              }
              return prev;
            });
          }
          return updated;
        });
      } else if (data.msgtype === "isRead") {
        setMessages(prev => {
          return prev.map(msg =>
            msg.sender === data.sender && msg.receiver === data.receiver
              ? { ...msg, isRead: true }
              : msg
          );
        });
      } else if (data.msgtype === "typing") {
        // Add sender to typingUsers and set a timeout to remove
        setTypingUsers(prev => {
          if (!prev.includes(data.sender)) {
            return [...prev, data.sender];
          }
          return prev;
        });

      } else if (data.msgtype === "stop_typing") {
        // Remove sender from typingUsers
        setTypingUsers(prev => {
          if (prev.includes(data.sender)) {
            return prev.filter(id => id !== data.sender);
          }
          return prev;
        });
      }
        // } else if (data.msgtype === "online" || data.msgtype === "offline"){
        //     const chatIDElement = document.getElementById("chatID");
        //     if (chatIDElement) {
        //         const chatIDValue = chatIDElement.value; 
        //         if (data.msgtype === "offline" && data.sender == chatIDValue) {
        //             getAllPosts();
        //         }
        //     }
        //     // console.log("status offline or online");
        //     users();
        // } else if (data.msgtype === "typing") {
        //     const typingIndicator = document.getElementById("typing");
        //     const chatIDElement = document.getElementById("chatID");
        //     const typingList = document.getElementById("typingList_"+data.sender);
        //     console.log(typingList)
            

      //     if (typingIndicator && chatIDElement) {
      //         const chatIDValue = chatIDElement.value;
      //         if (data.sender == chatIDValue) {

      //             // Show the typing indicator
      //             typingIndicator.hidden = false;

      //             // Clear the existing timer (if any)
      //             clearTimeout(typingTimer);

      //             // Set a new timer to hide after 2 seconds of inactivity
      //             typingTimer = setTimeout(() => {
      //             typingIndicator.hidden = true;
      //             }, 1000);
      //         }
      //     }
      //     typingList.hidden = false;
      //     // Clear timer if needed
      //     clearTimeout(listTypingTimer[data.sender]);
      //     // Set timer for a specific ID
      //     listTypingTimer[data.sender] = setTimeout(() => {
      //         typingList.hidden = true;
      //     }, 1000);

      // } else{
      //     console.log("wrong status");
      // }
    };

    return () => ws.close();
  }, [session?.user?.id]);

  return (
    <WebSocketContext.Provider
      value={{ socket, messages, setMessages, onlineUsers, setOnlineUsers, typingUsers }}
    >
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => useContext(WebSocketContext);
