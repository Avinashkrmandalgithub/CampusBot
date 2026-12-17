import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import Admin from "../models/Admin.model.js";

export const adminAuth = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({
      success: false,
      error: "Authentication required",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "campusbot-api",
      audience: "campusbot-admin",
    });
  } catch {
    return res.status(401).json({
      success: false,
      error: "Invalid or expired session",
    });
  }

  if (
    decoded.role !== "admin" ||
    !mongoose.isObjectIdOrHexString(decoded.id) ||
    !Number.isSafeInteger(decoded.tokenVersion)
  ) {
    return res.status(403).json({
      success: false,
      error: "Access denied",
    });
  }

  try {
    const admin = await Admin.findById(decoded.id)
      .select(
        "name email avatar role isActive tokenVersion lastLoginAt"
      )
      .lean();

    if (!admin || admin.isActive === false || admin.role !== "admin") {
      return res.status(403).json({
        success: false,
        error: "Admin access unavailable",
      });
    }

    if ((admin.tokenVersion ?? 0) !== decoded.tokenVersion) {
      return res.status(401).json({
        success: false,
        error: "Session expired. Please log in again.",
      });
    }

    req.admin = {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      avatar: admin.avatar,
      role: admin.role,
      lastLoginAt: admin.lastLoginAt,
    };

    next();
  } catch (error) {
    console.error("Admin verification failed", error.name);

    return res.status(500).json({
      success: false,
      error: "Unable to verify admin session",
    });
  }
};
