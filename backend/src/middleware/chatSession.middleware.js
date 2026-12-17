import { randomUUID } from "node:crypto";

const COOKIE_NAME = "campusbot_session";

const SESSION_DURATION = 30 * 24 * 60 * 60 * 1000;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const chatSession = (req, res, next) => {
  try {
    if (!req.secret || !req.signedCookies) {
      throw new Error("Signed cookie parser is not configured");
    }

    let sessionId = req.signedCookies[COOKIE_NAME];
    const isProduction = process.env.NODE_ENV === "production";
    const isCrossSite = process.env.CHAT_COOKIE_CROSS_SITE === "true";

    if (typeof sessionId !== "string" || !UUID_PATTERN.test(sessionId)) {
      sessionId = randomUUID();
    }

    res.cookie(COOKIE_NAME, sessionId, {
      httpOnly: true,
      secure: isProduction || isCrossSite,
      sameSite: isCrossSite ? "none" : "lax",
      signed: true,
      maxAge: SESSION_DURATION,
      path: "/",
    });

    req.chatSessionId = sessionId;

    next();
  } catch (error) {
    console.error("Chat Session Error:", error.message);

    return res.status(500).json({
      success: false,
      error: "Unable to initialize chat session",
    });
  }
};
