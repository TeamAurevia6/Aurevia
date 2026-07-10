import dns from "dns";
import dotenv from "dotenv";
dotenv.config();

if (process.env.CUSTOM_DNS === "true") {
  dns.setServers(["1.1.1.1", "1.0.0.1"]);
}

import http from "http";
import { Server } from "socket.io";
import connectDB from "./src/config/database.js";
import app from "./src/app.js";
import { initSocket } from "./src/socket/index.js";
import { onlineUsers } from "./src/socket/presence.socket.js";
import { startScheduler } from "./src/services/scheduler.js";

const PORT = process.env.PORT || 8000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [
      CLIENT_URL,
      "http://localhost:5173",
      "http://localhost:5174",
      "http://localhost:5175",
      "http://localhost:3000",
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  },
  maxHttpBufferSize: 100 * 1024 * 1024,
});

// Store references in app context
app.set("socketio", io);
app.set("onlineUsers", onlineUsers);
app.set("socketUsers", onlineUsers);

// Initialize Socket.io Event Handlers
initSocket(io, app);

// Boot database & server
connectDB()
  .then(async () => {
    // Start background task scheduler
    startScheduler(io);

    server.listen(PORT, () => {
      console.log(
        `\n🚀 Aurevia Unified Backend Server running on port ${PORT}`,
      );
      console.log(`📡 Socket.io ready for connections`);
      console.log(`⏰ Scheduler loaded and running tasks\n`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
