"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { useSession } from "next-auth/react";

type Message = {
  sender: string;
  receiver: string;
  content: string;
  msgdate: string;
  msgtype: string;
};

type WebSocketContextType = {
  socket: WebSocket | null;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
};

const WebSocketContext = createContext<WebSocketContextType | null>(null);

export const WebSocketProvider = ({ children }: { children: React.ReactNode }) => {
  const { data: session } = useSession();
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    if (!session?.user?.id) return;

    const ws = new WebSocket(`ws://localhost:8080/ws?id=${session.user.id}`);
    setSocket(ws);

    ws.onopen = () => {
      console.log("✅ WebSocket connected");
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
        if (data.msgtype === "text") {
            setMessages(prev => {
            const updated = [...prev, data];
            console.log("Updated messages array:", updated);
            return updated;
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
    <WebSocketContext.Provider value={{ socket, messages, setMessages }}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => useContext(WebSocketContext);