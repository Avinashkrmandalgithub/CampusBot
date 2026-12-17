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

const formatNumber = (value = 0) => Number(value).toLocaleString("en-IN");

const formatTime = (value) => {
  if (!Number.isFinite(value)) return "—";

  return value >= 1000
    ? `${(value / 1000).toFixed(2)}s`
    : `${Math.round(value)}ms`;
};

const StatsGrid = () => {
  const stats = useAnalyticsStore((state) => state.dashboard?.stats);

  if (!stats) return null;

  const { today = {}, weekly = {}, feedback = {} } = stats;

  const totalFAQs = stats.totalFAQs ?? 0;

  const universityEntries = stats.totalUniversityInfo ?? 0;

  const totalKnowledge = totalFAQs + universityEntries;

  const cards = [
    {
      title: "Queries today",
      value: formatNumber(today.queries),
      description: Number.isFinite(today.growth)
        ? "vs yesterday"
        : "Today's activity",
      growth: today.growth,
      icon: MessageSquare,
      accent: "bg-blue-500/10 text-blue-400",
      gradient: "bg-blue-500/15",
    },

    {
      title: "Active sessions",
      value: formatNumber(today.activeSessions),
      description: "Unique sessions today",
      icon: Users,
      accent: "bg-violet-500/10 text-violet-400",
      gradient: "bg-violet-500/15",
    },

    {
      title: "Knowledge base",
      value: formatNumber(totalKnowledge),
      description: `${totalFAQs} FAQs · ${universityEntries} university entries`,
      icon: BookOpen,
      accent: "bg-cyan-500/10 text-cyan-400",
      gradient: "bg-cyan-500/15",
    },

    {
      title: "Resolution rate",
      value: weekly.queries ? `${weekly.resolutionRate}%` : "—",
      description: `${weekly.resolved ?? 0} resolved in 7 days`,
      icon: CircleCheck,
      accent: "bg-emerald-500/10 text-emerald-400",
      gradient: "bg-emerald-500/15",
    },

    {
      title: "Response time",
      value: weekly.queries ? formatTime(weekly.averageResponseTime) : "—",
      description: "7-day average",
      icon: Clock3,
      accent: "bg-orange-500/10 text-orange-400",
      gradient: "bg-orange-500/15",
    },

    {
      title: "Pending review",
      value: formatNumber(stats.pendingQueries),
      description: "Awaiting admin review",
      icon: Inbox,
      accent: "bg-amber-500/10 text-amber-400",
      gradient: "bg-amber-500/15",
    },

    {
      title: "Satisfaction",
      value: feedback.total ? `${feedback.satisfactionRate}%` : "—",
      description: feedback.total
        ? `${feedback.total} ratings in 7 days`
        : "No feedback yet",
      icon: ThumbsUp,
      accent: "bg-pink-500/10 text-pink-400",
      gradient: "bg-pink-500/15",
    },

    {
      title: "AI responses",
      value: formatNumber(weekly.aiQueries),
      description: `${weekly.aiUsageRate ?? 0}% of weekly queries`,
      icon: Sparkles,
      accent: "bg-indigo-500/10 text-indigo-400",
      gradient: "bg-indigo-500/15",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4 xl:gap-4">
      {cards.map((card, index) => (
        <StatCard key={card.title} {...card} index={index} />
      ))}
    </div>
  );
};

export default StatsGrid;
