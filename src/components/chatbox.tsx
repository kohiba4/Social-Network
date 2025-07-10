'use client';

import { useWebSocket } from '@/lib/websocketContext';
import { useSession } from 'next-auth/react';
import type { User } from './usersList';

interface ChatBoxProps {
  selectedUser: User;
}

import { useEffect, useState } from 'react';

export default function ChatBox({ selectedUser }: ChatBoxProps) {
  const [chatInput, setChatInput] = useState('');
  const [error, setError] = useState('');
  const { socket, messages, setMessages } = useWebSocket()!;
  const { data: session } = useSession();

    useEffect(() => {
        async function fetchChatMessages() {
          if (!session?.user?.id) return;
    
          console.log(session?.user?.id)
    
          try {
            const res = await fetch('http://localhost:8080/api/chatMessages', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ senderID: session.user.id, receiverID: selectedUser.id }),
            });
    
            if (res.ok) {
              const data = await res.json();
              setMessages(data);
            } else {
              const data = await res.json();
              setError('Fetching chat messages failed');
            }
          } catch (error) {
            console.error('Error:', error);
            setError('Failed to connect to the server. Please try again.');
          }
        }
    
        fetchChatMessages();
      }, [session]);

  // Filter and map messages for this chat
    const chatMessages = messages
    .filter(
        msg =>
        (msg.sender === String(selectedUser.id) && msg.receiver === String(session?.user?.id)) ||
        (msg.sender === String(session?.user?.id) && msg.receiver === String(selectedUser.id))
    )
    .map((msg, idx) => (
        <div key={msg.msgdate + idx} className={`mb-2 flex ${msg.sender === String(session?.user?.id)  ? 'justify-end' : 'justify-start'}`}>
        <span className={`inline-block px-2 py-1 rounded ${msg.sender === String(session?.user?.id)  ? 'bg-blue-500 text-white' : 'bg-gray-200'} mb-1`}>
            {msg.content}
        </span>
        </div>
    ));


  function sendMessage() {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      console.log("WebSocket not connected.");
      return;
    }
    if (!session?.user?.id || !selectedUser?.id) {
      console.log("Missing sender or receiver ID.");
      return;
    }
    const payload = {
      sender: String(session.user.id),
      receiver: String(selectedUser.id),
      content: chatInput,
      msgdate: new Date().toISOString(),
      msgtype: 'text'
    };
    socket.send(JSON.stringify(payload));
    setChatInput('');
  }

  return (
    <div className="p-4 border-l w-full">
      <h2 className="text-lg font-bold mb-4">Chat with {selectedUser.username}</h2>
      <div className="chat-messages mb-2 h-64 overflow-y-auto border rounded p-2 bg-white">
        {chatMessages}
      </div>
      <input
        type="text"
        placeholder="Type your message..."
        className="w-full p-2 border rounded"
        value={chatInput}
        onChange={e => setChatInput(e.target.value)}
      />
      <button
        className="mt-2 bg-blue-500 text-white px-4 py-2 rounded"
        onClick={sendMessage}
      >
        Send
      </button>
    </div>
  );
}