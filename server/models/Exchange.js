
import mongoose from "mongoose";

const exchangeSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    skillOffered: {
      type: String,
      required: true,
      trim: true,
    },
    skillRequested: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "completed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

// Prevent users from requesting an exchange with themselves
exchangeSchema.pre("validate", function () {
  if (this.requester && this.receiver &&
      this.requester.toString() === this.receiver.toString()) {
    this.invalidate("receiver", "You cannot exchange skills with yourself.");
  }
});

const Exchange = mongoose.model("Exchange", exchangeSchema);

export default Exchange;
