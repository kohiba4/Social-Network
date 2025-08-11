"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import UsersListComponent, { type User, type SelectedUser } from "@/components/usersList"
import ChatBox from "@/components/chatbox"
import { useWebSocket } from "@/lib/websocketContext"
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { ArrowLeftIcon, MessageCircleIcon } from "lucide-react" // Keeping these Lucide imports as they were added in the previous turn and are needed for icons.
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Particles from "@/components/ui/Particles"

export default function Page() {
  const [users, setUsers] = useState<User[]>([])
  const [selectedUser, setSelectedUser] = useState<SelectedUser | null>(null)
  const [showUsersList, setShowUsersList] = useState(true) // State to control visibility on mobile
  const { socket, messages, setMessages, onlineUsers, typingUsers } = useWebSocket()!

  const { data: session } = useSession()

  useEffect(() => {
    async function fetchUsers() {
      if (!session?.user?.id) return
      try {
        const res = await fetch("http://localhost:8080/api/usersList", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userId: session.user.id }),
        })
        if (res.ok) {
          const data = await res.json()
          setUsers(data)
        }
      } catch (error) {
        console.error("Failed to fetch users:", error)
      }
    }
    fetchUsers()
  }, [session, messages, onlineUsers])

  const handleUserSelect = (user: SelectedUser) => {
    setSelectedUser(user)
    // On mobile, hide users list when a user is selected
    if (window.innerWidth < 768) {
      // md breakpoint
      setShowUsersList(false)
    }
  }

  const handleBackToUsers = () => {
    setShowUsersList(true)
    // Optionally clear selected user on mobile
    if (window.innerWidth < 768) {
      setSelectedUser(null)
    }
  }

  return (
    <div className="flex flex-col h-screen relative overflow-hidden">
      {/* Background Particles Effect */}
      <div className="absolute inset-0 z-0">
        <Particles
          particleColors={['#3B82F6', '#2563EB']}
          particleCount={200}
          particleSpread={10}
          speed={0.1}
          particleBaseSize={100}
          moveParticlesOnHover={false}
          alphaParticles={false}
          disableRotation={false}
        />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 border-b bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm px-4 rounded-b-xl shadow">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage>Messages</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      {/* Main Content */}
      <main className="flex flex-col flex-1 min-h-0 p-4 sm:p-6 md:p-8 animate-in fade-in duration-500 relative z-10">
        {/* Mobile/Tablet Title & Back Button - Hidden on desktop when chat is open */}
        <div className="px-2 py-4 border-b md:hidden">
          <div className="flex items-center gap-3">
            {selectedUser && !showUsersList && (
              <button
                onClick={handleBackToUsers}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Back to conversations"
              >
                <ArrowLeftIcon className="h-5 w-5" />
              </button>
            )}
            <h1 className="text-2xl font-semibold">
              {selectedUser && !showUsersList ? selectedUser.username : "Messages"}
            </h1>
          </div>
        </div>

        {/* Chat Interface */}
        <div className="flex flex-1 min-h-0 pt-4">
          {/* Users List - Responsive visibility */}
          <div
            className={`
              ${showUsersList ? "flex" : "hidden"} 
              md:flex
              w-full md:w-80 lg:w-96 xl:w-1/3 
              flex-shrink-0
              flex-col
              border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 shadow-sm
              ${!showUsersList && selectedUser ? "md:w-80 lg:w-96" : ""}
            `}
          >
            <UsersListComponent
              users={users}
              onlineUsers={onlineUsers}
              selectedUser={selectedUser}
              setSelectedUser={handleUserSelect}
              typingUsers={typingUsers}
            />
          </div>

          {/* Chat Area */}
          <div
            className={`
              ${!showUsersList || !selectedUser ? "flex" : "hidden"} 
              md:flex
              flex-1 
              min-h-0
              flex-col 
              bg-white dark:bg-gray-800
              border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm
              md:ml-4
              ${showUsersList && !selectedUser ? "hidden md:flex" : ""}
            `}
          >
            {selectedUser ? (
              <div className="flex flex-col h-full">
                {/* Mobile Chat Header - Only visible on mobile */}
                <div className="md:hidden flex items-center gap-3 p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                  <button
                    onClick={handleBackToUsers}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <ArrowLeftIcon className="h-5 w-5 text-gray-700 dark:text-gray-300" />
                  </button>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden">
                      {selectedUser.pfp ? (
                        <Avatar className="h-10 w-10 sm:h-12 sm:w-12">
                          <AvatarImage
                            src={selectedUser.pfp || "/placeholder.svg"}
                            alt={selectedUser.username}
                            className="object-cover"
                          />

                        </Avatar>
                      ) : (
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          {selectedUser.username.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">{selectedUser.username}</span>
                  </div>
                </div>

                {/* Chat Content */}
                <div className="flex-1 flex flex-col min-h-0">
                  <ChatBox selectedUser={selectedUser} variant="fullpage" />
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center p-8">
                <div className="text-center animate-in fade-in duration-500">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-400">
                    <MessageCircleIcon className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                    No conversation selected
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-sm">
                    Choose a conversation from the list to start chatting
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
