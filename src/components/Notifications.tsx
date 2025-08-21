"use client";
import { useNotificationContext } from "@/components/NotificationContext";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import clsx from "clsx";

interface Notification {
  id?: number;
  type: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  fromUser?: string;
  requesterId?: number;
  referenceId?: number;
}

export default function NotificationsContainer() {
  const { notifications, unreadCount, updateNotifications } =
    useNotificationContext();
  const [isLoading, setIsLoading] = useState(true);
  const { data: session, status: sessionStatus } = useSession();

  const [fadingNotifications, setFadingNotifications] = useState<Set<number>>(
    new Set()
  );
  const [, setPreviousNotifications] = useState<Notification[]>([]);

  const markAllAsRead = useCallback(async () => {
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
  }, [session?.user?.id, updateNotifications]);

  const prevNotificationsRef = useRef<Notification[]>([])
  // Track notifications that changed from unread to read (new notifications)
  useEffect(() => {
    if (notifications && prevNotificationsRef.current.length > 0) {
      const newlyReadNotifications = notifications.filter((current) => {
        const previous = prevNotificationsRef.current.find((p) => p.id === current.id);
        return previous && !previous.isRead && current.isRead;
      });

      // Add newly read notifications to fading set
      newlyReadNotifications.forEach((notification) => {
        if (notification.id) {
          setFadingNotifications((prev) =>
            new Set(prev).add(notification.id || 0)
          );

          // Remove from fading set after 2 seconds
          setTimeout(() => {
            setFadingNotifications((prev) => {
              const newSet = new Set(prev);
              newSet.delete(notification.id || 0);
              return newSet;
            });
          }, 2000);
        }
      });
    }

    // Update previous notifications
    setPreviousNotifications(notifications || []);
  }, [notifications]);

  // Handle loading state
  useEffect(() => {
    // Set loading to false when we have session data AND notifications have been fetched
    if (sessionStatus !== "loading") {
      // Give a small delay to ensure notifications have been fetched
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 500); // Adjust timeout as needed

      return () => clearTimeout(timer);
    }
  }, [sessionStatus, notifications]);

  useEffect(() => {
    if (!isLoading) {
      markAllAsRead();
    }
  }, [isLoading, markAllAsRead]);

  const hasUnread = unreadCount !== 0

  useEffect(() => {
    if (!isLoading && hasUnread) {
      markAllAsRead()
    }
  }, [isLoading, hasUnread, markAllAsRead])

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
    notificationId: number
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

  const handleAcceptGroupJoinRequest = async (
    notificationId: number,
    requesterId: number,
    groupId: number
  ) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/groups/${groupId}/requests/accept`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-User-ID": session?.user?.id || "",
          },
          body: JSON.stringify({ userId: requesterId }),
        }
      );
      if (response.ok) {
        updateNotifications((prev) =>
          prev.filter((n) => n.id !== notificationId)
        );
      } else {
        const errorText = await response.text();
        console.error("Failed to accept join request:", errorText);
      }
    } catch (error) {
      console.error("Failed to accept group join request", error);
    }
  };

  const handleRejectGroupJoinRequest = async (
    notificationId: number,
    requesterId: number,
    groupId: number
  ) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/groups/${groupId}/requests/reject`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-User-ID": session?.user?.id || "",
          },
          body: JSON.stringify({ userId: requesterId }),
        }
      );
      if (response.ok) {
        updateNotifications((prev) =>
          prev.filter((n) => n.id !== notificationId)
        );
      } else {
        const errorText = await response.text();
        console.error("Failed to reject join request:", errorText);
      }
    } catch (error) {
      console.error("Failed to reject group join request", error);
    }
  };

  const formatNotificationMessage = (notification: Notification) => {
    if (notification.type === "group_event_created") {
      const message = notification.message;
      const eventMatch = message.match(
        /New event (.+?) has been added in group (.+)/
      );

      if (eventMatch) {
        const [, eventName, groupName] = eventMatch;
        return (
          <>
            New event{" "}
            <span className="font-bold text-gray-900">{eventName}</span> has
            been added in group{" "}
            <span className="font-bold text-gray-900">{groupName}</span>
          </>
        );
      }
    } else if (notification.type === "group_invite") {
      const message = notification.message;
      const inviteMatch = message.match(
        /You have been invited to join (.+?)\./
      );

      if (inviteMatch) {
        const [, groupName] = inviteMatch;
        return (
          <>
            You have been invited to join{" "}
            <span className="font-bold text-gray-900">{groupName}</span>.
          </>
        );
      }
    } else if (notification.type === "group_join_request") {
      const message = notification.message;
      const joinRequestMatch = message.match(
        /(.+?) has requested to join your group (.+)/
      );

      if (joinRequestMatch) {
        const [, username, groupName] = joinRequestMatch;
        return (
          <>
            <span className="font-semibold text-gray-900">{username}</span> has
            requested to join your group{" "}
            <span className="font-bold text-gray-900">{groupName}</span>
          </>
        );
      }
    }

    return notification.message;
  };

  if (isLoading || sessionStatus === "loading") {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
        <p className="text-gray-500 text-sm">Loading notifications...</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-3 max-h-[calc(100vh-80px)] overflow-y-auto">
      {(!notifications || notifications.length === 0) && (
        <div className="text-center text-gray-500 py-8">
          <div className="mb-4">
            <svg
              className="w-16 h-16 mx-auto text-gray-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11
       c0-3.07-1.64-5.64-4.5-6.32V4a1.5 1.5 0 00-3 0v.68C7.64
       5.36 6 7.92 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 
       17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
          </div>
          <p className="text-lg font-medium text-gray-600">
            No notifications yet
          </p>
          <p className="text-sm text-gray-500">
            When you get notifications, they&apos;ll appear here
          </p>
        </div>
      )}

      {(notifications ?? []).map((notification, index) => {
        const isCurrentlyFading =
          notification.id && fadingNotifications.has(notification.id);
        return (
          <div
            key={index}
            className={clsx(
              "notification-item p-4 rounded-lg shadow transition-colors",
              "hover:bg-gray-50",
              {
                "flex items-center gap-4":
                  notification.type === "follow_request" ||
                  notification.type === "group_invite" ||
                  notification.type === "group_join_request",
              }
            )}
            style={{
              backgroundColor: isCurrentlyFading
                ? "rgb(239 246 255)" // bg-blue-50 color
                : notification.isRead
                  ? "white"
                  : "rgb(239 246 255)", // bg-blue-50 color
              transition: isCurrentlyFading
                ? "background-color 3s ease-out"
                : "all 0.2s ease-in-out",
            }}
          >
            <div className="flex flex-col gap-1 flex-grow">
              <div className="flex items-center gap-2">
                {(notification.type === "follow_request" ||
                  notification.type === "new_follower" ||
                  notification.type === "accepted_follow_request") && (
                    <span className="font-semibold text-gray-900">
                      {notification.fromUser}
                    </span>
                  )}

                {/* Notification message */}
                <span className="text-gray-600">
                  {formatNotificationMessage(notification)}
                </span>
              </div>

              <time className="text-xs text-gray-500">
                {new Date(notification.timestamp).toLocaleString()}
              </time>
            </div>

            {(notification.type === "follow_request" ||
              notification.type === "group_invite" ||
              notification.type === "group_join_request") && (
                <div className="flex items-center gap-2 mr-4">
                  <button
                    onClick={() => {
                      if (!notification.id) return;
                      if (notification.type === "follow_request") {
                        handleAccept(notification.id);
                      } else if (notification.type === "group_invite") {
                        handleAcceptGroupInvite(notification.id);
                      } else if (notification.type === "group_join_request") {
                        // Add null checks for undefined values
                        const requesterId = notification.requesterId;
                        const groupId = notification.referenceId;

                        if (
                          requesterId === undefined ||
                          requesterId === null ||
                          groupId === undefined ||
                          groupId === null
                        ) {
                          console.error(
                            "Missing requester ID or group ID for join request"
                          );
                          return;
                        }
                        // For group join requests, we need the requester ID and group ID
                        // These should be included in the notification data
                        handleAcceptGroupJoinRequest(
                          notification.id,
                          requesterId, // requester ID
                          groupId // group ID
                        );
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
                          notification.id
                        );
                        // Add null checks for undefined values
                        const requesterId = notification.requesterId;
                        const groupId = notification.referenceId;

                        if (requesterId === undefined || groupId === undefined) {
                          console.error(
                            "Missing requester ID or group ID for join request"
                          );
                          return;
                        }
                        handleRejectGroupJoinRequest(
                          notification.id,
                          requesterId, // requester ID
                          groupId // group ID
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
        );
      })}
    </div>
  );
}
