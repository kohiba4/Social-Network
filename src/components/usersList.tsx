'use client';

export type User = {
  id: string;
  username: string;
  lastMessage: string;
  lastMessageDate: string;
};

export type SelectedUser = {
  id: string;
  username: string;
};

type UsersListProps = {
  users: User[];
  selectedUser: SelectedUser | null;
  setSelectedUser: (user: SelectedUser) => void;
};

export default function UsersListComponent({
  users,
  selectedUser,
  setSelectedUser,
}: UsersListProps) {
  return (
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
            className={`flex items-center gap-3 p-4 hover:bg-gray-100 cursor-pointer border-b ${
              selectedUser?.id === user.id ? 'bg-gray-200' : ''
            }`}
          >
            <div className="w-10 h-10 bg-gray-300 rounded-full" />
            <div className="flex-1">
              <div className="font-semibold">{user.username}</div>
              <div className="text-sm text-gray-500 truncate">{user.lastMessage}</div>
            </div>
            <div className="text-xs text-gray-400">
              {new Date(user.lastMessageDate).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              })}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}