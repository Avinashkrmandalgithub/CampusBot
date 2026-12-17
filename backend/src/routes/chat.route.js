import express from "express";

import { handleChat } from "../controllers/chat.controller.js";
import { chatSession } from "../middleware/chatSession.middleware.js";
import { chatLimiter } from "../middleware/rateLimit.middleware.js";
import { validateChat } from "../middleware/validateChat.middleware.js";

const router = express.Router();

router.post(
  "/",
  chatLimiter,
  validateChat,
  chatSession,
  handleChat
);

export default router;
