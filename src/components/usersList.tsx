'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import ChatBox from './chatbox'; // adjust path if needed

export type User = {
  id: string;
  username: string;
};

export default function UsersListComponent() {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const { data: session } = useSession();

  useEffect(() => {
    async function fetchUsers() {
      if (!session?.user?.id) return;

      console.log(session?.user?.id)

      try {
        const res = await fetch('http://localhost:8080/api/usersList', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ userId: session.user.id }),
        });

        if (res.ok) {
          const data = await res.json();
          setUsers(data);
        } else {
          const data = await res.json();
          setError(data.message || 'Fetching users list failed');
        }
      } catch (error) {
        console.error('Error:', error);
        setError('Failed to connect to the server. Please try again.');
      }
    }

    fetchUsers();
  }, [session]);

  return (
    <div className="flex w-full h-screen">
      {/* Sidebar - Chat List */}
      <div className="w-1/4 bg-white border-r overflow-y-auto">
        <div className="p-4 border-b">
          <input
            type="text"
            placeholder="Search conversations..."
            className="w-full p-2 border rounded text-sm"
          />
        </div>
        <ul>
          {users.map((user) => (
            <li
              key={user.username}
              onClick={() => setSelectedUser({ id: user.id, username: user.username })}
              className="flex items-center gap-3 p-4 hover:bg-gray-100 cursor-pointer border-b"
            >
              <div className="w-10 h-10 bg-gray-300 rounded-full" />
              <div className="flex-1">
                <div className="font-semibold">{user.username}</div>
                <div className="text-sm text-gray-500 truncate">Last message preview...</div>
              </div>
              <div className="text-xs text-gray-400">2:30 PM</div>
            </li>
          ))}
        </ul>
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col bg-gray-50 max-w-3/4">
        {selectedUser ? (
          <ChatBox selectedUser={selectedUser} />
        ) : (
          <div className="m-auto text-gray-400">Select a conversation to start chatting</div>
        )}
      </div>
    </div>
  );
}
