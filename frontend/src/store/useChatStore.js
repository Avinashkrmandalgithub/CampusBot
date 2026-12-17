import { create } from "zustand";
import toast from "react-hot-toast";

import api from "../utils/api";
import { speak } from "../utils/speak";

let requestController = null;
let requestVersion = 0;
let historyVersion = 0;

const formatMessage = (message) => ({
  id: message._id,
  role: message.role === "assistant" ? "bot" : "user",
  text: message.content,
  time: new Date(message.createdAt),
  source: message.source || null,
  intent: message.intent || null,
  confidence: message.confidence ?? 0,
  feedback: message.feedback || null,
  suggestions: [],
  references: [],
});

const stopSpeech = () => {
  window.speechSynthesis?.cancel();
};

const getVoicePreference = () => {
  try {
    return localStorage.getItem("campusbot_voice") === "true";
  } catch {
    return false;
  }
};

export const useChatStore = create((set, get) => ({
  messages: [],
  conversations: [],

  conversationId: null,
  conversationTitle: "",

  loading: false,
  historyLoading: false,
  conversationLoading: false,

  error: null,
  context: null,

  page: 1,
  hasMore: false,
  totalConversations: 0,

  voiceEnabled: getVoicePreference(),

  addUserMessage: (text) => {
    const message = {
      id: crypto.randomUUID(),
      role: "user",
      text,
      time: new Date(),
    };

    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  sendMessage: async (message) => {
    const text = message?.trim();

    if (!text || get().loading || get().conversationLoading) {
      return false;
    }

    if (text.length > 1500) {
      toast.error("Maximum 1500 characters allowed.");
      return false;
    }

    stopSpeech();

    const version = ++requestVersion;

    requestController = new AbortController();

    const currentConversationId = get().conversationId;

    get().addUserMessage(text);

    set({
      loading: true,
      error: null,
    });

    try {
      const { data } = await api.post(
        "/chat",
        {
          message: text,
          conversationId: currentConversationId || undefined,
        },
        {
          signal: requestController.signal,
        },
      );

      if (version !== requestVersion) {
        return false;
      }

      const botMessage = {
        id: data.messageId || crypto.randomUUID(),
        role: "bot",
        text: data.reply,
        time: new Date(data.timestamp || Date.now()),

        source: data.source,
        intent: data.intent,
        confidence: data.confidence ?? 0,
        matchLevel: data.matchLevel,

        sourceUrl: data.sourceUrl,
        references: data.references || [],
        suggestions: data.suggestions || [],

        disclaimer: data.disclaimer,
        resolved: data.resolved,

        responseTime: data.responseTime,
        contextUsed: data.contextUsed,
        isFollowUp: data.isFollowUp,

        feedback: null,
        title: data.title,
      };

      const conversation = {
        _id: data.conversationId,
        title: data.conversationTitle || text.slice(0, 60),
        updatedAt: data.timestamp || new Date().toISOString(),
      };

      ++historyVersion;

      set((state) => ({
        messages: [...state.messages, botMessage],

        conversationId: data.conversationId,
        conversationTitle: conversation.title,

        context: data.context || null,

        conversations: [
          conversation,
          ...state.conversations.filter(
            (item) => item._id !== data.conversationId,
          ),
        ],

        totalConversations: data.isNewConversation
          ? state.totalConversations + 1
          : state.totalConversations,

        loading: false,
        historyLoading: false,
        error: null,
      }));

      if (get().voiceEnabled) {
        try {
          speak(data.reply);
        } catch {
          toast.error("Voice playback unavailable.");
        }
      }

      return true;
    } catch (error) {
      if (version !== requestVersion || error.code === "ERR_CANCELED") {
        return false;
      }

      const expiredConversation =
        currentConversationId &&
        error.response?.status === 404 &&
        error.response?.data?.error === "Conversation not found or expired";

      if (expiredConversation) {
        const notice =
          "This conversation has expired. Tap Try again to start a new chat without the previous context.";

        set((state) => ({
          conversationId: null,
          conversationTitle: "",
          context: null,
          loading: false,
          error: notice,

          messages: [
            ...state.messages.slice(-1),
            {
              id: crypto.randomUUID(),
              role: "bot",
              text: notice,
              time: new Date(),
              isError: true,
              retryMessage: text,
              suggestions: [],
            },
          ],
        }));

        void get().fetchConversations();

        return false;
      }

      const errorMessage =
        error.userMessage || "Unable to send message. Please try again.";

      set((state) => ({
        loading: false,
        error: errorMessage,

        messages: [
          ...state.messages,
          {
            id: crypto.randomUUID(),
            role: "bot",
            text: errorMessage,
            time: new Date(),
            isError: true,
            retryMessage: text,
            suggestions: [],
          },
        ],
      }));

      return false;
    } finally {
      if (version === requestVersion) {
        requestController = null;
        set({ loading: false });
      }
    }
  },

  newChat: () => {
    ++requestVersion;

    requestController?.abort();
    requestController = null;

    stopSpeech();

    set({
      messages: [],
      conversationId: null,
      conversationTitle: "",
      context: null,
      loading: false,
      conversationLoading: false,
      error: null,
    });
  },

  clearChat: () => {
    get().newChat();
  },

  fetchConversations: async (page = 1) => {
    const version = ++historyVersion;

    try {
      set({ historyLoading: true });

      const { data } = await api.get("/conversations", {
        params: {
          page,
          limit: 20,
        },
      });

      if (version !== historyVersion) return;

      set((state) => {
        const combined =
          page === 1
            ? data.conversations
            : [...state.conversations, ...data.conversations];

        const unique = [
          ...new Map(combined.map((item) => [item._id, item])).values(),
        ];

        return {
          conversations: unique,
          totalConversations: data.pagination.total,
          hasMore: data.pagination.hasMore,
          page: data.pagination.page,
        };
      });
    } catch (error) {
      if (version === historyVersion) {
        toast.error(error.userMessage || "Unable to load chat history.");
      }
    } finally {
      if (version === historyVersion) {
        set({ historyLoading: false });
      }
    }
  },

  loadMoreConversations: async () => {
    const { hasMore, page, historyLoading } = get();

    if (!hasMore || historyLoading) return;

    await get().fetchConversations(page + 1);
  },

  openConversation: async (id) => {
    if (!id || id === get().conversationId) return;

    const version = ++requestVersion;

    requestController?.abort();
    requestController = null;

    stopSpeech();

    try {
      set({
        conversationLoading: true,
        loading: false,
        error: null,
      });

      const { data } = await api.get(`/conversations/${id}`);

      if (version !== requestVersion) return;

      const conversation = data.conversation;

      set({
        conversationId: conversation._id,
        conversationTitle: conversation.title,

        messages: conversation.messages.map(formatMessage),

        context: conversation.context || null,
        conversationLoading: false,
      });
    } catch (error) {
      if (version !== requestVersion) return;

      toast.error(error.userMessage || "Unable to open conversation.");
    } finally {
      if (version === requestVersion) {
        set({ conversationLoading: false });
      }
    }
  },

  renameConversation: async (id, title) => {
    const cleanTitle = title?.trim();

    if (!cleanTitle || cleanTitle.length > 100) {
      toast.error("Title must contain 1–100 characters.");
      return false;
    }

    try {
      const { data } = await api.patch(`/conversations/${id}/title`, {
        title: cleanTitle,
      });

      ++historyVersion;

      set((state) => ({
        conversations: state.conversations.map((item) =>
          item._id === id
            ? {
                ...item,
                title: data.conversation.title,
              }
            : item,
        ),

        conversationTitle:
          state.conversationId === id
            ? data.conversation.title
            : state.conversationTitle,

        historyLoading: false,
      }));

      toast.success("Conversation renamed.");

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Unable to rename conversation.");

      return false;
    }
  },

  archiveConversation: async (id) => {
    try {
      await api.patch(`/conversations/${id}/archive`);

      ++historyVersion;

      if (get().conversationId === id) {
        get().newChat();
      }

      set((state) => ({
        conversations: state.conversations.filter((item) => item._id !== id),

        totalConversations: Math.max(0, state.totalConversations - 1),

        historyLoading: false,
      }));

      toast.success("Conversation archived.");

      return true;
    } catch (error) {
      toast.error(error.userMessage || "Unable to archive conversation.");

      return false;
    }
  },

  submitFeedback: async (messageId, feedback) => {
    const { conversationId, messages } = get();

    if (!conversationId || !messageId) return;

    const message = messages.find((item) => item.id === messageId);

    if (
      !message ||
      message.role !== "bot" ||
      message.isError ||
      message.feedbackLoading
    ) {
      return;
    }

    const newFeedback = message.feedback === feedback ? null : feedback;

    const updateMessage = (changes) => {
      set((state) => ({
        messages: state.messages.map((item) =>
          item.id === messageId ? { ...item, ...changes } : item,
        ),
      }));
    };

    updateMessage({
      feedback: newFeedback,
      feedbackLoading: true,
    });

    try {
      await api.patch(
        `/conversations/${conversationId}/messages/${messageId}/feedback`,
        {
          feedback: newFeedback,
        },
      );

      if (newFeedback) {
        toast.success("Thanks for your feedback!");
      }
    } catch (error) {
      updateMessage({
        feedback: message.feedback,
      });

      toast.error(error.userMessage || "Feedback failed.");
    } finally {
      updateMessage({
        feedbackLoading: false,
      });
    }
  },

  retryMessage: async () => {
    const { messages, loading } = get();

    if (loading) return;

    const lastMessage = messages.at(-1);

    if (!lastMessage?.isError) return;

    const text = lastMessage.retryMessage;

    set({
      messages: messages.slice(0, -2),
      error: null,
    });

    await get().sendMessage(text);
  },

  stopGenerating: () => {
    ++requestVersion;

    requestController?.abort();
    requestController = null;

    stopSpeech();

    set({
      loading: false,
      conversationLoading: false,
    });
  },

  toggleVoice: () => {
    const enabled = !get().voiceEnabled;

    if (!enabled) {
      stopSpeech();
    }

    try {
      localStorage.setItem("campusbot_voice", String(enabled));
    } catch {
      // Storage unavailable
    }

    set({ voiceEnabled: enabled });

    toast.success(
      enabled ? "Voice responses enabled" : "Voice responses disabled",
    );
  },

  speakMessage: (text) => {
    if (!text) return;

    stopSpeech();

    try {
      speak(text);
    } catch {
      toast.error("Voice playback unavailable.");
    }
  },

  stopSpeaking: () => {
    stopSpeech();
  },

  clearError: () => {
    set({ error: null });
  },
}));
