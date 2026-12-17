import { Link } from "react-router-dom";

import { BookOpen, Newspaper, CalendarPlus, ArrowUpRight } from "lucide-react";

const actions = [
  {
    title: "Manage FAQs",
    description: "Update the knowledge base",
    icon: BookOpen,
    path: "/faqs",
    style: "bg-blue-500/10 text-blue-400",
  },
  {
    title: "Manage notices",
    description: "Publish university announcements",
    icon: Newspaper,
    path: "/news",
    style: "bg-cyan-500/10 text-cyan-400",
  },
  {
    title: "Manage events",
    description: "Schedule campus activities",
    icon: CalendarPlus,
    path: "/events",
    style: "bg-violet-500/10 text-violet-400",
  },
];

const QuickActions = () => {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {actions.map((action) => {
        const Icon = action.icon;

        return (
          <Link
            key={action.path}
            to={action.path}
            className="glass-card group flex items-center gap-4 p-5"
          >
            <div className={`rounded-xl p-3 ${action.style}`}>
              <Icon size={22} />
            </div>

            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-semibold text-white">
                {action.title}
              </h4>

              <p className="mt-1 text-xs text-slate-400">
                {action.description}
              </p>
            </div>

            <ArrowUpRight
              size={18}
              className="shrink-0 text-slate-500 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-blue-400"
            />
          </Link>
        );
      })}
    </div>
  );
};

export default QuickActions;
