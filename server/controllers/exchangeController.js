
import Exchange from "../models/Exchange.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";

const createNotification = async ({
  recipient,
  sender,
  type,
  message,
  relatedId,
  req,
}) => {
  const notification = await Notification.create({
    recipient,
    sender,
    type,
    message,
    relatedId,
  });

  const io = req.app.get("io");

  if (io) {
    io.to(`user:${recipient}`).emit("new_notification", notification);
  }

  return notification;
};

// Create exchange request
export const createExchange = async (req, res, next) => {
  try {
    const { receiver, skillOffered, skillRequested, message } = req.body;

    if (!receiver || !skillOffered || !skillRequested) {
      return res.status(400).json({
        success: false,
        message: "Receiver and both skills are required.",
      });
    }

    if (receiver.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot create an exchange with yourself.",
      });
    }

    const receiverUser = await User.findById(receiver);

    if (!receiverUser) {
      return res.status(404).json({
        success: false,
        message: "Receiver not found.",
      });
    }

    if (!receiverUser.skillsOffered.includes(skillRequested)) {
      return res.status(400).json({
        success: false,
        message: "Receiver does not offer the requested skill.",
      });
    }

    if (!req.user.skillsOffered.includes(skillOffered)) {
      return res.status(400).json({
        success: false,
        message: "You do not offer the selected skill.",
      });
    }

    const existingExchange = await Exchange.findOne({
      requester: req.user._id,
      receiver,
      status: "pending",
    });

    if (existingExchange) {
      return res.status(409).json({
        success: false,
        message: "A pending exchange request already exists.",
      });
    }

    const exchange = await Exchange.create({
      requester: req.user._id,
      receiver,
      skillOffered,
      skillRequested,
      message,
    });

    await createNotification({
      recipient: receiver,
      sender: req.user._id,
      type: "exchange_request",
      message: `${req.user.name} sent you a skill exchange request.`,
      relatedId: exchange._id,
      req,
    });

    const populatedExchange = await Exchange.findById(exchange._id)
      .populate("requester", "name email avatar")
      .populate("receiver", "name email avatar");

    res.status(201).json({
      success: true,
      message: "Exchange request created successfully.",
      exchange: populatedExchange,
    });
  } catch (error) {
    next(error);
  }
};

// Get sent and received exchange requests
export const getMyExchanges = async (req, res, next) => {
  try {
    const exchanges = await Exchange.find({
      $or: [
        { requester: req.user._id },
        { receiver: req.user._id },
      ],
    })
      .populate("requester", "name email avatar")
      .populate("receiver", "name email avatar")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: exchanges.length,
      exchanges,
    });
  } catch (error) {
    next(error);
  }
};

// Update exchange status
export const updateExchangeStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["accepted", "rejected", "completed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid exchange status.",
      });
    }

    const exchange = await Exchange.findById(req.params.id);

    if (!exchange) {
      return res.status(404).json({
        success: false,
        message: "Exchange not found.",
      });
    }

    const userId = req.user._id.toString();
    const requesterId = exchange.requester.toString();
    const receiverId = exchange.receiver.toString();

    const isRequester = userId === requesterId;
    const isReceiver = userId === receiverId;

    if (!isRequester && !isReceiver) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this exchange.",
      });
    }

    if (status === "accepted" || status === "rejected") {
      if (!isReceiver || exchange.status !== "pending") {
        return res.status(403).json({
          success: false,
          message: "Only the receiver can accept or reject a pending request.",
        });
      }
    }

    if (status === "completed") {
      if (exchange.status !== "accepted") {
        return res.status(400).json({
          success: false,
          message: "Only accepted exchanges can be completed.",
        });
      }
    }

    exchange.status = status;
    await exchange.save();

    let recipient;
    let type;
    let message;

    if (status === "accepted") {
      recipient = exchange.requester;
      type = "exchange_accepted";
      message = `${req.user.name} accepted your skill exchange request.`;
    } else if (status === "rejected") {
      recipient = exchange.requester;
      type = "exchange_rejected";
      message = `${req.user.name} rejected your skill exchange request.`;
    } else {
      recipient = isRequester ? exchange.receiver : exchange.requester;
      type = "exchange_completed";
      message = `${req.user.name} marked your skill exchange as completed.`;
    }

    await createNotification({
      recipient,
      sender: req.user._id,
      type,
      message,
      relatedId: exchange._id,
      req,
    });

    const populatedExchange = await Exchange.findById(exchange._id)
      .populate("requester", "name email avatar")
      .populate("receiver", "name email avatar");

    res.status(200).json({
      success: true,
      message: `Exchange ${status} successfully.`,
      exchange: populatedExchange,
    });
  } catch (error) {
    next(error);
  }
};