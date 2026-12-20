
import Review from "../models/Review.js";
import Exchange from "../models/Exchange.js";
import Notification from "../models/Notification.js";

export const createReview = async (req, res, next) => {
  try {
    const { exchangeId, rating, comment } = req.body;

    if (!exchangeId || !rating) {
      return res.status(400).json({
        success: false,
        message: "Exchange ID and rating are required.",
      });
    }

    if (!Number.isInteger(Number(rating)) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5.",
      });
    }

    const exchange = await Exchange.findById(exchangeId);

    if (!exchange) {
      return res.status(404).json({
        success: false,
        message: "Exchange not found.",
      });
    }

    if (exchange.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "You can review only completed exchanges.",
      });
    }

    const reviewerId = req.user._id.toString();
    const requesterId = exchange.requester.toString();
    const receiverId = exchange.receiver.toString();

    let reviewedUser;

    if (reviewerId === requesterId) {
      reviewedUser = exchange.receiver;
    } else if (reviewerId === receiverId) {
      reviewedUser = exchange.requester;
    } else {
      return res.status(403).json({
        success: false,
        message: "You are not a participant in this exchange.",
      });
    }

    const existingReview = await Review.findOne({
      exchange: exchangeId,
      reviewer: req.user._id,
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this exchange.",
      });
    }

    const review = await Review.create({
      exchange: exchangeId,
      reviewer: req.user._id,
      reviewedUser,
      rating: Number(rating),
      comment,
    });

    const notification = await Notification.create({
      recipient: reviewedUser,
      sender: req.user._id,
      type: "new_review",
      message: `${req.user.name} submitted a review for your completed skill exchange.`,
      relatedId: review._id,
    });

    const io = req.app.get("io");

    if (io) {
      io.to(`user:${reviewedUser}`).emit(
        "new_notification",
        notification
      );
    }

    const populatedReview = await Review.findById(review._id)
      .populate("reviewer", "name avatar")
      .populate("reviewedUser", "name avatar");

    res.status(201).json({
      success: true,
      message: "Review submitted successfully.",
      review: populatedReview,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({
      reviewedUser: req.params.userId,
    })
      .populate("reviewer", "name avatar")
      .populate("exchange", "skillOffered skillRequested")
      .sort({ createdAt: -1 });

    const averageRating =
      reviews.length > 0
        ? reviews.reduce((total, review) => total + review.rating, 0) /
          reviews.length
        : 0;

    res.status(200).json({
      success: true,
      count: reviews.length,
      averageRating: Number(averageRating.toFixed(1)),
      reviews,
    });
  } catch (error) {
    next(error);
  }
};