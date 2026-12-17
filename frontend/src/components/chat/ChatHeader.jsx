import {
  Bot,
  Volume2,
  VolumeX,
  SquarePen,
} from "lucide-react";

import { useChatStore } from "../../store/useChatStore";
import { useAdminAuthStore } from "../../store/useAdminAuthStore";

const ChatHeader = () => {
  const {
    conversationTitle,
    voiceEnabled,
    toggleVoice,
    newChat,
    loading,
  } = useChatStore();

  const admin = useAdminAuthStore((state) => state.admin);

  return (
    <header className="hidden h-16 shrink-0 items-center justify-between gap-4 border-b border-white/6 bg-campus-bg/50 px-6 backdrop-blur-xl lg:flex xl:h-17 xl:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/15 bg-blue-500/10">
          <Bot size={22} className="text-blue-400" />
        </div>

        <div className="min-w-0">
          <h2 className="max-w-[45vw] truncate text-sm font-semibold text-slate-100">
            {conversationTitle || "Campus Assistant"}
          </h2>

          <p className="mt-0.5 text-xs text-slate-400">
            {loading
              ? "Generating response..."
              : "Brainware University"}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          onClick={toggleVoice}
          title={voiceEnabled ? "Disable voice" : "Enable voice"}
          aria-label="Toggle voice responses"
          aria-pressed={voiceEnabled}
          className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
            voiceEnabled
              ? "border-blue-500/25 bg-blue-500/10 text-blue-400"
              : "border-white/8 text-slate-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          {voiceEnabled ? (
            <Volume2 size={18} />
          ) : (
            <VolumeX size={18} />
          )}
        </button>

        {admin && (
          <button
            onClick={newChat}
            className="flex items-center gap-2 rounded-xl border border-white/8 bg-white/3 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/10"
          >
            <SquarePen size={16} />
            New chat
          </button>
        )}
      </div>
    </header>
  );
};

export default ChatHeader;
