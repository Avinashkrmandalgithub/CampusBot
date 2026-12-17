import Conversation from "../models/Conversation.model.js";
import mongoose from "mongoose";

const MAX_MESSAGES = 100;
const HISTORY_LIMIT = 10;

const validateSession = (sessionId) => {
  if (typeof sessionId !== "string" || !sessionId.trim()) {
    throw new Error("Invalid session");
  }
};

const getFilter = (conversationId, sessionId) => {
  validateSession(sessionId);

  if (!mongoose.isObjectIdOrHexString(conversationId)) {
    throw new Error("Invalid conversation ID");
  }

  return {
    _id: conversationId,
    sessionId,
    isArchived: false,
    expiresAt: { $gt: new Date() },
  };
};

export const createConversation = async (sessionId, message = "") => {
  validateSession(sessionId);

  const title =
    typeof message === "string" && message.trim()
      ? message.trim().slice(0, 60)
      : "New Conversation";

  const conversation = await Conversation.create({
    sessionId,
    title,
    messages: [],
  });

  return {
    _id: conversation._id,
    title: conversation.title,
    messages: conversation.messages,
    context: conversation.context,
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
  };
};

export const getConversations = async (sessionId, page = 1, limit = 20) => {
  validateSession(sessionId);

  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));

  const skip = (page - 1) * limit;

  const filter = {
    sessionId,
    isArchived: false,
    expiresAt: { $gt: new Date() },
  };

  const [conversations, total] = await Promise.all([
    Conversation.find(filter)
      .select("title createdAt updatedAt")
      .sort({ updatedAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Conversation.countDocuments(filter),
  ]);

  return {
    conversations,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasMore: skip + conversations.length < total,
    },
  };
};

export const getConversationById = async (conversationId, sessionId) => {
  return Conversation.findOne(getFilter(conversationId, sessionId))
    .select("-sessionId -__v")
    .lean();
};

export const getConversationContext = async (conversationId, sessionId) => {
  return Conversation.findOne(getFilter(conversationId, sessionId))
    .select("context title")
    .slice("messages", -HISTORY_LIMIT)
    .lean()
    .then((conversation) => {
      if (!conversation) return null;

      return {
        context: conversation.context,
        history: conversation.messages || [],
      };
    });
};

export const saveConversationTurn = async ({
  conversationId,
  sessionId,
  question,
  result,
  context = {},
}) => {
  if (
    typeof question !== "string" ||
    !question.trim() ||
    question.length > 1500
  ) {
    throw new Error("Invalid question");
  }

  if (
    typeof result?.reply !== "string" ||
    !result.reply.trim() ||
    result.reply.length > 12000
  ) {
    throw new Error("Invalid assistant response");
  }

  const userMessage = {
    role: "user",
    content: question.trim(),
    intent: result.intent || "unknown",
    createdAt: new Date(),
  };

  const assistantMessage = {
    role: "assistant",
    content: result.reply.trim(),
    source: result.source || null,
    intent: result.intent || "unknown",
    confidence: result.confidence ?? 0,
    createdAt: new Date(),
  };

  const updates = {
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  };

  const allowedFields = [
    "course",
    "semester",
    "lastIntent",
    "lastTopic",
    "language",
  ];

  for (const field of allowedFields) {
    if (context[field] !== undefined) {
      updates[`context.${field}`] = context[field];
    }
  }

  return Conversation.findOneAndUpdate(
    getFilter(conversationId, sessionId),
    {
      $push: {
        messages: {
          $each: [userMessage, assistantMessage],
          $slice: -MAX_MESSAGES,
        },
      },
      $set: updates,
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  )
    .select("_id title context updatedAt messages")
    .slice("messages", -2)
    .lean();
};

export const renameConversation = async (conversationId, sessionId, title) => {
  if (typeof title !== "string" || !title.trim() || title.trim().length > 100) {
    throw new Error("Title must contain 1–100 characters");
  }

  return Conversation.findOneAndUpdate(
    getFilter(conversationId, sessionId),
    {
      $set: {
        title: title.trim(),
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  )
    .select("title updatedAt")
    .lean();
};

export const archiveConversation = async (conversationId, sessionId) => {
  return Conversation.findOneAndUpdate(
    getFilter(conversationId, sessionId),
    {
      $set: {
        isArchived: true,
      },
    },
    {
      returnDocument: "after",
    },
  )
    .select("_id title isArchived")
    .lean();
};

export const updateMessageFeedback = async ({
  conversationId,
  sessionId,
  messageId,
  feedback,
}) => {
  if (!mongoose.isObjectIdOrHexString(messageId)) {
    throw new Error("Invalid message ID");
  }

  if (!["positive", "negative", null].includes(feedback)) {
    throw new Error("Invalid feedback");
  }

  return Conversation.findOneAndUpdate(
    {
      ...getFilter(conversationId, sessionId),
      messages: {
        $elemMatch: {
          _id: messageId,
          role: "assistant",
        },
      },
    },
    {
      $set: {
        "messages.$.feedback": feedback,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  )
    .select("_id updatedAt")
    .lean();
};
