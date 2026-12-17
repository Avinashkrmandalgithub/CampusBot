import { useEffect, useRef, useState } from "react";

import { Outlet, useLocation, useNavigate } from "react-router-dom";

import { Menu, Bot, SquarePen } from "lucide-react";

import AdminSidebar from "../components/sidebar/AdminSidebar";
import UserSidebar from "../components/sidebar/UserSidebar";

import { useAdminAuthStore } from "../store/useAdminAuthStore";
import { useChatStore } from "../store/useChatStore";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/faqs": "FAQs",
  "/events": "Events",
  "/news": "News",
  "/university": "Knowledge Base",
  "/settings": "Settings",
};

const CampusBotLayout = () => {
  const [collapsed, setCollapsed] = useState(false);

  const drawerRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();

  const admin = useAdminAuthStore((state) => state.admin);

  const fetchConversations = useChatStore((state) => state.fetchConversations);

  const newChat = useChatStore((state) => state.newChat);

  const Sidebar = admin ? AdminSidebar : UserSidebar;

  const isChatPage = location.pathname === "/chat";

  const openMobile = () => {
    if (drawerRef.current && !drawerRef.current.open) {
      drawerRef.current.showModal();
    }
  };

  const closeMobile = () => {
    drawerRef.current?.close();
  };

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    drawerRef.current?.close();
  }, [location.pathname]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");

    const handleResize = (event) => {
      if (event.matches) {
        drawerRef.current?.close();
      }
    };

    media.addEventListener("change", handleResize);

    return () => {
      media.removeEventListener("change", handleResize);
    };
  }, []);

  return (
    <div className="campus-background relative flex h-dvh w-full overflow-hidden text-slate-100">
      <div
        className={`
          relative z-20 hidden h-full shrink-0
          border-r border-white/8
          transition-[width] duration-300 ease-out
          lg:block
          ${collapsed ? "w-19" : "w-60 xl:w-64 2xl:w-68"}
        `}
      >
        <Sidebar
          collapsed={collapsed}
          toggleSidebar={() => setCollapsed((value) => !value)}
          closeMobile={closeMobile}
        />
      </div>

      <dialog
        ref={drawerRef}
        aria-label="Navigation menu"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeMobile();
          }
        }}
        className="cb-drawer fixed inset-y-0 left-0 m-0 overflow-hidden border-r border-white/10 p-0 text-white backdrop:bg-black/65 backdrop:backdrop-blur-sm"
      >
        <Sidebar mobile collapsed={false} closeMobile={closeMobile} />
      </dialog>

      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header
          className="shrink-0 border-b border-white/8 bg-[#080f1e]/90 backdrop-blur-xl lg:hidden"
          style={{
            paddingTop: "env(safe-area-inset-top)",
          }}
        >
          <div className="flex h-14 items-center justify-between gap-3 px-2 sm:h-16 sm:px-4">
            <button
              onClick={openMobile}
              aria-label="Open navigation"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-300 transition hover:bg-white/5"
            >
              <Menu size={22} />
            </button>

            <div className="flex min-w-0 items-center justify-center gap-2">
              {isChatPage ? (
                <>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-500/10">
                    <Bot size={20} className="text-blue-400" />
                  </div>

                  <span className="text-base font-bold tracking-tight">
                    Campus
                    <span className="text-blue-400">Bot</span>
                  </span>
                </>
              ) : (
                <span className="truncate text-base font-semibold">
                  {pageTitles[location.pathname] || "CampusBot"}
                </span>
              )}
            </div>

            <button
              onClick={() => {
                newChat();
                navigate("/chat");
              }}
              aria-label="New conversation"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-300 transition hover:bg-white/5"
            >
              <SquarePen size={20} />
            </button>
          </div>
        </header>

        <div
          className={`flex min-h-0 min-w-0 flex-1 flex-col ${
            isChatPage
              ? "overflow-hidden"
              : "overflow-y-auto overscroll-contain px-3 sm:px-5 lg:px-6"
          }`}
          style={{
            paddingBottom: "env(safe-area-inset-bottom)",
          }}
        >
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default CampusBotLayout;
