import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  accent,
  gradient,
  growth,
  index = 0,
}) => {
  const hasGrowth = Number.isFinite(growth);

  const GrowthIcon =
    growth > 0 ? TrendingUp : growth < 0 ? TrendingDown : Minus;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: index * 0.04,
      }}
      className="group relative min-w-0 overflow-hidden rounded-2xl border border-white/8 bg-[#101827]/85 p-4 transition-colors hover:border-white/15 sm:p-5"
    >
      <div
        className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full blur-3xl ${gradient}`}
      />

      <div className="relative flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-400 sm:text-sm">{title}</p>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accent}`}
        >
          <Icon size={20} strokeWidth={1.8} />
        </div>
      </div>

      <h2 className="relative mt-4 text-2xl font-semibold tracking-tight text-white tabular-nums sm:text-3xl">
        {value}
      </h2>

      <div className="relative mt-3 flex flex-wrap items-center gap-2">
        {hasGrowth && (
          <span
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
              growth > 0
                ? "bg-emerald-500/10 text-emerald-400"
                : growth < 0
                  ? "bg-red-500/10 text-red-400"
                  : "bg-slate-500/10 text-slate-400"
            }`}
          >
            <GrowthIcon size={12} />
            {growth > 0 ? "+" : ""}
            {growth}%
          </span>
        )}

        <p className="text-[11px] leading-5 text-slate-500">{description}</p>
      </div>
    </motion.article>
  );
};

export default StatCard;
