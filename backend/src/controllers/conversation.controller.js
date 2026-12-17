import {
  createConversation,
  getConversations,
  getConversationById,
  renameConversation,
  archiveConversation,
  updateMessageFeedback,
} from "../services/conversation.service.js";

import { syncChatFeedback } from "../services/chatLog.service.js";

import mongoose from "mongoose";

const handleError = (res, error) => {
  console.error("Conversation Error:", error.name);

  const validationErrors = [
    "Invalid session",
    "Invalid conversation ID",
    "Invalid message ID",
    "Invalid feedback",
    "Title must contain 1–100 characters",
  ];

  if (validationErrors.includes(error.message)) {
    return res.status(400).json({
      success: false,
      error: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    error: "Unable to process conversation",
  });
};

export const createNewConversation = async (req, res) => {
  try {
    const sessionId = req.chatSessionId;

    const conversation = await createConversation(sessionId);

    return res.status(201).json({
      success: true,
      message: "Conversation created successfully",
      conversation,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const fetchConversations = async (req, res) => {
  try {
    const sessionId = req.chatSessionId;

    const { page = 1, limit = 20 } = req.query;

    const result = await getConversations(sessionId, page, limit);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const fetchConversationById = async (req, res) => {
  try {
    const sessionId = req.chatSessionId;
    const { conversationId } = req.params;

    const conversation = await getConversationById(conversationId, sessionId);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: "Conversation not found",
      });
    }

    return res.status(200).json({
      success: true,
      conversation,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateConversationTitle = async (req, res) => {
  try {
    const sessionId = req.chatSessionId;
    const { conversationId } = req.params;
    const { title } = req.body || {};

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        error: "Conversation title is required",
      });
    }

    const conversation = await renameConversation(
      conversationId,
      sessionId,
      title,
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: "Conversation not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Conversation renamed successfully",
      conversation,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const archiveChat = async (req, res) => {
  try {
    const sessionId = req.chatSessionId;
    const { conversationId } = req.params;

    const conversation = await archiveConversation(conversationId, sessionId);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: "Conversation not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Conversation archived successfully",
      conversation,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const submitFeedback = async (req, res) => {
  try {
    const sessionId = req.chatSessionId;

    const { conversationId, messageId } = req.params;

    const { feedback } = req.body || {};

    if (
      !mongoose.isObjectIdOrHexString(conversationId) ||
      !mongoose.isObjectIdOrHexString(messageId)
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid conversation or message ID",
      });
    }

    if (!["positive", "negative", null].includes(feedback)) {
      return res.status(400).json({
        success: false,
        error: "Invalid feedback value",
      });
    }

    const conversation = await updateMessageFeedback({
      conversationId,
      sessionId,
      messageId,
      feedback,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: "Conversation or message not found",
      });
    }

    await syncChatFeedback({
      conversationId,
      messageId,
      sessionId,
      feedback,
    });

    return res.status(200).json({
      success: true,
      message: "Feedback updated successfully",
      messageId,
      feedback,
    });
  } catch (error) {
    return handleError(res, error);
  }
};
