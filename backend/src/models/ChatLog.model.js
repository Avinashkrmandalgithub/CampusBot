import mongoose from "mongoose";

const chatLogSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true,
    },

    messageId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      unique: true,
    },

    sessionHash: {
      type: String,
      required: true,
      index: true,
    },

    question: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1500,
    },

    normalizedQuestion: {
      type: String,
      required: true,
      trim: true,
    },

    intent: {
      type: String,
      default: "unknown",
      index: true,
    },

    source: {
      type: String,
      required: true,
      index: true,
    },

    confidence: {
      type: Number,
      default: 0,
      min: 0,
      max: 1,
    },

    resolved: {
      type: Boolean,
      default: false,
      index: true,
    },

    responseTime: {
      type: Number,
      required: true,
      min: 0,
    },

    feedback: {
      type: String,
      enum: ["positive", "negative", null],
      default: null,
    },

    language: {
      type: String,
      default: "english",
    },

    course: {
      type: String,
      default: null,
    },

    semester: {
      type: Number,
      default: null,
    },

    contextUsed: {
      type: Boolean,
      default: false,
    },

    isFollowUp: {
      type: Boolean,
      default: false,
    },

    reviewStatus: {
      type: String,
      enum: ["pending", "reviewed", "resolved", "ignored"],
      default: "pending",
    },

    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    },
  },
  {
    timestamps: true,
  },
);

chatLogSchema.index({ createdAt: -1 });

chatLogSchema.index({
  intent: 1,
  createdAt: -1,
});

chatLogSchema.index({
  resolved: 1,
  reviewStatus: 1,
  createdAt: -1,
});

chatLogSchema.index({
  source: 1,
  createdAt: -1,
});

chatLogSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const ChatLog = mongoose.model("ChatLog", chatLogSchema);

export default ChatLog;
