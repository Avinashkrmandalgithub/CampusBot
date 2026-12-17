import { NavLink } from "react-router-dom";

const SidebarItem = ({ icon: Icon, label, to, collapsed = false, onClick }) => {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      title={collapsed ? label : undefined}
      aria-label={label}
      className={({ isActive }) => `
        group relative flex items-center
        ${collapsed ? "justify-center px-2" : "gap-3 px-3"}
        min-h-11 rounded-xl
        text-sm font-medium
        transition-all duration-200
        ${
          isActive
            ? "bg-blue-500/12 text-blue-300"
            : "text-slate-400 hover:bg-white/5 hover:text-white"
        }
      `}
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span className="absolute left-0 h-5 w-0.75 rounded-full bg-blue-400 shadow-[0_0_12px_#3b82f6]" />
          )}

          <Icon
            size={19}
            strokeWidth={1.8}
            className={`shrink-0 ${
              isActive ? "text-blue-400" : "group-hover:text-blue-300"
            }`}
          />

          {!collapsed && <span className="truncate">{label}</span>}
        </>
      )}
    </NavLink>
  );
};

export default SidebarItem;
