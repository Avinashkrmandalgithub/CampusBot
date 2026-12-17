import {
  MessageSquare,
  Users,
  BookOpen,
  CircleCheck,
  Clock3,
  Inbox,
  ThumbsUp,
  Sparkles,
} from "lucide-react";

import { useAnalyticsStore } from "../../store/useAnalyticsStore";
import StatCard from "./StatCard";

const StatsGrid = () => {
  const stats = useAnalyticsStore(
    (state) => state.dashboard?.stats
  );

  if (!stats) return null;

  const { today, weekly, feedback } = stats;

  const cards = [
    {
      title: "Queries today",
      value: today.queries.toLocaleString("en-IN"),
      description:
        today.growth === null
          ? "No previous-day baseline"
          : "vs yesterday",
      growth: today.growth,
      icon: MessageSquare,
      accent: "bg-blue-500/10 text-blue-400",
      gradient: "bg-blue-500/15",
    },

    {
      title: "Active sessions",
      value: today.activeSessions,
      description: "Unique sessions today",
      icon: Users,
      accent: "bg-violet-500/10 text-violet-400",
      gradient: "bg-violet-500/15",
    },

    {
      title: "Knowledge base",
      value: stats.totalFAQs,
      description: "Published FAQs",
      icon: BookOpen,
      accent: "bg-cyan-500/10 text-cyan-400",
      gradient: "bg-cyan-500/15",
    },

    {
      title: "Resolution rate",
      value: weekly.queries
        ? `${weekly.resolutionRate}%`
        : "—",
      description: `${weekly.resolved} resolved in 7 days`,
      icon: CircleCheck,
      accent: "bg-emerald-500/10 text-emerald-400",
      gradient: "bg-emerald-500/15",
    },

    {
      title: "Response time",
      value: weekly.queries
        ? weekly.averageResponseTime >= 1000
          ? `${(weekly.averageResponseTime / 1000).toFixed(2)}s`
          : `${weekly.averageResponseTime}ms`
        : "—",
      description: "7-day backend average",
      icon: Clock3,
      accent: "bg-orange-500/10 text-orange-400",
      gradient: "bg-orange-500/15",
    },

    {
      title: "Pending review",
      value: stats.pendingQueries,
      description: "Questions needing attention",
      icon: Inbox,
      accent: "bg-amber-500/10 text-amber-400",
      gradient: "bg-amber-500/15",
    },

    {
      title: "Satisfaction",
      value: feedback.total
        ? `${feedback.satisfactionRate}%`
        : "—",
      description: feedback.total
        ? `${feedback.total} ratings in 7 days`
        : "No feedback yet",
      icon: ThumbsUp,
      accent: "bg-pink-500/10 text-pink-400",
      gradient: "bg-pink-500/15",
    },

    {
      title: "AI responses",
      value: weekly.aiQueries,
      description: `${weekly.aiUsageRate}% of weekly queries`,
      icon: Sparkles,
      accent: "bg-indigo-500/10 text-indigo-400",
      gradient: "bg-indigo-500/15",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {cards.map((card, index) => (
        <StatCard
          key={card.title}
          {...card}
          index={index}
        />
      ))}
    </div>
  );
};

export default StatsGrid;
