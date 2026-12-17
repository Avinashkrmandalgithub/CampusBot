import { useNavigate } from "react-router-dom";

import {
  Bot,
  MessageSquare,
  LayoutDashboard,
  HelpCircle,
  GraduationCap,
  Newspaper,
  Calendar,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  X,
} from "lucide-react";

import { useAdminAuthStore } from "../../store/useAdminAuthStore";
import { useChatStore } from "../../store/useChatStore";

import SidebarItem from "./SidebarItem";

const navigation = [
  {
    icon: LayoutDashboard,
    label: "Dashboard",
    to: "/dashboard",
  },
  {
    icon: MessageSquare,
    label: "Campus chat",
    to: "/chat",
  },
  {
    icon: HelpCircle,
    label: "Knowledge base",
    to: "/faqs",
  },
  {
    icon: GraduationCap,
    label: "University info",
    to: "/university",
  },
  {
    icon: Newspaper,
    label: "News & notices",
    to: "/news",
  },
  {
    icon: Calendar,
    label: "Events",
    to: "/events",
  },
];

const AdminSidebar = ({
  collapsed = false,
  toggleSidebar,
  closeMobile,
  mobile = false,
}) => {
  const navigate = useNavigate();

  const { admin, logoutAdmin, loading } = useAdminAuthStore();

  const newChat = useChatStore((state) => state.newChat);

  const handleLogout = async () => {
    const success = await logoutAdmin();

    if (success) {
      newChat();
      closeMobile?.();
      navigate("/admin-login", { replace: true });
    }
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
            <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-linear-to-br from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/15">
              <Bot size={23} className="text-white" />
            </div>

            <div>
              <h1 className="text-[17px] font-bold tracking-tight text-white">
                Campus<span className="text-blue-400">Bot</span>
              </h1>

              <p className="text-[11px] text-slate-400">Admin workspace</p>
            </div>
          </div>
        )}

        <button
          onClick={mobile ? closeMobile : toggleSidebar}
          aria-label={mobile ? "Close sidebar" : "Toggle sidebar"}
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

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 lg:px-3">
        {!collapsed && (
          <p className="px-3 pt-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 lg:pt-5 lg:pb-3 lg:text-[11px]">
            Workspace
          </p>
        )}

        <nav className="space-y-1.5">
          {navigation.map((item) => (
            <SidebarItem
              key={item.to}
              {...item}
              collapsed={collapsed}
              onClick={closeMobile}
            />
          ))}
        </nav>

      <div className="my-2 border-t border-white/8 lg:my-5" />

        {!collapsed && (
          <p className="px-3 pb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            System
          </p>
        )}

        <SidebarItem
          icon={Settings}
          label="Settings"
          to="/settings"
          collapsed={collapsed}
          onClick={closeMobile}
        />
      </div>

      <div className="shrink-0 border-t border-white/8 p-3">
        {!collapsed && (
          <div className="mb-3 flex items-center gap-3 rounded-xl border border-blue-500/10 bg-blue-500/5 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500/15 text-blue-400">
              <ShieldCheck size={21} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">
                {admin?.name || "Administrator"}
              </p>

              <p className="truncate text-[11px] text-slate-400">
                {admin?.email}
              </p>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          disabled={loading}
          title="Sign out"
          aria-label="Sign out"
          className={`flex w-full items-center rounded-xl px-3 py-3 text-sm text-red-400 hover:bg-red-500/10 ${
            collapsed ? "justify-center" : "gap-3"
          }`}
        >
          <LogOut size={18} />

          {!collapsed && <span>{loading ? "Signing out..." : "Sign out"}</span>}
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
