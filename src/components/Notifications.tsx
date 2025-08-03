"use client";
import { useNotificationContext } from "@/components/NotificationContext";
import { useEffect } from "react";
import { useSession } from "next-auth/react";
import clsx from "clsx";

export default function NotificationsContainer() {
  const { notifications, unreadCount, updateNotifications } =
    useNotificationContext();
  const { data: session } = useSession();

  const markAllAsRead = async () => {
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
        updateNotifications((prev) =>
          Array.isArray(prev) ? prev.map((n) => ({ ...n, isRead: true })) : []
        );
      }
    } catch (error) {
      console.error("Failed to mark notifications as read", error);
    }
  };

  useEffect(() => {
    markAllAsRead();
  }, [unreadCount !== 0]);

  // Example handlers for accept/reject follow request
  const handleAccept = async (notificationId: number) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/profile/follow/accept/${notificationId}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-User-ID": session?.user?.id || "",
          },
        }
      );
      if (response.ok) {
        // Optionally update notification state to remove or mark as handled
        updateNotifications((prev) =>
          prev.filter((n) => n.id !== notificationId)
        );
      }
    } catch (error) {
      console.error("Failed to accept follow request", error);
    }
  };

  const handleReject = async (notificationId: number) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/profile/follow/reject/${notificationId}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-User-ID": session?.user?.id || "",
          },
        }
      );
      if (response.ok) {
        updateNotifications((prev) =>
          prev.filter((n) => n.id !== notificationId)
        );
      }
    } catch (error) {
      console.error("Failed to reject follow request", error);
    }
  };

  const handleAcceptGroupInvite = async (notificationId: number) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/groups/invite/accept/${notificationId}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-User-ID": session?.user?.id || "",
          },
        }
      );
      if (response.ok) {
        updateNotifications((prev) =>
          prev.filter((n) => n.id !== notificationId)
        );
      }
    } catch (error) {
      console.error("Failed to accept group invitation", error);
    }
  };

  async function handleRejectGroupInvite(
    notificationId: number,
    userId: string
  ) {
    try {
      const res = await fetch(
        `http://localhost:8080/api/groups/invite/reject/${notificationId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-User-ID": session?.user?.id || "",
          },
        }
      );
      if (!res.ok) throw new Error("Failed to reject invitation");
      else {
        updateNotifications((prev) =>
          prev.filter((n) => n.id !== notificationId)
        );
      }
    } catch (err) {
      console.error(err);
    }
  }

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
              "flex items-center gap-4":
                notification.type === "follow_request" ||
                notification.type === "group_invite",
            }
          )}
        >
          <div className="flex flex-col gap-1 flex-grow">
            <div className="flex items-center gap-2">
              {notification.type === "follow_request" && (
                <span className="font-semibold text-gray-900">
                  {notification.fromUser}
                </span>
              )}
              <span className="text-gray-600">{notification.message}</span>
            </div>

            <time className="text-xs text-gray-500">
              {new Date(notification.timestamp).toLocaleString()}
            </time>
          </div>
          {(notification.type === "follow_request" ||
            notification.type === "group_invite") && (
            <div className="flex items-center gap-2 mr-4">
              <button
                onClick={() => {
                  if (!notification.id) return;
                  if (notification.type === "follow_request") {
                    handleAccept(notification.id);
                  } else if (notification.type === "group_invite") {
                    handleAcceptGroupInvite(notification.id);
                  }
                }}
                className="px-3 py-1 rounded bg-green-500 text-white hover:bg-green-600 transition"
              >
                Accept
              </button>
              <button
                onClick={() => {
                  if (!notification.id) return;
                  if (notification.type === "follow_request") {
                    handleReject(notification.id);
                  } else if (notification.type === "group_invite") {
                    handleRejectGroupInvite(
                      notification.id,
                      session?.user?.id ?? ""
                    );
                  }
                }}
                className="px-3 py-1 rounded bg-red-500 text-white hover:bg-red-600 transition"
              >
                Reject
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
