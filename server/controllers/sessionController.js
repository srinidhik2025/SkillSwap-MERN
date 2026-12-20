
import Session from "../models/Session.js";
import Exchange from "../models/Exchange.js";
import Notification from "../models/Notification.js";

// Create a learning session
export const createSession = async (req, res) => {
  try {
    const {
      exchangeId,
      title,
      description,
      scheduledDate,
      duration,
      meetingLink,
    } = req.body;

    if (
      !exchangeId ||
      typeof title !== "string" ||
      !title.trim() ||
      !scheduledDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Exchange, title and scheduled date are required.",
      });
    }

    const exchange = await Exchange.findById(exchangeId);

    if (!exchange) {
      return res.status(404).json({
        success: false,
        message: "Exchange not found.",
      });
    }

    const userId = String(req.user._id);

    const isParticipant =
      String(exchange.requester) === userId ||
      String(exchange.receiver) === userId;

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: "You are not part of this exchange.",
      });
    }

    if (exchange.status !== "accepted") {
      return res.status(400).json({
        success: false,
        message: "Only accepted exchanges can have sessions.",
      });
    }

    const date = new Date(scheduledDate);

    if (Number.isNaN(date.getTime()) || date <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid future date and time.",
      });
    }

    const sessionDuration = Number(duration || 60);

    if (
      !Number.isInteger(sessionDuration) ||
      sessionDuration < 15 ||
      sessionDuration > 240
    ) {
      return res.status(400).json({
        success: false,
        message: "Duration must be between 15 and 240 minutes.",
      });
    }

    const participant =
      String(exchange.requester) === userId
        ? exchange.receiver
        : exchange.requester;

    const session = await Session.create({
      exchange: exchange._id,
      organizer: req.user._id,
      participant,
      title: title.trim(),
      description: description?.trim() || "",
      scheduledDate: date,
      duration: sessionDuration,
      meetingLink: meetingLink?.trim() || "",
    });

    const notification = await Notification.create({
      recipient: participant,
      sender: req.user._id,
      type: "session_invitation",
      message: `${req.user.name} invited you to a learning session: ${session.title}`,
      relatedId: session._id,
      relatedModel: "Session",
    });

    const io = req.app.get("io");

    if (io) {
      io.to(`user:${participant}`).emit(
        "new_notification",
        notification
      );
    }

    return res.status(201).json({
      success: true,
      message: "Learning session created successfully!",
      session,
    });
  } catch (error) {
    console.error("Create session error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create learning session.",
    });
  }
};

// Get sessions belonging to the logged-in user
export const getMySessions = async (req, res) => {
  try {
    const sessions = await Session.find({
      $or: [
        { organizer: req.user._id },
        { participant: req.user._id },
      ],
    })
      .populate("organizer", "name avatar")
      .populate("participant", "name avatar")
      .populate("exchange", "skillOffered skillRequested status")
      .sort({ scheduledDate: 1 });

    return res.status(200).json({
      success: true,
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    console.error("Get sessions error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch sessions.",
    });
  }
};

// Update session status
export const updateSessionStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "accepted",
      "rejected",
      "completed",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid session status.",
      });
    }

    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found.",
      });
    }

    const userId = String(req.user._id);

    const isOrganizer = String(session.organizer) === userId;
    const isParticipant = String(session.participant) === userId;

    if (!isOrganizer && !isParticipant) {
      return res.status(403).json({
        success: false,
        message: "You are not part of this session.",
      });
    }

    // Only the invited participant can accept or reject.
    if (status === "accepted" || status === "rejected") {
      if (!isParticipant || session.status !== "pending") {
        return res.status(403).json({
          success: false,
          message: "Only the invited participant can accept or reject a pending session.",
        });
      }
    }

    // Only accepted sessions can be completed.
    if (status === "completed" && session.status !== "accepted") {
      return res.status(400).json({
        success: false,
        message: "Only accepted sessions can be completed.",
      });
    }

    // Cancellation is allowed only for pending or accepted sessions.
    if (
      status === "cancelled" &&
      !["pending", "accepted"].includes(session.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "This session cannot be cancelled.",
      });
    }

    // Prevent changes to rejected, completed or cancelled sessions.
    if (
      ["rejected", "completed", "cancelled"].includes(session.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "This session is already closed.",
      });
    }

    session.status = status;
    await session.save();

    const recipient = isOrganizer
      ? session.participant
      : session.organizer;

    const notification = await Notification.create({
      recipient,
      sender: req.user._id,
      type: "session_update",
      message: `${req.user.name} updated the session "${session.title}" to ${status}.`,
      relatedId: session._id,
      relatedModel: "Session",
    });

    const io = req.app.get("io");

    if (io) {
      io.to(`user:${recipient}`).emit(
        "new_notification",
        notification
      );
    }

    return res.status(200).json({
      success: true,
      message: `Session ${status} successfully.`,
      session,
    });
  } catch (error) {
    console.error("Update session error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update session.",
    });
  }
};
