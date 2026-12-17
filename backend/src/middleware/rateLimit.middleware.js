import { rateLimit } from "express-rate-limit";

export const createLimiter = ({
  windowMs,
  limit,
  message,
  skipSuccessfulRequests = false,
}) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skipSuccessfulRequests,

    handler: (req, res) => {
      const resetTime = req.rateLimit?.resetTime;

      const retryAfter = resetTime
        ? Math.max(1, Math.ceil((resetTime.getTime() - Date.now()) / 1000))
        : Math.ceil(windowMs / 1000);

      res.setHeader("Retry-After", String(retryAfter));

      return res.status(429).json({
        success: false,
        error: message,
        code: "RATE_LIMIT_EXCEEDED",
        retryAfter,
      });
    },
  });

export const loginLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  message: "Too many failed login attempts. Please try again later.",
});

export const chatLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 60,
  message: "Too many messages. Please wait before sending another.",
});

export const feedbackLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 30,
  message: "Too many feedback requests. Please try again later.",
});
