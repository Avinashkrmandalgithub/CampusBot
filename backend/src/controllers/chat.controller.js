import { generateAnswer } from "../services/answer.js";

import { createChatLog } from "../services/chatLog.service.js";

import {
  createConversation,
  getConversationContext,
  saveConversationTurn,
} from "../services/conversation.service.js";

import { resolveContext } from "../services/context.service.js";

import { performance } from "node:perf_hooks";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";

const measureTime = async (label, operation) => {
  const start = performance.now();

  try {
    return await operation();
  } finally {
    const duration = Math.round(performance.now() - start);

    if (process.env.NODE_ENV !== "production") {
      console.log(`⏱️ ${label}: ${duration} ms`);
    }
  }
};

const MAX_MESSAGE_LENGTH = 1500;

export const handleChat = async (req, res) => {
  const startTime = performance.now();
  const requestId = randomUUID();

  try {
    const sessionId = req.chatSessionId;

    const { message, conversationId } = req.body || {};

    if (!sessionId) {
      return res.status(401).json({
        success: false,
        error: "Chat session is required",
      });
    }

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: "Message is required",
      });
    }

    const trimmedMessage = message.trim();

    if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        success: false,
        error: `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters`,
      });
    }

    let activeConversationId = conversationId;
    let previousContext = {};
    let isNewConversation = false;

    if (conversationId != null) {
      if (!mongoose.isObjectIdOrHexString(conversationId)) {
        return res.status(400).json({
          success: false,
          error: "Invalid conversation ID",
        });
      }

      const conversation = await measureTime("Load Context", () =>
        getConversationContext(conversationId, sessionId),
      );

      if (!conversation) {
        return res.status(404).json({
          success: false,
          error: "Conversation not found or expired",
        });
      }

      previousContext = conversation.context || {};
    } else {
      const conversation = await measureTime("Create Conversation", () =>
        createConversation(sessionId, trimmedMessage),
      );

      activeConversationId = conversation._id;
      isNewConversation = true;
    }

    const { resolvedQuery, context, contextUsed, isFollowUp, reset } =
      resolveContext(trimmedMessage, previousContext);

    let result;

    if (reset) {
      result = {
        reply:
          "I've cleared the previous conversation context. How can I help you now?",
        source: "system",
        intent: "reset",
        confidence: 1,
        resolved: true,
        suggestions: [
          "Examination schedule",
          "Fee structure",
          "Placement information",
        ],
      };
    } else {
      result = await measureTime("Answer Generation", () =>
        generateAnswer(resolvedQuery || trimmedMessage),
      );
    }

    if (!result?.reply) {
      return res.status(500).json({
        success: false,
        requestId,
        error: "Unable to generate a response",
      });
    }

    const savedConversation = await measureTime("Save Conversation", () =>
      saveConversationTurn({
        conversationId: activeConversationId,
        sessionId,
        question: trimmedMessage,
        result,
        context,
      }),
    );

    if (!savedConversation) {
      return res.status(404).json({
        success: false,
        error: "Conversation is no longer available",
      });
    }

    const assistantMessage = savedConversation.messages?.at(-1);

    const responseTime = Math.round(performance.now() - startTime);

    await measureTime("Analytics Logging", () =>
      createChatLog({
        conversationId: activeConversationId,
        messageId: assistantMessage?._id,
        sessionId,
        question: trimmedMessage,
        result,
        responseTime,
        context,
        contextUsed,
        isFollowUp,
      }),
    );

    if (process.env.NODE_ENV !== "production") {
      console.log("🤖 CampusBot Response:", {
        requestId,
        conversationId: activeConversationId,
        intent: result.intent,
        source: result.source,
        confidence: result.confidence,
        contextUsed,
        isFollowUp,
        resolved: result.resolved,
        responseTime: `${responseTime}ms`,
      });
    }

    return res.status(200).json({
      success: true,
      requestId,

      conversationId: activeConversationId,
      conversationTitle: savedConversation.title,
      messageId: assistantMessage?._id || null,
      isNewConversation,

      reply: result.reply,
      source: result.source,
      intent: result.intent,

      secondaryIntents: result.secondaryIntents || [],
      confidence: result.confidence ?? 0,
      matchLevel: result.matchLevel || null,

      sourceUrl: result.sourceUrl || null,
      referenceId: result.referenceId || null,
      references: result.references || [],

      title: result.title || null,
      suggestions: result.suggestions || [],
      disclaimer: result.disclaimer || null,

      resolved: result.resolved ?? false,

      contextUsed,
      isFollowUp,

      context: {
        course: context.course,
        semester: context.semester,
        lastTopic: context.lastTopic,
        language: context.language,
      },

      responseTime,
      updatedAt: result.updatedAt || null,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const responseTime = Math.round(performance.now() - startTime);

    console.error("CampusBot Chat Error:", {
      requestId,
      error: error.name,
      responseTime,
    });

    return res.status(500).json({
      success: false,
      requestId,
      error: "CampusBot encountered an unexpected error.",
      responseTime,
    });
  }
};
