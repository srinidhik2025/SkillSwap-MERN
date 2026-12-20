
import Notification from "../models/Notification.js";

// Get logged-in user's notifications with Exchange and Session details
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user._id,
    })
      .populate("sender", "name avatar")
      .populate("relatedId")
      .sort({ createdAt: -1 })
      .limit(50);

    // Populate the appropriate user details for each notification
    await Promise.all(
      notifications.map(async (notification) => {
        if (!notification.relatedId) return;

        if (notification.relatedModel === "Exchange") {
          await notification.relatedId.populate([
            { path: "requester", select: "name avatar" },
            { path: "receiver", select: "name avatar" },
          ]);
        }

        if (notification.relatedModel === "Session") {
          await notification.relatedId.populate([
            { path: "organizer", select: "name avatar" },
            { path: "participant", select: "name avatar" },
            { path: "exchange" },
          ]);
        }
      })
    );

    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false,
    });

    res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      notifications,
    });
  } catch (error) {
    console.error("Get notifications error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch notifications.",
    });
  }
};

// Mark one notification as read
export const markNotificationAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        recipient: req.user._id,
      },
      { isRead: true },
      { new: true }
    ).populate("sender", "name avatar");

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      notification,
    });
  } catch (error) {
    console.error("Mark notification error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update notification.",
    });
  }
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        recipient: req.user._id,
        isRead: false,
      },
      { isRead: true }
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
    });
  } catch (error) {
    console.error("Mark all notifications error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update notifications.",
    });
  }
};

// Delete one notification
export const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      recipient: req.user._id,
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification deleted successfully.",
    });
  } catch (error) {
    console.error("Delete notification error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to delete notification.",
    });
  }
};
