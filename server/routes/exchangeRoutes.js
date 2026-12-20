
import express from "express";

import {
  createExchange,
  getMyExchanges,
  updateExchangeStatus,
} from "../controllers/exchangeController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", createExchange);
router.get("/my", getMyExchanges);
router.patch("/:id/status", updateExchangeStatus);

export default router;
