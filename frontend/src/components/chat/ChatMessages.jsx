import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  Bot,
  UserRound,
  BookOpen,
  Sparkles,
  CalendarDays,
  Newspaper,
  CircleHelp,
  ExternalLink,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";

import { useSettingsStore } from "../../store/useSettingsStore";
import { useChatStore } from "../../store/useChatStore";
import MessageActions from "./MessageActions";

const SOURCE_CONFIG = {
  faq: {
    label: "Knowledge base",
    icon: BookOpen,
    style: "bg-emerald-500/10 text-emerald-400",
  },

  university: {
    label: "University information",
    icon: BookOpen,
    style: "bg-blue-500/10 text-blue-400",
  },

  ai: {
    label: "AI generated",
    icon: Sparkles,
    style: "bg-violet-500/10 text-violet-400",
  },

  event: {
    label: "Campus event",
    icon: CalendarDays,
    style: "bg-amber-500/10 text-amber-400",
  },

  news: {
    label: "University notice",
    icon: Newspaper,
    style: "bg-cyan-500/10 text-cyan-400",
  },

  clarification: {
    label: "Clarification",
    icon: CircleHelp,
    style: "bg-blue-500/10 text-blue-300",
  },

  unresolved: {
    label: "Information unavailable",
    icon: AlertCircle,
    style: "bg-amber-500/10 text-amber-400",
  },

  unavailable: {
    label: "Service unavailable",
    icon: AlertCircle,
    style: "bg-red-500/10 text-red-400",
  },
};

const SourceBadge = ({ source }) => {
  const config = SOURCE_CONFIG[source];

  if (!config) return null;

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium ${config.style}`}
    >
      <Icon size={12} />
      {config.label}
    </span>
  );
};

const TypingIndicator = () => (
  <div role="status" className="animate-fade-in flex items-center gap-3 py-4">
    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/15 bg-blue-500/10">
      <Bot size={20} className="text-blue-400" />
    </div>

    <div className="flex items-center gap-1.5">
      <span className="typing-dot" />
      <span className="typing-dot" />
      <span className="typing-dot" />
    </div>

    <span className="text-xs text-slate-500">CampusBot is thinking...</span>
  </div>
);

const formatTime = (time) => {
  if (!time) return "";

  return new Date(time).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const isSafeLink = (url) => {
  try {
    return ["http:", "https:"].includes(new URL(url).protocol);
  } catch {
    return false;
  }
};

const ChatMessages = () => {
  const { compactMode, showTimestamps, showSuggestions, animations } =
    useSettingsStore();
  const { messages, loading, sendMessage, conversationId } = useChatStore();

  const scrollRef = useRef(null);
  const previousChat = useRef(null);

  useEffect(() => {
    const container = scrollRef.current;

    if (!container) return;

    const changed = previousChat.current !== conversationId;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: changed ? "instant" : "smooth",
    });

    previousChat.current = conversationId;
  }, [messages.length, loading, conversationId]);

  return (
    <div
      ref={scrollRef}
      className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-8"
    >
      <div
        className={`mx-auto w-full max-w-212.5 ${
          compactMode ? "space-y-4 py-4" : "space-y-8 py-7"
        }`}
      >
        {messages.map((message, index) => {
          const isUser = message.role === "user";
          const isLast = index === messages.length - 1;

          return (
            <motion.div
              key={message.id || index}
              initial={animations ? { opacity: 0, y: 10 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
            >
              {isUser ? (
                <div className="flex items-start justify-end gap-3">
                  <div className="max-w-[85%] sm:max-w-[75%]">
                    <div className="rounded-[20px] rounded-tr-md border border-blue-400/15 bg-[#172b4b] px-4 py-3 text-[15px] leading-7 text-blue-50">
                      <p className="whitespace-pre-wrap wrap-anywhere">
                        {message.text}
                      </p>
                    </div>

                    <p className="mt-1.5 text-right text-[10px] text-slate-500">
                      {showTimestamps && formatTime(message.time)}
                    </p>
                  </div>

                  <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-blue-400/20 bg-blue-500/10 sm:flex">
                    <UserRound size={18} className="text-blue-300" />
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-400/15 bg-linear-to-br from-blue-500/20 to-cyan-500/10">
                    <Bot size={20} className="text-blue-300" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-100">
                        CampusBot
                      </span>

                      <SourceBadge source={message.source} />

                      <span className="text-[10px] text-slate-500">
                        {showTimestamps && formatTime(message.time)}
                      </span>
                    </div>

                    <div
                      className={`chat-markdown ${
                        message.isError ? "text-red-400" : ""
                      }`}
                    >
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          a: ({ href, children }) =>
                            isSafeLink(href) ? (
                              <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {children}
                              </a>
                            ) : (
                              <span>{children}</span>
                            ),

                          img: () => null,
                        }}
                      >
                        {message.source === "clarification" &&
                        message.suggestions?.length
                          ? message.text.split("\n")[0]
                          : message.text}
                      </ReactMarkdown>
                    </div>

                    {isSafeLink(message.sourceUrl) && (
                      <a
                        href={message.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-2 rounded-xl border border-blue-500/15 bg-blue-500/5 px-3 py-2 text-xs text-blue-400 hover:bg-blue-500/10"
                      >
                        <ExternalLink size={14} />
                        View source
                      </a>
                    )}

                    {message.disclaimer && (
                      <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-500">
                        <AlertCircle size={14} className="mt-0.5 shrink-0" />
                        {message.disclaimer}
                      </p>
                    )}

                    <MessageActions message={message} isLast={isLast} />

                    {showSuggestions &&
                      isLast &&
                      !loading &&
                      message.suggestions?.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {message.suggestions.map((item) => (
                            <button
                              key={item}
                              onClick={() => sendMessage(item)}
                              className="group flex items-center gap-2 rounded-xl border border-white/10 bg-white/3 px-3.5 py-2 text-left text-xs text-slate-300 hover:border-blue-400/30 hover:bg-blue-500/8 hover:text-blue-300"
                            >
                              {item}

                              <ArrowUpRight
                                size={13}
                                className="shrink-0 text-slate-500 group-hover:text-blue-400"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}

        {loading && <TypingIndicator />}
      </div>
    </div>
  );
};

export default ChatMessages;
