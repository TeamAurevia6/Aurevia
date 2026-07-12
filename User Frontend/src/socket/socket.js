import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;

let socket = null;

export const initSocket = (userId) => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: true,
      transports: ["websocket"],
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });
    
    socket.on("connect", () => {
      console.log("Socket connected successfully with ID:", socket.id);
      socket.emit("join", userId);
      socket.emit("user_online", userId);
    });

    socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
    });
  } else {
    if (!socket.connected) {
      socket.connect();
    }
    socket.emit("join", userId);
    socket.emit("user_online", userId);
  }
  
  return socket;
};

export const getSocket = () => {
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log("Socket disconnected manually.");
  }
};
