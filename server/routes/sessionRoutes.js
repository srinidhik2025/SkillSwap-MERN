
import express from "express";

import {
  createSession,
  getMySessions,
  updateSessionStatus,
} from "../controllers/sessionController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", createSession);
router.get("/my", getMySessions);
router.patch("/:id/status", updateSessionStatus);

export default router;
