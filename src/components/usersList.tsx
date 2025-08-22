"use client"

import { useState } from "react"
import { UserLogo } from "@/components/user-logo"
import TypingIndicator from "@/components/ui/TypingIndicator"
import { Search } from "lucide-react"

export type User = {
  id: string
  username: string
  firstName: string
  lastName: string
  pfp?: string
  lastMessage: string
  lastMessageDate: string
  unreadCount: number // Add unreadCount property
}

export type SelectedUser = {
  id: string
  username: string
  firstName?: string
  lastName?: string
  pfp?: string
}

type UsersListProps = {
  users: User[]
  onlineUsers: string[]
  selectedUser: SelectedUser | null
  setSelectedUser: (user: SelectedUser) => void
  typingUsers?: string[]
}

export default function UsersListComponent({
  users,
  onlineUsers,
  selectedUser,
  setSelectedUser,
  typingUsers = [],
}: UsersListProps) {
  const [searchQuery, setSearchQuery] = useState("")

  const filteredUsers = users?.filter(
    (user) => !searchQuery || user.username.toLowerCase().includes(searchQuery.toLowerCase()) || user.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) || user.lastName?.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    } else if (diffInHours < 168) {
      // Less than a week
      return date.toLocaleDateString([], { weekday: "short" })
    } else {
      return date.toLocaleDateString([], {
        month: "short",
        day: "numeric",
      })
    }
  }

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200 dark:bg-gray-800 dark:border-gray-700">
      {/* Search Header */}
      <div className="p-3 sm:p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="relative">
          {/* No SearchIcon import, so using a simple text placeholder or relying on input styling */}
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            type="text"
            placeholder="Search users..."
            maxLength={30}
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </div>
      </div>

      {/* Users List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {filteredUsers?.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-gray-500 dark:text-gray-400">
            <div className="text-4xl mb-2"><Search /></div> {/* Simple text icon */}
            <p className="text-sm">No conversations found</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-700">
            {filteredUsers?.map((user) => {
              const isSelected = selectedUser?.id === user.id
              const isOnline = onlineUsers.includes(String(user.id))

              // Log the pfp value for debugging
              // console.log(`User: ${user.firstName}, PFP: ${user.pfp}`)
              
              return (
                <li key={user.id}>
                  <button
                    onClick={() =>
                      setSelectedUser({
                        id: user.id,
                        username: user.username,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        pfp: user.pfp,
                      })
                    }
                    className={`
                      w-full text-left p-3 sm:p-4 
                      flex items-center gap-3 
                      cursor-pointer border-b border-gray-100 dark:border-gray-700
                      hover:bg-gray-100 dark:hover:bg-gray-700 
                      focus:bg-gray-100 dark:focus:bg-gray-700 
                      focus:outline-none focus:ring-2 focus:ring-blue-500 
                      transition-colors duration-150
                      ${isSelected ? "bg-blue-50 dark:bg-blue-900/30 border-r-2 border-blue-500" : ""}
                    `}
                  >
                    {/* Avatar with Status/Unread */}
                    <div className="relative w-10 h-10 flex-shrink-0">
                      <UserLogo pfp={user.pfp} username={user.username || `${user.firstName} ${user.lastName}`} />
                      {typingUsers.includes(String(user.id)) ? (
                        <span className="absolute bottom-0 right-0">
                          <TypingIndicator />
                        </span>
                      ) : isOnline ? (
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full" />
                      ) : null}
                      {user.unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5 min-w-[20px] text-center animate-in zoom-in duration-200">
                          {user.unreadCount}
                        </span>
                      )}
                    </div>

                    {/* User Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3
                          className={`
                            font-medium text-sm sm:text-base truncate
                            ${isSelected ? "text-blue-900 dark:text-blue-200" : "text-gray-900 dark:text-gray-100"}
                          `}
                        >
                          {user.username || `${user.firstName} ${user.lastName}`}
                        </h3>

                        {/* Timestamp */}
                        <span className="text-xs text-gray-500 dark:text-gray-400 ml-2 flex-shrink-0">
                          {user.lastMessageDate && formatTime(user.lastMessageDate)}
                        </span>
                      </div>

                      {/* Last Message */}
                      <p
                        className={`
                          text-xs sm:text-sm truncate leading-relaxed
                          ${isSelected ? "text-blue-700 dark:text-blue-300" : "text-gray-600 dark:text-gray-400"}
                        `}
                      >
                        {(user.lastMessage || "No messages yet").length > 20 
                          ? `${(user.lastMessage || "No messages yet").slice(0, 20)}...`
                          : user.lastMessage || "No messages yet"}
                      </p>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {/* Footer with user count */}
      <div className="p-3 sm:p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
          {filteredUsers?.length} conversation{filteredUsers?.length !== 1 ? "s" : ""}
          {onlineUsers?.length > 0 && <span className="ml-2">• {onlineUsers?.length-1} online</span>}
        </p>
      </div>
    </div>
  )
}
