import { useState } from "react";

import {
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  Volume2,
  Square,
  RotateCcw,
} from "lucide-react";

import toast from "react-hot-toast";

import { useSettingsStore } from "../../store/useSettingsStore";
import { useChatStore } from "../../store/useChatStore";

const MessageActions = ({ message, isLast }) => {
  const showResponseTime = useSettingsStore((state) => state.showResponseTime);

  const [copied, setCopied] = useState(false);

  const { submitFeedback, speakMessage, stopSpeaking, retryMessage, loading } =
    useChatStore();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.text);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      toast.error("Unable to copy response.");
    }
  };

  const buttonStyle =
    "rounded-lg p-2 text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-200";

  if (message.isError) {
    return isLast ? (
      <button
        onClick={retryMessage}
        disabled={loading}
        className="mt-3 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 text-xs text-red-400"
      >
        <RotateCcw size={14} />
        Try again
      </button>
    ) : null;
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-0.5">
      <button
        onClick={handleCopy}
        title="Copy response"
        aria-label="Copy response"
        className={buttonStyle}
      >
        {copied ? (
          <Check size={16} className="text-emerald-400" />
        ) : (
          <Copy size={16} />
        )}
      </button>

      <button
        onClick={() => speakMessage(message.text)}
        title="Read aloud"
        aria-label="Read aloud"
        className={buttonStyle}
      >
        <Volume2 size={16} />
      </button>

      <button
        onClick={stopSpeaking}
        title="Stop reading"
        aria-label="Stop reading"
        className={buttonStyle}
      >
        <Square size={14} />
      </button>

      {!["greeting", "system"].includes(message.source) && (
        <>
          <span className="mx-1 h-4 w-px bg-white/10" />

          <button
            onClick={() => submitFeedback(message.id, "positive")}
            disabled={message.feedbackLoading}
            aria-label="Helpful"
            aria-pressed={message.feedback === "positive"}
            title="Helpful"
            className={buttonStyle}
          >
            <ThumbsUp
              size={16}
              className={
                message.feedback === "positive"
                  ? "fill-emerald-400/20 text-emerald-400"
                  : ""
              }
            />
          </button>

          <button
            onClick={() => submitFeedback(message.id, "negative")}
            disabled={message.feedbackLoading}
            aria-label="Not helpful"
            aria-pressed={message.feedback === "negative"}
            title="Not helpful"
            className={buttonStyle}
          >
            <ThumbsDown
              size={16}
              className={
                message.feedback === "negative"
                  ? "fill-red-400/20 text-red-400"
                  : ""
              }
            />
          </button>
        </>
      )}

      {showResponseTime && message.responseTime != null && (
        <span className="ml-2 text-[11px] text-slate-500">
          {(message.responseTime / 1000).toFixed(2)}s
        </span>
      )}
    </div>
  );
};

export default MessageActions;
