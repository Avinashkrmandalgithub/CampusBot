import { useEffect, useRef, useState } from "react";

import {
  ArrowUp,
  Mic,
  Square,
  AudioLines,
  Volume2,
  VolumeX,
} from "lucide-react";

import toast from "react-hot-toast";

import { useSettingsStore } from "../../store/useSettingsStore";
import { useChatStore } from "../../store/useChatStore";

const ChatInput = () => {
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);

  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  const {
    sendMessage,
    loading,
    conversationLoading,
    stopGenerating,
    voiceEnabled,
    toggleVoice,
  } = useChatStore();

  useEffect(() => {
    const textarea = inputRef.current;

    if (!textarea) return;

    textarea.style.height = "auto";

    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
  }, [input]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.abort();
      }
    };
  }, []);

  const handleSend = () => {
    const text = input.trim();

    if (!text || loading || conversationLoading) {
      return;
    }

    recognitionRef.current?.abort();

    sendMessage(text);

    setInput("");

    inputRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      handleSend();
    }
  };

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error("Voice input is unavailable in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = useSettingsStore.getState().language;
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;

      setInput((previous) => `${previous} ${transcript}`.trim().slice(0, 1500));

      inputRef.current?.focus();
    };

    recognition.onerror = (event) => {
      setListening(false);

      if (event.error !== "aborted") {
        toast.error("Unable to recognize speech.");
      }
    };

    recognition.onend = () => {
      setListening(false);
    };

    try {
      window.speechSynthesis?.cancel();

      recognitionRef.current = recognition;

      recognition.start();
    } catch {
      toast.error("Unable to start microphone.");
    }
  };

  return (
    <footer className="relative min-w-0 shrink-0 px-2.5 pt-2 pb-2 sm:px-5 sm:pb-3 lg:px-8 lg:pb-4">
      <div className="mx-auto w-full max-w-212.5">
        {listening && (
          <div className="animate-fade-in mb-3 flex items-center justify-center gap-2 text-sm text-blue-400">
            <AudioLines size={19} className="animate-pulse" />
            Listening...
          </div>
        )}

        <div
          className={`
            cb-composer relative rounded-3xl border
bg-[#101827]/95 p-2
            shadow-[0_12px_40px_rgba(0,0,0,0.20)]
            backdrop-blur-xl transition-all duration-300
            focus-within:border-blue-400/40
            focus-within:shadow-[0_0_30px_rgba(59,130,246,0.08)]
            ${listening ? "border-blue-400/50" : "border-white/12"}
          `}
        >
          <div className="flex min-w-0 items-end gap-0.5 sm:gap-2">
            <textarea
              ref={inputRef}
              value={input}
              rows={1}
              maxLength={1500}
              disabled={conversationLoading}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask CampusBot..."
              aria-label="Message CampusBot"
              className="max-h-40 min-h-11 min-w-0 flex-1 resize-none overflow-y-auto bg-transparent px-3 py-2.5 text-[15px] leading-6 text-slate-100 outline-none focus-visible:outline-none"
            />

            <div className="flex shrink-0 items-center gap-0 sm:gap-1">
              <button
                onClick={toggleVoice}
                title="Toggle voice responses"
                aria-label="Toggle voice responses"
                aria-pressed={voiceEnabled}
                className="rounded-full p-2 text-slate-400 hover:bg-white/5 lg:hidden"
              >
                {voiceEnabled ? (
                  <Volume2 size={18} className="text-blue-400" />
                ) : (
                  <VolumeX size={18} />
                )}
              </button>

              <button
                onClick={toggleListening}
                disabled={loading || conversationLoading}
                title={listening ? "Stop listening" : "Voice input"}
                aria-label={listening ? "Stop listening" : "Voice input"}
                className={`rounded-full p-2.5 ${
                  listening
                    ? "animate-pulse bg-red-500/15 text-red-400"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Mic size={20} />
              </button>

              {loading ? (
                <button
                  onClick={stopGenerating}
                  aria-label="Stop generating"
                  title="Stop generating"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-200 text-slate-900 hover:bg-white"
                >
                  <Square size={16} fill="currentColor" />
                </button>
              ) : (
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || conversationLoading}
                  aria-label="Send message"
                  title="Send message"
                  className={`flex h-11 w-11 items-center justify-center rounded-full transition-all ${
                    input.trim() && !conversationLoading
                      ? "bg-linear-to-br from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/20 hover:scale-105"
                      : "bg-white/7 text-slate-500"
                  }`}
                >
                  <ArrowUp size={22} strokeWidth={2.4} />
                </button>
              )}
            </div>
          </div>

          {input.length > 1200 && (
            <p
              className={`px-3 pb-1 text-right text-xs ${
                input.length >= 1450 ? "text-red-400" : "text-slate-500"
              }`}
            >
              {input.length}/1500
            </p>
          )}
        </div>

        <div className="mt-2 flex items-center justify-center gap-4 px-2 sm:mt-3">
          <p className="text-center text-[10px] leading-4 text-slate-500 sm:text-[11px]">
            <span className="sm:hidden">
              CampusBot can make mistakes. Verify important details.
            </span>

            <span className="hidden sm:inline">
              CampusBot can make mistakes. Verify important information with the
              university.
            </span>
          </p>

          <span className="hidden shrink-0 text-[11px] text-slate-500 lg:block">
            Shift + Enter for new line
          </span>
        </div>
      </div>
    </footer>
  );
};

export default ChatInput;
