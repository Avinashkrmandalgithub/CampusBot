import express from "express";

import { adminAuth } from "../middleware/adminAuth.js";
import { loginLimiter } from "../middleware/rateLimit.middleware.js";

import {
  adminLogin,
  adminMe,
  adminLogout,
} from "../controllers/adminAuth.controller.js";

const router = express.Router();

router.post("/login", loginLimiter, adminLogin);

router.get("/me", adminAuth, adminMe);

router.post("/logout", adminLogout);

export default router;
