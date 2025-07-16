'use client';

import { useWebSocket } from '@/lib/websocketContext';
import { useSession } from 'next-auth/react';
import type { SelectedUser } from './usersList';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {faFaceSmile} from '@fortawesome/free-solid-svg-icons';
import EmojiPicker from 'emoji-picker-react';
import type { EmojiClickData } from 'emoji-picker-react';



interface ChatBoxProps {
  selectedUser: SelectedUser;
}

import { useEffect, useState } from 'react';

export default function ChatBox({ selectedUser }: ChatBoxProps) {
  const [chatInput, setChatInput] = useState('');
  const [error, setError] = useState('');
  const { socket, messages, setMessages } = useWebSocket()!;
  const { data: session } = useSession();
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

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
      }, [session, selectedUser]);

  // Filter and map messages for this chat
    const chatMessages = (messages ?? [])
    .filter(
        msg =>
        (msg.sender === String(selectedUser.id) && msg.receiver === String(session?.user?.id)) ||
        (msg.sender === String(session?.user?.id) && msg.receiver === String(selectedUser.id))
    )
    .map((msg, idx) => (
        <div key={msg.msgdate + idx} className={`mb-2 flex ${msg.sender === String(session?.user?.id)  ? 'justify-end' : 'justify-start'}`}>
        <span className={`inline-block px-2 py-1 rounded max-w-2/3 break-words ${msg.sender === String(session?.user?.id)  ? 'bg-blue-500 text-white' : 'bg-gray-200'} mb-1`}>
            {msg.content}
            <br />
            <span className={`flex justify-end text-xs ${msg.sender === String(session?.user?.id)  ? 'text-gray-200' : 'text-gray-500'} ml-2`}>{new Date(msg.msgdate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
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


  const handleEmojiClick = (emojiData: EmojiClickData) => {
    setChatInput(prevText => prevText + emojiData.emoji);
  };


  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-white shadow-sm">
        <div className="flex items-center gap-3">
          {/* profile picture if available */}
          <div className="w-10 h-10 bg-gray-300 rounded-full" />
          <div>
            <div className="font-semibold">{selectedUser.username}</div>
            {/* online or offline indicator */}
            <div className="text-sm text-green-500">Online</div>
          </div>
        </div>
        <div className="flex gap-4 text-gray-600">
          <button><i className="fas fa-phone"></i></button>
          <button><i className="fas fa-video"></i></button>
          <button><i className="fas fa-ellipsis-v"></i></button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {chatMessages.length === 0 ? (
          <div className="text-center text-gray-400">No messages yet. Start the conversation!</div>
        ) : (
          chatMessages
        )}
      </div>

      {/* Input */}
      <div className="flex items-center gap-2 p-4 border-t bg-white">
        <button onClick={() => setShowEmojiPicker(v => !v)}>
          <FontAwesomeIcon icon={faFaceSmile} className="text-xl text-gray-500" />
        </button>
        <input
          type="text"
          className="flex-1 border p-2 rounded-full text-sm"
          placeholder="Type a message..."
          value={chatInput}
          onChange={e => setChatInput(e.target.value)}
        />
        <button
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-full"
          onClick={sendMessage}
        >
          Send
        </button>
        {showEmojiPicker && (
          <div className="absolute bottom-20 left-4 z-50">
            <EmojiPicker onEmojiClick={handleEmojiClick} />
          </div>
        )}
      </div>
    </div>
  );
}


