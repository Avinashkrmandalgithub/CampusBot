import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

import { ChartPie } from "lucide-react";

import { useAnalyticsStore } from "../../store/useAnalyticsStore";

const sourceConfig = {
  faq: {
    label: "FAQ",
    color: "#3b82f6",
  },

  university: {
    label: "University",
    color: "#22d3ee",
  },

  ai: {
    label: "Gemini AI",
    color: "#a78bfa",
  },

  event: {
    label: "Events",
    color: "#fbbf24",
  },

  news: {
    label: "News",
    color: "#2dd4bf",
  },

  clarification: {
    label: "Clarification",
    color: "#818cf8",
  },

  unresolved: {
    label: "Unresolved",
    color: "#fb7185",
  },

  unavailable: {
    label: "Unavailable",
    color: "#fb923c",
  },
};

const SourceChart = () => {
  const sources = useAnalyticsStore((state) => state.dashboard?.sources);

  const data = (sources || []).map((item) => ({
    ...item,

    name: sourceConfig[item.source]?.label || item.source,

    color: sourceConfig[item.source]?.color || "#64748b",
  }));

  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <section className="min-w-0 rounded-2xl border border-white/8 bg-[#101827]/80 p-4 sm:p-6">
      <div className="flex items-center gap-2">
        <ChartPie size={19} className="text-violet-400" />

        <h3 className="font-semibold text-white">Answer sources</h3>
      </div>

      <p className="mt-1.5 text-xs text-slate-500">
        Response distribution over seven days
      </p>

      {total === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-500">
          No conversation data yet.
        </div>
      ) : (
        <>
          <div className="relative h-51.25 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={63}
                  outerRadius={86}
                  paddingAngle={3}
                  stroke="none"
                  animationDuration={700}
                >
                  {data.map((item) => (
                    <Cell key={item.source} fill={item.color} />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    background: "#101827",
                    border: "1px solid #26354c",
                    borderRadius: "12px",
                    color: "#fff",
                  }}
                  itemStyle={{ color: "#e2e8f0" }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-semibold text-white">{total}</span>

              <span className="text-xs text-slate-500">Responses</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {data.map((item) => (
              <div
                key={item.source}
                className="flex min-w-0 items-center gap-2"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />

                <span className="truncate text-xs text-slate-400">
                  {item.name}
                </span>

                <span className="ml-auto text-xs font-medium text-slate-200">
                  {item.percentage}%
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default SourceChart;
