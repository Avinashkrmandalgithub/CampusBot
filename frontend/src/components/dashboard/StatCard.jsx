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
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.25,
        delay: index * 0.035,
      }}
      className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/8 bg-[#101827]/85 p-3 transition-colors hover:border-blue-400/25 sm:p-4"
    >
      <div
        className={`pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full blur-3xl ${gradient}`}
      />

      <div className="relative flex items-center justify-between gap-2">
        <p className="min-w-0 text-[11px] leading-4 font-medium text-slate-400 sm:text-[13px]">
          {title}
        </p>

        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl sm:h-9 sm:w-9 ${accent}`}
        >
          <Icon size={17} strokeWidth={1.8} />
        </div>
      </div>

      <h2 className="relative mt-2 wrap-anywhere text-[23px] leading-tight font-semibold tracking-tight text-white tabular-nums sm:text-[27px]">
        {value}
      </h2>

      <div className="relative mt-auto flex flex-wrap items-center gap-1.5 pt-2">
        {hasGrowth && (
          <span
            className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
              growth > 0
                ? "bg-emerald-500/10 text-emerald-400"
                : growth < 0
                  ? "bg-red-500/10 text-red-400"
                  : "bg-slate-500/10 text-slate-400"
            }`}
          >
            <GrowthIcon size={11} />
            {growth > 0 ? "+" : ""}
            {Number(growth.toFixed(1))}%
          </span>
        )}

        <p className="text-[10px] leading-4 text-slate-400 sm:text-[11px]">
          {description}
        </p>
      </div>
    </motion.article>
  );
};

export default StatCard;
