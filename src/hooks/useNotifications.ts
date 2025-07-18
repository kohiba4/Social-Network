import { useState, useEffect } from "react";

interface NotificationEvent {
  type: "follow_request" | "new_follower" | "unfollow";
  message: string;
  fromUser: string;
  toUser: number;
  timestamp: string;
}

// export function useNotifications(userId: string | undefined) {
//   const [notifications, setNotifications] = useState<NotificationEvent[]>([]);
// const headers = new Headers();
// headers.append('X-User-ID', userId ? userId : '');

//   useEffect(() => {
//     if (!userId) {
//         console.log('No user ID provided');
//         return;
//     }
//         console.log('Creating EventSource connection for user:', userId);

//     const eventSource = new EventSource(
//       `http://localhost:8080/api/notifications/stream`,
//       {
//         withCredentials: true,
//       }
//     );

//     eventSource.onopen = () => {
//         console.log('SSE Connection opened successfully');
//     };

//     eventSource.onmessage = (event) => {
//     try {
//         const notification = JSON.parse(event.data) as NotificationEvent;
//         setNotifications(prev => [notification, ...prev]);
//       } catch (error) {
//         console.error('Error parsing notification:', error);
//       }
//     };

//     eventSource.onerror = (error) => {
//       console.error("SSE Error:", error);
//     console.log('Connection state:', eventSource.readyState);
//       eventSource.close();
//     };

//     return () => {
//                 console.log('Closing SSE connection');
//       eventSource.close();
//     };
//   }, [userId]);

//   return notifications;
// }

export function useNotifications(userId: string | undefined) {
    const [notifications, setNotifications] = useState<NotificationEvent[]>([]);

    useEffect(() => {
        if (!userId) {
            console.log('No user ID provided');
            return;
        }

        console.log('Creating EventSource connection for user:', userId);

        const url = new URL('http://localhost:8080/api/notifications/stream');
        url.searchParams.append('userId', userId);

        const eventSource = new EventSource(url.toString(), {
            withCredentials: true
        });

        let retryCount = 0;
        const maxRetries = 3;

        eventSource.onopen = () => {
            console.log('SSE Connection opened successfully');
            retryCount = 0;
        };

        eventSource.onmessage = (event) => {
            console.log('Received message:', event.data);
            try {
                const notification = JSON.parse(event.data) as NotificationEvent;
                setNotifications(prev => [notification, ...prev]);
            } catch (error) {
                console.error('Error parsing notification:', error);
            }
        };

        eventSource.onerror = (error) => {
            console.error("SSE Error:", error);
            console.log('Connection state:', eventSource.readyState);
            
            if (retryCount < maxRetries) {
                retryCount++;
                console.log(`Retrying connection (${retryCount}/${maxRetries})...`);
            } else {
                console.log('Max retries reached, closing connection');
                eventSource.close();
            }
        };

        return () => {
            console.log('Cleaning up SSE connection');
            eventSource.close();
        };
    }, [userId]);

    return notifications;
}