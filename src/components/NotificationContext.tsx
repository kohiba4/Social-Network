"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useNotifications } from "@/hooks/useNotifications";
import {NotificationEvent} from "@/lib/api";


interface NotificationContextType {
  notifications: NotificationEvent[];
  unreadCount: number;
  markAsRead: () => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

// Applied to root (layout.tsx) so that notifications updates are recieved throughout the app (no need to reapply)
// this helps with real-time updates of notifications and notifications count
export function NotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSession();
  const [unreadCount, setUnreadCount] = useState(0);
const notifications = useNotifications(session?.user?.id) || [];

  // Update unread count whenever new notifications arrive
  useEffect(() => {
    setUnreadCount(notifications.length);
  }, [notifications]);

  const markAsRead = () => {
    setUnreadCount(0);
  };

  return (
    <NotificationContext.Provider
      value={{ notifications, unreadCount, markAsRead }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotificationContext() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotificationContext must be used within NotificationProvider"
    );
  }
  return context;
}
