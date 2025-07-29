'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import UsersListComponent, { User, SelectedUser } from '@/components/usersList';
import ChatBox from '@/components/chatbox';
import { useWebSocket } from '@/lib/websocketContext';
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

export default function Page() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<SelectedUser | null>(null);
  const { socket, messages, setMessages, onlineUsers } = useWebSocket()!;

  const { data: session } = useSession();

  useEffect(() => {
    async function fetchUsers() {
      if (!session?.user?.id) return;
      try {
        const res = await fetch('http://localhost:8080/api/usersList', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: session.user.id }),
        });
        if (res.ok) {
          const data = await res.json();
          setUsers(data);
        }
      } catch (error) {
        // handle error
      }
    }
    fetchUsers();
  }, [session, messages, onlineUsers]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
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
    <div className='flex w-[calc(100%+6rem)] h-screen -m-12'>
      <UsersListComponent
        users={users}
        onlineUsers={onlineUsers}
        selectedUser={selectedUser}
        setSelectedUser={setSelectedUser}
      />
      <div className="flex-1 flex flex-col bg-gray-50 max-w-3/4">
        {selectedUser ? (
          <ChatBox selectedUser={selectedUser} />
        ) : (
          <div className="m-auto text-gray-400">Select a conversation to start chatting</div>
        )}
      </div>
    </div>
    </div>
  );
}
