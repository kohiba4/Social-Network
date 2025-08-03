"use client";

import { UserLogo } from "@/components/user-logo";

export type User = {
  id: string;
  username: string;
  pfp?: string;
  lastMessage: string;
  lastMessageDate: string;
};

export type SelectedUser = {
  id: string;
  username: string;
  pfp?: string;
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
  return (
    <div className="w-full sm:w-1/2 md:w-1/3 lg:w-1/4 bg-white border-r border-gray-200 h-full overflow-y-auto">
      <div className="p-4 border-b border-gray-200">
        <input
          type="text"
          placeholder="Search users..."
          className="w-full p-2 border rounded text-sm focus:outline-none focus:ring focus:border-blue-300"
        />
      </div>
      <ul>
        {users.map((user) => (
          <li
            key={user.username}
            onClick={() =>
              setSelectedUser({
                id: user.id,
                username: user.username,
                pfp: user.pfp,
              })
            }
            className={`flex items-center gap-3 p-4 cursor-pointer border-b hover:bg-gray-100 transition-colors ${
              selectedUser?.id === user.id ? "bg-gray-200" : ""
            }`}
          >
            <div className="relative w-10 h-10 flex-shrink-0">
              <UserLogo pfp={user.pfp} username={user.username} />
              {onlineUsers.includes(String(user.id)) && (
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm">{user.username}</div>
              <div className="text-xs text-gray-500 truncate">
                {user.lastMessage}
              </div>
            </div>
            <div className="text-xs text-gray-400 whitespace-nowrap">
              {new Date(user.lastMessageDate).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
