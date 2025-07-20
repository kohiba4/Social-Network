"use client";
import { useNotificationContext } from "@/components/NotificationContext";
import { useEffect } from "react";
import { useSession } from "next-auth/react";
import clsx from "clsx";

export default function NotificationsContainer() {
  const { notifications, unreadCount, updateNotifications } = useNotificationContext();
   const { data: session } = useSession();

  const markAllAsRead = async () => {
    if (!session?.user?.id) return;
    try {
      const response = await fetch("http://localhost:8080/api/notifications/mark-read", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": session.user.id,
        },
      });

      if (response.ok) {
        updateNotifications((prev) =>
          Array.isArray(prev)
            ? prev.map((n) => ({ ...n, isRead: true }))
            : []
        );
      }
    } catch (error) {
      console.error("Failed to mark notifications as read", error);
    }
  };

  useEffect(() => {
  markAllAsRead();
}, [ unreadCount !== 0]);

  return (
    <div className="notifications-container space-y-3">
      {(notifications ?? []).map((notification, index) => (
        <div
          key={index}
          className={clsx(
            "notification-item p-4 rounded-lg shadow transition-colors",
            "hover:bg-gray-50",
            {
              "bg-blue-50": !notification.isRead,
              "bg-white": notification.isRead,
            }
          )}
        >
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-900">
                {notification.fromUser}
              </span>
              <span className="text-gray-600">{notification.message}</span>
            </div>
            <time className="text-xs text-gray-500">
              {new Date(notification.timestamp).toLocaleString()}
            </time>
          </div>
        </div>
      ))}
    </div>
  );
}
