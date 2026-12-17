import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { Activity } from "lucide-react";
import { useAnalyticsStore } from "../../store/useAnalyticsStore";

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;

  const data = payload[0].payload;

  return (
    <div className="min-w-44 rounded-xl border border-white/10 bg-[#101827] p-4 shadow-2xl">
      <p className="mb-3 text-xs font-medium text-slate-400">{data.date}</p>

      <div className="space-y-2 text-xs">
        <div className="flex justify-between gap-6">
          <span className="text-blue-400">Queries</span>
          <strong>{data.queries}</strong>
        </div>

        <div className="flex justify-between gap-6">
          <span className="text-emerald-400">Resolved</span>
          <strong>{data.resolved}</strong>
        </div>

        <div className="flex justify-between gap-6">
          <span className="text-amber-400">Unresolved</span>
          <strong>{data.unresolved}</strong>
        </div>

        <div className="flex justify-between gap-6">
          <span className="text-violet-400">AI responses</span>
          <strong>{data.aiQueries}</strong>
        </div>
      </div>
    </div>
  );
};

const WeeklyChart = () => {
  const dashboard = useAnalyticsStore((state) => state.dashboard);

  const data = dashboard?.weeklyTrend || [];

  return (
    <section className="min-w-0 rounded-2xl border border-white/8 bg-[#101827]/80 p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity size={19} className="text-blue-400" />

            <h3 className="font-semibold text-white">Conversation activity</h3>
          </div>

          <p className="mt-1.5 text-xs text-slate-500">Last seven days · IST</p>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-blue-400" />
            Queries
          </span>

          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Resolved
          </span>
        </div>
      </div>

      <div className="h-65 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 10,
              left: -20,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient id="queryGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.35} />

                <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>

              <linearGradient id="resolvedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34d399" stopOpacity={0.2} />

                <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="#1e293b"
              strokeDasharray="4 4"
            />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              dy={10}
            />

            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94a3b8", fontSize: 12 }}
            />

            <Tooltip
              content={<CustomTooltip />}
              cursor={{
                stroke: "#475569",
                strokeDasharray: "4 4",
              }}
            />

            <Area
              type="monotone"
              dataKey="queries"
              stroke="#60a5fa"
              strokeWidth={2.5}
              fill="url(#queryGradient)"
              animationDuration={700}
              activeDot={{ r: 5 }}
            />

            <Area
              type="monotone"
              dataKey="resolved"
              stroke="#34d399"
              strokeWidth={2.5}
              fill="url(#resolvedGradient)"
              animationDuration={700}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export default WeeklyChart;
