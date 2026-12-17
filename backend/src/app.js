import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import helmet from "helmet";

import adminAuthRoutes from "./routes/adminAuth.route.js";
import chatRoutes from "./routes/chat.route.js";
import adminRoutes from "./routes/admin.route.js";
import newsRoutes from "./routes/news.route.js";
import eventRoutes from "./routes/event.route.js";
import universityRoutes from "./routes/university.route.js";
import conversationRoutes from "./routes/conversation.routes.js";
import analyticsRoutes from "./routes/analytics.route.js";
import queryReviewRoutes from "./routes/queryReview.route.js";
import { invalidateAfterWrite } from "./services/knowledgeCache.js";

const app = express();

app.disable("x-powered-by");
app.use(helmet());

if (!process.env.CHAT_COOKIE_SECRET) {
  throw new Error("CHAT_COOKIE_SECRET is required");
}

if (!process.env.CLIENT_URL) {
  throw new Error("CLIENT_URL is required");
}

const allowedOrigins = process.env.CLIENT_URL.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(
  express.json({
    limit: "100kb",
  }),
);

app.use(
  express.urlencoded({
    extended: false,
    limit: "100kb",
    parameterLimit: 100,
  }),
);

app.use(cookieParser(process.env.CHAT_COOKIE_SECRET));

app.use((req, res, next) => {
  const origin = req.get("origin");

  if (
    origin &&
    !allowedOrigins.includes(origin) &&
    !["GET", "HEAD", "OPTIONS"].includes(req.method)
  ) {
    return res.status(403).json({
      success: false,
      error: "Origin not allowed",
    });
  }

  next();
});

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "CampusBot API is running",
  });
});

app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;

  return res.status(connected ? 200 : 503).json({
    success: connected,
    service: "CampusBot API",
    database: connected ? "Connected" : "Disconnected",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.use(
  [
    "/api/admin",
    "/api/news",
    "/api/events",
    "/api/university",
    "/api/query-review",
  ],
  invalidateAfterWrite,
);

app.use("/api/admin-auth", adminAuthRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/university", universityRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/query-review", queryReviewRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "API endpoint not found",
  });
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  console.error("Server Error:", err.name);

  const status = err.status >= 400 && err.status <= 599 ? err.status : 500;

  return res.status(status).json({
    success: false,
    error:
      status === 413
        ? "Request body too large"
        : status === 400
          ? "Invalid request"
          : "Unable to process request",
  });
});

export default app;
