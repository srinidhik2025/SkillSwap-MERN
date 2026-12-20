
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const socketAuth = async (socket, next) => {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.cookie
        ?.split(";")
        .find((cookie) => cookie.trim().startsWith("pw_token="))
        ?.split("=")
        .slice(1)
        .join("=");

    if (!token) {
      return next(new Error("Authentication required."));
    }

    const decoded = jwt.verify(
      decodeURIComponent(token),
      process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.id).select("_id");

    if (!user) {
      return next(new Error("User not found."));
    }

    socket.userId = user._id.toString();

    next();
  } catch (error) {
    next(new Error("Invalid or expired authentication token."));
  }
};