import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["user", "assistant"],
    required: true,
  },

  content: {
    type: String,
    required: true,
    trim: true,
  },

  source: {
    type: String,
    default: null,
  },

  intent: {
    type: String,
    default: null,
  },

  confidence: {
    type: Number,
    default: 0,
    min: 0,
    max: 1,
  },

  feedback: {
    type: String,
    enum: ["positive", "negative", null],
    default: null,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const conversationSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      index: true,
    },

    title: {
      type: String,
      default: "New Conversation",
      maxlength: 100,
    },

    messages: {
      type: [messageSchema],
      default: [],
    },

    context: {
      course: {
        type: String,
        default: null,
      },

      semester: {
        type: Number,
        default: null,
      },

      lastIntent: {
        type: String,
        default: null,
      },

      lastTopic: {
        type: String,
        default: null,
      },

      language: {
        type: String,
        default: "auto",
      },
    },

    isArchived: {
      type: Boolean,
      default: false,
    },

    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  },
  {
    timestamps: true,
  },
);

conversationSchema.index({
  sessionId: 1,
  updatedAt: -1,
});

conversationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Conversation = mongoose.model("Conversation", conversationSchema);

export default Conversation;
