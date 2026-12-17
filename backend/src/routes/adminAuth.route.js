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

router.get("/session", (req, res, next) => {
  res.set("Cache-Control", "private, no-store");

  if (!req.cookies?.token) {
    return res.status(200).json({
      success: true,
      authenticated: false,
      admin: null,
    });
  }

  return adminAuth(req, res, next);
}, (req, res) => {
  return res.status(200).json({
    success: true,
    authenticated: true,
    admin: req.admin,
  });
});

router.get("/me", adminAuth, adminMe);

router.post("/logout", adminLogout);

export default router;
