import mongoose from "mongoose";

export const validateChat = (req, res, next) => {
  const { message, conversationId } = req.body || {};

  if (typeof message !== "string") {
    return res.status(400).json({
      success: false,
      error: "Message must be a string.",
    });
  }

  const cleanedMessage = message.trim();

  if (!cleanedMessage) {
    return res.status(400).json({
      success: false,
      error: "Message cannot be empty.",
    });
  }

  if (cleanedMessage.length > 1500) {
    return res.status(400).json({
      success: false,
      error: "Message cannot exceed 1500 characters.",
    });
  }

  if (
    conversationId !== undefined &&
    conversationId !== null &&
    (typeof conversationId !== "string" ||
      !mongoose.isObjectIdOrHexString(conversationId))
  ) {
    return res.status(400).json({
      success: false,
      error: "Invalid conversation ID.",
    });
  }

  req.body.message = cleanedMessage;

  next();
};
