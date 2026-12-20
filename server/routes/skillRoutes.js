
import express from "express";

import {
  getAllSkills,
  searchSkills,
  getMySkills,
  addOfferedSkill,
  updateOfferedSkill,
  deleteOfferedSkill,
  addWantedSkill,
  updateWantedSkill,
  deleteWantedSkill,
  getSkillMatches,
} from "../controllers/skillController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllSkills);
router.get("/search", searchSkills);

// Authenticated routes
router.get("/mine", protect, getMySkills);
router.get("/matches", protect, getSkillMatches);

// Skills the user can teach
router.post("/offered", protect, addOfferedSkill);
router.patch("/offered/:index", protect, updateOfferedSkill);
router.delete("/offered/:index", protect, deleteOfferedSkill);

// Skills the user wants to learn
router.post("/wanted", protect, addWantedSkill);
router.patch("/wanted/:index", protect, updateWantedSkill);
router.delete("/wanted/:index", protect, deleteWantedSkill);

export default router;
