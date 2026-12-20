
import { io } from "socket.io-client";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const SOCKET_URL = API_URL.replace(/\/api\/?$/, "");

let notificationSocket = null;

export const connectNotificationSocket = () => {
  if (notificationSocket?.connected) {
    return notificationSocket;
  }

  if (notificationSocket) {
    notificationSocket.disconnect();
  }

  notificationSocket = io(SOCKET_URL, {
    withCredentials: true,
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 5,
  });

  notificationSocket.on("connect", () => {
    console.log(
      "Notification socket connected:",
      notificationSocket.id
    );
  });

  notificationSocket.on("connect_error", (error) => {
    console.error("Notification socket error:", error.message);
  });

  notificationSocket.on("disconnect", (reason) => {
    console.log("Notification socket disconnected:", reason);
  });

  return notificationSocket;
};

export const getNotificationSocket = () => notificationSocket;

export const disconnectNotificationSocket = () => {
  if (notificationSocket) {
    notificationSocket.disconnect();
    notificationSocket = null;
  }
};
