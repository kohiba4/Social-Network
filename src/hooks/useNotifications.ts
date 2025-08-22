import { useState, useEffect } from "react";
import { NotificationEvent } from "@/lib/api";

// Establishes SSE connection & fetches notifications
// handles specific notification types
export function useNotifications(userId: string | undefined) {
  const [notifications, setNotifications] = useState<NotificationEvent[]>([]);

  // Fetch notification history
  useEffect(() => {
    if (!userId) {
      console.log("No user ID provided");
      return;
    }

    const fetchNotificationHistory = async () => {
      try {
        const url = new URL("http://localhost:8080/api/notifications");
      url.searchParams.append("userId", userId);

      const response = await fetch(url.toString(), {
        credentials: "include", // keep cookies for NextAuth
      });
        if (response.ok) {
          const data = await response.json();
          setNotifications(data);
        }
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    };

    fetchNotificationHistory();
  }, [userId]);

  // SSE connection
  useEffect(() => {
    if (!userId) return;

    console.log("Creating EventSource connection for user:", userId);

    const url = new URL("http://localhost:8080/api/notifications/stream");
    url.searchParams.append("userId", userId);

    const eventSource = new EventSource(url.toString(), {
      withCredentials: true,
    });

    let retryCount = 0;
    const maxRetries = 3;

    eventSource.onopen = () => {
      console.log("SSE Connection opened successfully");
      retryCount = 0;
    };

    eventSource.onmessage = (event) => {
      console.log("Received message:", event.data);
      try {
        const data = JSON.parse(event.data);

        // Handle notification removal
        if (data.type === "notification_removed") {
          console.log("Removing notification:", data);
          // console.log("Current toUser: ", data.toUser);
          setNotifications((prev) =>
            (prev || []).filter(
              (n) =>
                !(
                  n.toUser === data.toUser &&
                  (n.type === "new_follower" ||
                    n.type === "follow_request" ||
                    n.type === "accepted_follow_request" ||
                    n.type === "group_invite" ||
                  n.type === "group_join_request")
                ),
            ),
          );
        } else {
          // Handle new notification
          setNotifications((prev) => [data, ...(prev || [])]);
        }
      } catch (error) {
        console.error("Error parsing notification:", error);
      }
    };

    eventSource.onerror = (error) => {
      console.error("SSE Error:", error);
      console.log("Connection state:", eventSource.readyState);

      if (retryCount < maxRetries) {
        retryCount++;
        console.log(`Retrying connection (${retryCount}/${maxRetries})...`);
      } else {
        console.log("Max retries reached, closing connection");
        eventSource.close();
      }
    };

    return () => {
      console.log("Cleaning up SSE connection");
      eventSource.close();
    };
  }, [userId]);

  return {
    notifications,
    updateNotifications: setNotifications,
  };
}
