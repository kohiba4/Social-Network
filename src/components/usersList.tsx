'use client';

import { use, useState } from "react";
import {UserLogo} from "@/components/user-logo";



export type User = {
  id: string;
  username: string;
  pfp?: string; // Optional profile picture URL
  lastMessage: string;
  lastMessageDate: string;
  unreadCount: number; // Add unreadCount property
};

export type SelectedUser = {
  id: string;
  username: string;
  pfp?: string; // Optional profile picture URL
};

type UsersListProps = {
  users: User[];
  onlineUsers: string[];
  selectedUser: SelectedUser | null;
  setSelectedUser: (user: SelectedUser) => void;
};

export default function UsersListComponent({
  users,
  onlineUsers,
  selectedUser,
  setSelectedUser,
}: UsersListProps) {
  const [searchUser, setSearchUser] = useState("");

  console.log("searchUser:", searchUser);
  return (
    <div className="w-1/4 bg-white border-r overflow-y-auto">
      <div className="p-4 border-b">
        <input
          value={searchUser}
          onChange={(e) => setSearchUser(e.target.value)}
          type="text"
          placeholder="Search users..."
          className="w-full p-2 border rounded text-sm"
        />
      </div>
      <ul>
        {users
        .filter(user =>
          !searchUser || user.username.toLowerCase().includes(searchUser.toLowerCase())
        )
        .map((user) => (
          <li
            key={user.username}
            onClick={() => setSelectedUser({ id: user.id, username: user.username, pfp: user.pfp })}
            className={`flex items-center gap-3 p-4 hover:bg-gray-100 cursor-pointer border-b ${
              selectedUser?.id === user.id ? 'bg-gray-200' : ''
            }`}
          >
            <div className="relative w-10 h-10">
              <UserLogo pfp={user.pfp} username={user.username} />
              {onlineUsers.includes(String(user.id)) && (
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
              )}
              {user.unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                  {user.unreadCount}
                </span>
              )}
            </div>
            <div className="flex-1">
              <div className="font-semibold">{user.username}</div>
              <div className="text-sm text-gray-500 truncate">{user.lastMessage}</div>
            </div>
            <div className="text-xs text-gray-400">
              {user.lastMessageDate && formatLastMessageDate(user.lastMessageDate)}
            </div>
          </li>
      ))}

      </ul>
    </div>
  );
}

function formatLastMessageDate(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();

  const isToday = date.toDateString() === now.toDateString();

  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();

  if (isToday) {
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } else if (isYesterday) {
    return 'Yesterday';
  } else {
    return date.toLocaleDateString(); 
  }
}
