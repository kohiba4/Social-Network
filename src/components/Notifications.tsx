"use client";

import { useSession } from "next-auth/react";
import { useNotifications } from "../hooks/useNotifications";
import { useEffect } from "react";

export default function NotificationsContainer() {
  const { data: session } = useSession();
  const notifications = useNotifications(session?.user?.id);
  // useEffect(() => {
  //   console.log("Notifications in NotificationsContainer:", notifications);
  // }, [notifications]);

  useEffect(() => {
    console.log("Session in NotificationsContainer:", session);
  }, [session]);

  if (!session?.user?.id) return null;

  return (
    <div className="notifications-container">
      {notifications.map((notification, index) => (
        <div key={index} className="notification-item p-4 mb-2 bg-white shadow rounded">
          <p className="font-medium">{notification.message}</p>
          <small className="text-gray-600">From: {notification.fromUser}</small>
          <time className="text-sm text-gray-500">
            {new Date(notification.timestamp).toLocaleString()}
          </time>
        </div>
      ))}
    </div>
  );
}