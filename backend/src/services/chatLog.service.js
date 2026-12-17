import ChatLog from "../models/ChatLog.model.js";
import { normalizeText } from "../utils/normalize.js";
import { correctQuery } from "../utils/synonyms.js";
import { createHmac } from "node:crypto";

const hashSession = (sessionId) => {
  const secret = process.env.ANALYTICS_HASH_SECRET;

  if (!secret) {
    throw new Error("ANALYTICS_HASH_SECRET is required");
  }

  return createHmac("sha256", secret).update(sessionId).digest("hex");
};

const sanitizeQuestion = (text) => {
  if (!text || typeof text !== "string") {
    return "[EMPTY]";
  }

  if (/\b(password|passwd|otp|access token|api key|secret|pin)\b/i.test(text)) {
    return "[SENSITIVE QUESTION]";
  }

  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[EMAIL]")
    .replace(/https?:\/\/[^\s]+/gi, "[URL]")
    .replace(/\b(?:\+?91[-\s]?)?[6-9]\d{9}\b/g, "[PHONE]")
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, "[ID]")
    .replace(/\b\d{6,}\b/g, "[NUMBER]")
    .trim()
    .slice(0, 1500);
};

export const createChatLog = async ({
  conversationId,
  messageId,
  sessionId,
  question,
  result,
  responseTime,
  context = {},
  contextUsed = false,
  isFollowUp = false,
}) => {
  try {
    if (!conversationId || !messageId || !sessionId) {
      return null;
    }

    if (!result?.source) {
      return null;
    }

    if (["greeting", "system"].includes(result.source)) {
      return null;
    }

    const safeQuestion = sanitizeQuestion(question);

    const normalizedQuestion =
      correctQuery(normalizeText(safeQuestion)) || "[EMPTY]";

    const sessionHash = hashSession(sessionId);

    const needsReview = ["unresolved", "unavailable"].includes(result.source);

    const log = await ChatLog.create({
      conversationId,
      messageId,
      sessionHash,

      question: safeQuestion,
      normalizedQuestion,

      intent: result.intent || "unknown",
      source: result.source,

      confidence: result.confidence ?? 0,
      resolved: result.resolved ?? false,

      responseTime: Math.max(0, Math.round(responseTime || 0)),

      language: context.language || "english",
      course: context.course || null,
      semester: context.semester || null,

      contextUsed,
      isFollowUp,

      reviewStatus: needsReview ? "pending" : "reviewed",
    });

    return log;
  } catch (error) {
    if (error.code === 11000) {
      return null;
    }

    console.error("Chat logging failed:", error.name);

    return null;
  }
};

export const syncChatFeedback = async ({
  conversationId,
  messageId,
  sessionId,
  feedback,
}) => {
  try {
    if (!["positive", "negative", null].includes(feedback)) {
      return null;
    }

    const sessionHash = hashSession(sessionId);

    const update = { feedback };

    if (feedback === "negative") {
      update.reviewStatus = "pending";
      update.resolvedBy = null;
      update.resolvedAt = null;
    }

    return await ChatLog.findOneAndUpdate(
      {
        conversationId,
        messageId,
        sessionHash,
      },
      {
        $set: update,
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    )
      .select("_id feedback reviewStatus")
      .lean();
  } catch (error) {
    console.error("Feedback sync failed:", error.name);

    return null;
  }
};
