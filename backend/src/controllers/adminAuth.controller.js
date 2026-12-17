import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

import Admin from "../models/Admin.model.js";

const SESSION_DURATION = 8 * 60 * 60 * 1000;

const getCookieOptions = () => {
  const production = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: production,
    sameSite: production ? "none" : "lax",
    path: "/",
  };
};

const invalidCredentials = (res) =>
  res.status(401).json({
    success: false,
    error: "Invalid email or password",
  });

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        error: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const allowedAdmins = (
      process.env.ADMIN_EMAILS || "admin@brainwareuniversity.ac.in"
    )
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean);

    if (!allowedAdmins.includes(normalizedEmail)) {
      return invalidCredentials(res);
    }

    const admin = await Admin.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!admin || admin.isActive === false || admin.role !== "admin") {
      return invalidCredentials(res);
    }

    const validPassword = await bcrypt.compare(password, admin.password);

    if (!validPassword) {
      return invalidCredentials(res);
    }

    const token = jwt.sign(
      {
        id: admin._id.toString(),
        role: admin.role,
        tokenVersion: admin.tokenVersion ?? 0,
      },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "8h",
        issuer: "campusbot-api",
        audience: "campusbot-admin",
      },
    );

    const lastLoginAt = new Date();

    await Admin.updateOne({ _id: admin._id }, { $set: { lastLoginAt } });

    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: SESSION_DURATION,
    });

    return res.status(200).json({
      success: true,
      message: "Admin logged in successfully",

      admin: {
        id: admin._id,
        email: admin.email,
        name: admin.name,
        avatar: admin.avatar,
        role: admin.role,
        lastLoginAt,
      },
    });
  } catch (error) {
    console.error("Admin login failed", error.name);

    return res.status(500).json({
      success: false,
      error: "Admin authentication failed",
    });
  }
};

export const adminMe = (req, res) => {
  return res.status(200).json({
    success: true,
    admin: req.admin,
  });
};

export const adminLogout = (req, res) => {
  res.clearCookie("token", getCookieOptions());

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};
