
import User from "../models/User.js";
import cloudinary from "../config/cloudinary.js";

// Get user profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get profile error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to fetch profile.",
    });
  }
};

// Update user profile
export const updateProfile = async (req, res) => {
  try {
    const { name, bio, avatar, skillsOffered, skillsWanted } = req.body;

    const updates = {};

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        name.trim().length < 2 ||
        name.trim().length > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Name must be between 2 and 50 characters.",
        });
      }

      updates.name = name.trim();
    }

    if (bio !== undefined) {
      if (typeof bio !== "string" || bio.length > 500) {
        return res.status(400).json({
          success: false,
          message: "Bio must not exceed 500 characters.",
        });
      }

      updates.bio = bio.trim();
    }

    if (avatar !== undefined) updates.avatar = avatar;

    if (skillsOffered !== undefined) {
      if (!Array.isArray(skillsOffered)) {
        return res.status(400).json({
          success: false,
          message: "Skills offered must be an array.",
        });
      }

      updates.skillsOffered = skillsOffered;
    }

    if (skillsWanted !== undefined) {
      if (!Array.isArray(skillsWanted)) {
        return res.status(400).json({
          success: false,
          message: "Skills wanted must be an array.",
        });
      }

      updates.skillsWanted = skillsWanted;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully!",
      user,
    });
  } catch (error) {
    console.error("Update profile error:", error.message);

    res.status(500).json({
      success: false,
      message: "Profile update failed.",
    });
  }
};

// Upload profile avatar to Cloudinary
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image.",
      });
    }

    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "skillswap/profile-images",
          resource_type: "image",
          transformation: [
            { width: 500, height: 500, crop: "limit" },
          ],
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      uploadStream.end(req.file.buffer);
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { avatar: uploadResult.secure_url } },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile picture uploaded successfully!",
      avatar: user.avatar,
      user,
    });
  } catch (error) {
    console.error("Avatar upload error:", error.message);

    res.status(500).json({
      success: false,
      message: "Profile picture upload failed.",
    });
  }
};
