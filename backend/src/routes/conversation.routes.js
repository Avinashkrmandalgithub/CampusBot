import express from "express";
import { feedbackLimiter } from "../middleware/rateLimit.middleware.js";
import {
  createNewConversation,
  fetchConversations,
  fetchConversationById,
  updateConversationTitle,
  archiveChat,
  submitFeedback,
} from "../controllers/conversation.controller.js";

import { chatSession } from "../middleware/chatSession.middleware.js";

const router = express.Router();

router.use(chatSession);
router.post("/", createNewConversation);
router.get("/", fetchConversations);
router.get("/:conversationId", fetchConversationById);
router.patch("/:conversationId/title", updateConversationTitle);
router.patch("/:conversationId/archive", archiveChat);
router.patch(
  "/:conversationId/messages/:messageId/feedback",
  feedbackLimiter,
  submitFeedback
);

export default router;
