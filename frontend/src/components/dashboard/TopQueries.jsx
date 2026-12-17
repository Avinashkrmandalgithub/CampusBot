import { TrendingUp } from "lucide-react";

import { useAnalyticsStore } from "../../store/useAnalyticsStore";
import ProgressRow from "./ProgressRow";

const TopQueries = () => {
  const queries = useAnalyticsStore(
    (state) => state.dashboard?.topQueries
  );

  const data = (queries || []).slice(0, 6);

  const max = Math.max(
    1,
    ...data.map((item) => item.count)
  );

  return (
    <section className="min-w-0 rounded-2xl border border-white/8 bg-[#101827]/80 p-5 sm:p-6">
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <TrendingUp
            size={19}
            className="text-cyan-400"
          />

          <h3 className="font-semibold text-white">
            Most asked questions
          </h3>
        </div>

        <p className="mt-1.5 text-xs text-slate-500">
          Frequently asked questions this week
        </p>
      </div>

      {data.length ? (
        <div className="space-y-5">
          {data.map((item, index) => (
            <ProgressRow
              key={`${item.question}-${index}`}
              label={item.question}
              value={item.count}
              max={max}
            />
          ))}
        </div>
      ) : (
        <div className="py-14 text-center text-sm text-slate-500">
          No questions recorded yet.
        </div>
      )}
    </section>
  );
};

export default TopQueries;
