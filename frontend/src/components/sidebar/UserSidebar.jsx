import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
  Bot,
  Plus,
  MessageSquare,
  Settings,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  MoreHorizontal,
  Pencil,
  Archive,
  Check,
  X,
  Search,
  LoaderCircle,
  History,
} from "lucide-react";

import { useChatStore } from "../../store/useChatStore";
import SidebarItem from "./SidebarItem";

const UserSidebar = ({
  collapsed = false,
  toggleSidebar,
  closeMobile,
  mobile = false,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = useState("");
  const [menuId, setMenuId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  const {
    conversations,
    conversationId,
    historyLoading,
    hasMore,
    newChat,
    openConversation,
    renameConversation,
    archiveConversation,
    loadMoreConversations,
  } = useChatStore();

  const filteredConversations = conversations.filter((chat) =>
    chat.title?.toLowerCase().includes(search.toLowerCase()),
  );

  const handleNewChat = () => {
    newChat();
    setMenuId(null);
    setSearch("");
    navigate("/chat");
    closeMobile?.();
  };

  const handleOpen = async (id) => {
    setMenuId(null);
    navigate("/chat");
    closeMobile?.();

    await openConversation(id);
  };

  const handleRename = async (id) => {
    if (!editTitle.trim()) return;

    const success = await renameConversation(id, editTitle.trim());

    if (success) {
      setEditingId(null);
      setEditTitle("");
    }
  };

  const handleArchive = async (id) => {
    setMenuId(null);

    await archiveConversation(id);
  };

  return (
    <aside className="flex h-full w-full flex-col bg-campus-sidebar/95 backdrop-blur-2xl">
      <div
        className={`flex h-19 shrink-0 items-center ${
          collapsed ? "justify-center" : "justify-between px-5"
        }`}
      >
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-[13px] bg-linear-to-br from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/15">
              <Bot size={23} className="text-white" />
            </div>

            <div>
              <h1 className="text-[17px] font-bold tracking-tight text-white">
                Campus<span className="text-blue-400">Bot</span>
              </h1>

              <p className="text-[11px] text-slate-400">Student workspace</p>
            </div>
          </div>
        )}

        <button
          onClick={mobile ? closeMobile : toggleSidebar}
          aria-label={
            mobile
              ? "Close sidebar"
              : collapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
          }
          className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
        >
          {mobile ? (
            <X size={20} />
          ) : collapsed ? (
            <PanelLeftOpen size={20} />
          ) : (
            <PanelLeftClose size={19} />
          )}
        </button>
      </div>

      <div className="px-3">
        <button
          onClick={handleNewChat}
          title="New conversation"
          aria-label="New conversation"
          className="primary-button flex h-11 w-full items-center justify-center gap-2 text-sm font-medium"
        >
          <Plus size={19} />

          {!collapsed && "New chat"}
        </button>
      </div>

      {!collapsed && (
        <>
          <div className="px-3 pt-4">
            <div className="flex items-center gap-2 rounded-xl border border-white/8 bg-white/3 px-3 py-2.5 focus-within:border-blue-500/40">
              <Search size={16} className="shrink-0 text-slate-500" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search loaded chats"
                aria-label="Search conversations"
                className="min-w-0 flex-1 bg-transparent text-sm text-slate-200 outline-none"
              />

              {search && (
                <button onClick={() => setSearch("")} aria-label="Clear search">
                  <X size={15} className="text-slate-400" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between px-5 pb-2 pt-6">
            <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
              Recent chats
            </span>

            <History size={15} className="text-slate-500" />
          </div>

          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
            {historyLoading && conversations.length === 0 ? (
              <div className="space-y-3 py-2">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="skeleton h-10 w-full" />
                ))}
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
                <MessageSquare
                  size={26}
                  strokeWidth={1.5}
                  className="text-slate-600"
                />

                <p className="text-xs leading-5 text-slate-500">
                  {search
                    ? "No matching conversations."
                    : "Your conversations will appear here."}
                </p>
              </div>
            ) : (
              filteredConversations.map((chat) => {
                const active =
                  chat._id === conversationId && location.pathname === "/chat";

                return (
                  <div key={chat._id}>
                    {editingId === chat._id ? (
                      <div className="flex items-center gap-1 rounded-xl border border-blue-500/30 bg-blue-500/5 px-2 py-2">
                        <input
                          autoFocus
                          maxLength={100}
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleRename(chat._id);
                            }

                            if (e.key === "Escape") {
                              setEditingId(null);
                            }
                          }}
                          aria-label="Conversation title"
                          className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none"
                        />

                        <button
                          onClick={() => handleRename(chat._id)}
                          aria-label="Save title"
                          className="p-1 text-emerald-400"
                        >
                          <Check size={16} />
                        </button>

                        <button
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel rename"
                          className="p-1 text-slate-400"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <div
                        className={`group flex items-center rounded-xl transition-colors ${
                          active
                            ? "bg-blue-500/12 text-blue-300"
                            : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                        }`}
                      >
                        <button
                          onClick={() => handleOpen(chat._id)}
                          className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-3 text-left"
                        >
                          <MessageSquare size={15} className="shrink-0" />

                          <span className="truncate text-[13px]">
                            {chat.title || "New Conversation"}
                          </span>
                        </button>

                        <button
                          aria-label="Conversation options"
                          aria-expanded={menuId === chat._id}
                          onClick={() =>
                            setMenuId(menuId === chat._id ? null : chat._id)
                          }
                          className="mr-1 rounded-lg p-2 hover:bg-white/10"
                        >
                          <MoreHorizontal size={16} />
                        </button>
                      </div>
                    )}

                    {menuId === chat._id && (
                      <div className="animate-fade-in my-1 space-y-1 rounded-xl border border-white/10 bg-[#131e32] p-1.5">
                        <button
                          onClick={() => {
                            setEditingId(chat._id);
                            setEditTitle(chat.title || "");
                            setMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-300 hover:bg-white/5"
                        >
                          <Pencil size={14} />
                          Rename
                        </button>

                        <button
                          onClick={() => handleArchive(chat._id)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-amber-400 hover:bg-amber-500/10"
                        >
                          <Archive size={14} />
                          Archive
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {hasMore && (
              <button
                onClick={loadMoreConversations}
                disabled={historyLoading}
                className="flex w-full items-center justify-center gap-2 py-3 text-xs text-blue-400 hover:text-blue-300"
              >
                {historyLoading && (
                  <LoaderCircle size={14} className="animate-spin" />
                )}
                Load more
              </button>
            )}
          </div>
        </>
      )}

      {collapsed && (
        <div className="flex flex-1 flex-col items-center gap-3 pt-5">
          <button
            onClick={toggleSidebar}
            title="Chat history"
            aria-label="Chat history"
            className="rounded-xl p-3 text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <History size={20} />
          </button>
        </div>
      )}

      <div className="shrink-0 space-y-1 border-t border-white/8 p-3">
        <SidebarItem
          icon={Settings}
          label="Settings"
          to="/settings"
          collapsed={collapsed}
          onClick={closeMobile}
        />

        <SidebarItem
          icon={ShieldCheck}
          label="Admin login"
          to="/admin-login"
          collapsed={collapsed}
          onClick={closeMobile}
        />

        {!collapsed && (
          <div className="mt-3 rounded-xl border border-white/6 bg-white/3 px-3 py-3">
            <p className="text-xs font-medium text-slate-300">
              Brainware University
            </p>

            <p className="mt-1 text-[11px] text-slate-500">
              AI-powered campus helpdesk
            </p>
          </div>
        )}
      </div>
    </aside>
  );
};

export default UserSidebar;
