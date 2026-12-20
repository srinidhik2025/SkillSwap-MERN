
import dotenv from "dotenv";
dotenv.config();

import { createServer } from "http";
import { Server } from "socket.io";

import app from "./app.js";
import connectDB from "./config/db.js";
import { socketAuth } from "./middleware/socketAuth.js";
import { registerNotificationSocket } from "./sockets/notificationSocket.js";

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await connectDB();

    const httpServer = createServer(app);

    const io = new Server(httpServer, {
      cors: {
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        methods: ["GET", "POST"],
        credentials: true,
      },
    });

    // Authenticate every Socket.IO connection
    io.use(socketAuth);

    // Register authenticated users in notification rooms
    registerNotificationSocket(io);

    app.set("io", io);

    httpServer.listen(PORT, () => {
      console.log(`SkillSwap Backend running at http://localhost:${PORT}`);
      console.log("Socket.IO notification server initialized");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();