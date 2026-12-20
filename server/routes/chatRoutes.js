
import express from "express";

import {
  getMyChats,
  getChatMessages,
  sendChatMessage,
} from "../controllers/chatController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All chat routes require authentication
router.use(protect);

// Get all accepted conversations
router.get("/", getMyChats);

// Get messages from one conversation
router.get("/:exchangeId/messages", getChatMessages);

// Send a message
router.post("/:exchangeId/messages", sendChatMessage);

export default router;
