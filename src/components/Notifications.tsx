"use client";

import { useNotificationContext } from "@/components/NotificationContext";
import { useEffect } from "react";

export default function NotificationsContainer() {
  const { notifications, markAsRead } = useNotificationContext();

  // Mark notifications as read when viewing the notifications page
  useEffect(() => {
    markAsRead();
  }, []);

  return (
    <div className="notifications-container">
      {notifications.map((notification, index) => (
        <div key={index} className="notification-item p-4 mb-2 bg-white shadow rounded">
          <p className="font-medium">{notification.message}</p>
          <small className="text-gray-600">From: {notification.from}</small>
          <time className="text-sm text-gray-500">
            {new Date(notification.timestamp).toLocaleString()}
          </time>
        </div>
      ))}
    </div>
  );
}