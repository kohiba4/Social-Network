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
     <div className="flex w-full h-full">
      {/* User list section */}
      <div className="w-1/3 border-r p-4">
        <h2 className="text-lg font-bold mb-2">Users</h2>
        <ul className="space-y-1">
          {users.map((user) => (
            <li
              key={user.username}
              onClick={() => setSelectedUser({ id: user.id, username: user.username })}
              className="cursor-pointer px-4 py-2 bg-gray-100 hover:bg-blue-200 rounded"
            >
              {user.username}
            </li>
          ))}
        </ul>
      </div>

      {/* Chat box section */}
      <div className="w-2/3">
        {selectedUser ? (
          <ChatBox selectedUser={selectedUser} />
        ) : (
          <div className="p-4 text-gray-500">Select a user to start chatting</div>
        )}
      </div>
    </div>
  
  );
}
