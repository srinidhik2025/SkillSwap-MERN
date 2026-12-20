import express from "express";

import {
  createReview,
  getUserReviews,
} from "../controllers/reviewController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Submit a review (login required)
router.post("/", protect, createReview);

// View reviews of a user
router.get("/user/:userId", getUserReviews);

export default router;