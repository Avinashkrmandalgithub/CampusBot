import ChatHeader from "../components/chat/ChatHeader";
import ChatMessages from "../components/chat/ChatMessages";
import ChatInput from "../components/chat/ChatInput";
import WelcomeScreen from "../components/chat/WelcomeScreen";

import { useChatStore } from "../store/useChatStore";
import { LoaderCircle } from "lucide-react";

const ChatPage = () => {
  const messages = useChatStore((state) => state.messages);

  const conversationLoading = useChatStore(
    (state) => state.conversationLoading,
  );

  return (
    <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <ChatHeader />

      {conversationLoading ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3">
          <LoaderCircle size={30} className="animate-spin text-blue-400" />

          <p className="text-sm text-slate-400">Loading conversation...</p>
        </div>
      ) : messages.length === 0 ? (
        <WelcomeScreen />
      ) : (
        <ChatMessages />
      )}

      <ChatInput />
    </section>
  );
};

export default ChatPage;
