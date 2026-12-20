
import Exchange from "../models/Exchange.js";
import Message from "../models/Message.js";

// Check whether the logged-in user belongs to an accepted exchange
const getAcceptedExchange = async (exchangeId, userId) => {
  return Exchange.findOne({
    _id: exchangeId,
    status: "accepted",
    $or: [
      { requester: userId },
      { receiver: userId },
    ],
  });
};

// Get all accepted conversations for the logged-in user
export const getMyChats = async (req, res, next) => {
  try {
    const exchanges = await Exchange.find({
      status: "accepted",
      $or: [
        { requester: req.user._id },
        { receiver: req.user._id },
      ],
    })
      .populate("requester", "name avatar")
      .populate("receiver", "name avatar")
      .sort({ updatedAt: -1 });

    const chats = await Promise.all(
      exchanges.map(async (exchange) => {
        const lastMessage = await Message.findOne({
          exchange: exchange._id,
        })
          .populate("sender", "name avatar")
          .sort({ createdAt: -1 });

        const unreadCount = await Message.countDocuments({
          exchange: exchange._id,
          receiver: req.user._id,
          readAt: null,
        });

        return {
          exchange,
          lastMessage,
          unreadCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: chats.length,
      chats,
    });
  } catch (error) {
    next(error);
  }
};

// Get messages from one accepted exchange
export const getChatMessages = async (req, res, next) => {
  try {
    const exchange = await getAcceptedExchange(
      req.params.exchangeId,
      req.user._id
    );

    if (!exchange) {
      return res.status(403).json({
        success: false,
        message: "Chat is available only to members of accepted exchanges.",
      });
    }

    const messages = await Message.find({
      exchange: exchange._id,
    })
      .populate("sender", "name avatar")
      .populate("receiver", "name avatar")
      .sort({ createdAt: 1 });

    // Mark messages received by the logged-in user as read
    await Message.updateMany(
      {
        exchange: exchange._id,
        receiver: req.user._id,
        readAt: null,
      },
      {
        $set: { readAt: new Date() },
      }
    );

    res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    next(error);
  }
};

// Send a message in an accepted exchange
export const sendChatMessage = async (req, res, next) => {
  try {
    const { content } = req.body;

    if (typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message content is required.",
      });
    }

    if (content.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 2000 characters.",
      });
    }

    const exchange = await getAcceptedExchange(
      req.params.exchangeId,
      req.user._id
    );

    if (!exchange) {
      return res.status(403).json({
        success: false,
        message: "You cannot send messages in this exchange.",
      });
    }

    const senderId = req.user._id.toString();

    const receiverId =
      exchange.requester.toString() === senderId
        ? exchange.receiver
        : exchange.requester;

    const message = await Message.create({
      exchange: exchange._id,
      sender: req.user._id,
      receiver: receiverId,
      content: content.trim(),
    });

    const populatedMessage = await Message.findById(message._id)
      .populate("sender", "name avatar")
      .populate("receiver", "name avatar");

    // Notify the other participant through the existing Socket.IO server
    const io = req.app.get("io");

    if (io) {
      io.to(`user:${receiverId}`).emit(
        "new_message",
        populatedMessage
      );
    }

    res.status(201).json({
      success: true,
      message: "Message sent successfully.",
      chatMessage: populatedMessage,
    });
  } catch (error) {
    next(error);
  }
};
