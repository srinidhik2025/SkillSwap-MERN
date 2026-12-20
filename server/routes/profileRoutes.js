
import express from "express";

import {
  getProfile,
  updateProfile,
  uploadAvatar,
} from "../controllers/profileController.js";

import { protect } from "../middleware/authMiddleware.js";
import avatarUpload from "../middleware/avatarUpload.js";

const router = express.Router();

router.get("/", protect, getProfile);

router.put("/", protect, updateProfile);

router.post(
  "/avatar",
  protect,
  avatarUpload.single("avatar"),
  uploadAvatar
);

export default router;
