'use client';

import { useWebSocket } from '@/lib/websocketContext';
import { useSession } from 'next-auth/react';
import type { User } from './usersList';

interface ChatBoxProps {
  selectedUser: User;
}

import { use, useState } from 'react';

export default function ChatBox({ selectedUser }: ChatBoxProps) {
    const [chatInput, setChatInput] = useState('');
    const websocket = useWebSocket();
    const { data: session } = useSession();

    function sendMessage() {
        if (!websocket || websocket.readyState !== WebSocket.OPEN) {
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
        websocket.send(JSON.stringify(payload));
        setChatInput('');
    }
  return (
    <div className="p-4 border-l w-full">
      <h2 className="text-lg font-bold mb-4">Chat with {selectedUser.username}</h2>
      {/* Add your messages and websocket logic here */}
      <div className="chat-messages">
            <input
            type="text"
            placeholder="Type your message..."
            className="w-full p-2 border rounded"
            value={chatInput}
            onChange={e => setChatInput(e.target.value)}
            />
            <button className="mt-2 bg-blue-500 text-white px-4 py-2 rounded" onClick={sendMessage}>Send</button>
        </div>
    </div>
  );
}