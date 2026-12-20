
import User from "../models/User.js";

// Helper: validate skill input
const validateSkill = (skill) => {
  return (
    typeof skill === "string" &&
    skill.trim().length >= 2 &&
    skill.trim().length <= 80
  );
};

// Helper: check duplicate skills
const hasDuplicate = (skills, newSkill, excludeIndex = -1) => {
  return skills.some(
    (skill, index) =>
      index !== excludeIndex &&
      skill.toLowerCase() === newSkill.trim().toLowerCase()
  );
};

// Get all available skills
export const getAllSkills = async (req, res) => {
  try {
    const users = await User.find()
      .select("name email bio avatar skillsOffered");

    const skills = users.flatMap((user) =>
      user.skillsOffered.map((skill) => ({
        userId: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        skill,
      }))
    );

    res.status(200).json({
      success: true,
      count: skills.length,
      skills,
    });
  } catch (error) {
    console.error("Get skills error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch skills.",
    });
  }
};

// Search skills by keyword
export const searchSkills = async (req, res) => {
  try {
    const keyword = req.query.keyword?.trim();

    if (!keyword) {
      return res.status(400).json({
        success: false,
        message: "Please provide a search keyword.",
      });
    }

    const users = await User.find({
      skillsOffered: {
        $regex: keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      },
    }).select("name email bio avatar skillsOffered");

    const skills = users.flatMap((user) =>
      user.skillsOffered
        .filter((skill) =>
          skill.toLowerCase().includes(keyword.toLowerCase())
        )
        .map((skill) => ({
          userId: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          bio: user.bio,
          skill,
        }))
    );

    res.status(200).json({
      success: true,
      count: skills.length,
      skills,
    });
  } catch (error) {
    console.error("Search skills error:", error.message);

    res.status(500).json({
      success: false,
      message: "Skill search failed.",
    });
  }
};

// Get logged-in user's skills
export const getMySkills = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      skillsOffered: req.user.skillsOffered,
      skillsWanted: req.user.skillsWanted,
    });
  } catch (error) {
    console.error("Get my skills error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch your skills.",
    });
  }
};

// Add a skill
const addSkill = async (req, res, field) => {
  try {
    const { skill } = req.body;

    if (!validateSkill(skill)) {
      return res.status(400).json({
        success: false,
        message: "Skill must contain between 2 and 80 characters.",
      });
    }

    const cleanedSkill = skill.trim();
    const skills = req.user[field];

    if (hasDuplicate(skills, cleanedSkill)) {
      return res.status(409).json({
        success: false,
        message: "This skill already exists in your list.",
      });
    }

    skills.push(cleanedSkill);
    await req.user.save();

    res.status(201).json({
      success: true,
      message: "Skill added successfully.",
      skills: req.user[field],
    });
  } catch (error) {
    console.error("Add skill error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to add skill.",
    });
  }
};

// Update a skill
const updateSkill = async (req, res, field) => {
  try {
    const index = Number(req.params.index);
    const { skill } = req.body;
    const skills = req.user[field];

    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= skills.length
    ) {
      return res.status(404).json({
        success: false,
        message: "Skill not found.",
      });
    }

    if (!validateSkill(skill)) {
      return res.status(400).json({
        success: false,
        message: "Skill must contain between 2 and 80 characters.",
      });
    }

    const cleanedSkill = skill.trim();

    if (hasDuplicate(skills, cleanedSkill, index)) {
      return res.status(409).json({
        success: false,
        message: "This skill already exists in your list.",
      });
    }

    skills[index] = cleanedSkill;
    await req.user.save();

    res.status(200).json({
      success: true,
      message: "Skill updated successfully.",
      skills: req.user[field],
    });
  } catch (error) {
    console.error("Update skill error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update skill.",
    });
  }
};

// Delete a skill
const deleteSkill = async (req, res, field) => {
  try {
    const index = Number(req.params.index);
    const skills = req.user[field];

    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= skills.length
    ) {
      return res.status(404).json({
        success: false,
        message: "Skill not found.",
      });
    }

    skills.splice(index, 1);
    await req.user.save();

    res.status(200).json({
      success: true,
      message: "Skill deleted successfully.",
      skills: req.user[field],
    });
  } catch (error) {
    console.error("Delete skill error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to delete skill.",
    });
  }
};

// Offered skills
export const addOfferedSkill = (req, res) =>
  addSkill(req, res, "skillsOffered");

export const updateOfferedSkill = (req, res) =>
  updateSkill(req, res, "skillsOffered");

export const deleteOfferedSkill = (req, res) =>
  deleteSkill(req, res, "skillsOffered");

// Wanted skills
export const addWantedSkill = (req, res) =>
  addSkill(req, res, "skillsWanted");

export const updateWantedSkill = (req, res) =>
  updateSkill(req, res, "skillsWanted");

export const deleteWantedSkill = (req, res) =>
  deleteSkill(req, res, "skillsWanted");

// Get personalized peer skill matches
export const getSkillMatches = async (req, res) => {
  try {
    const currentUser = req.user;

    const wantedSkills = (currentUser.skillsWanted || [])
      .map((skill) => skill.trim().toLowerCase())
      .filter(Boolean);

    if (wantedSkills.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Add skills you want to learn to discover matching peers.",
        count: 0,
        matches: [],
      });
    }

    // Find other members who offer skills
    const users = await User.find({
      _id: { $ne: currentUser._id },
      skillsOffered: { $exists: true, $ne: [] },
      role: "user",
    }).select("name bio avatar skillsOffered skillsWanted");

    // Compare skills without case sensitivity
    const matches = users
      .map((user) => {
        const matchingSkills = user.skillsOffered.filter((skill) =>
          wantedSkills.includes(skill.trim().toLowerCase())
        );

        const matchPercentage = Math.round(
          (matchingSkills.length / wantedSkills.length) * 100
        );

        return {
          userId: user._id,
          name: user.name,
          bio: user.bio,
          avatar: user.avatar,
          skillsOffered: user.skillsOffered,
          skillsWanted: user.skillsWanted,
          matchingSkills,
          matchCount: matchingSkills.length,
          matchPercentage,
        };
      })
      .filter((user) => user.matchCount > 0)
      .sort((a, b) => b.matchCount - a.matchCount);

    return res.status(200).json({
      success: true,
      count: matches.length,
      matches,
    });
  } catch (error) {
    console.error("Peer matching error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to find matching peers.",
    });
  }
};
