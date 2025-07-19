"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useNotifications } from "@/hooks/useNotifications";
import { NotificationEvent } from "@/lib/api";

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
  const { notifications, updateNotifications } = useNotifications(session?.user?.id);

  const markAsRead = async () => {
    if (!session?.user?.id) return;

    try {
      const response = await fetch(
        "http://localhost:8080/api/notifications/mark-read",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-User-ID": session.user.id,
          },
        }
      );
if (response.ok) {
  setUnreadCount(0);
  updateNotifications((prev) => 
    Array.isArray(prev) 
      ? prev.map((n) => ({ ...n, isRead: true })) 
      : []
  );
}

      // if (response.ok) {
      //   setUnreadCount(0);
      //   // Update local notification state to mark all as read
      //   updateNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      // }
    } catch (error) {
      console.error("Error marking notifications as read:", error);
    }
  };

  // useEffect(() => {
  //   const unreadNotifications = notifications.filter((n) => !n.isRead);
  //   setUnreadCount(unreadNotifications.length);
  // }, [notifications]);

  useEffect(() => {
  if (!notifications) {
    setUnreadCount(0);
    return;
  }
  const unreadNotifications = notifications.filter((n) => !n.isRead);
  setUnreadCount(unreadNotifications.length);
}, [notifications]);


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
