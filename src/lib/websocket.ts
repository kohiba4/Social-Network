// This file manages a WebSocket connection for real-time updates in a web application.
let socket: WebSocket | null = null;

export function initSocket(userId: number): WebSocket {
  if (socket && socket.readyState === WebSocket.OPEN) return socket;

  socket = new WebSocket(`ws://localhost:8080/ws?userId=${userId}`);

  socket.onopen = () => {
    console.log("✅ WebSocket connected");
  };

  socket.onclose = () => {
    console.log("❌ WebSocket disconnected");
  };

  socket.onerror = (err) => {
    console.error("WebSocket error:", err);
  };

  return socket;
}

export function getSocket(): WebSocket | null {
  return socket;
}
