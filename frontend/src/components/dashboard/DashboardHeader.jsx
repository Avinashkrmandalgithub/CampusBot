import { RefreshCw, Activity } from "lucide-react";
import { useAnalyticsStore } from "../../store/useAnalyticsStore";

const DashboardHeader = () => {
  const { refreshAll, refreshing, loading, lastUpdated } = useAnalyticsStore();

  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-2">
          <Activity size={15} className="text-blue-400" />

          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-400">
            Admin workspace
          </span>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Analytics overview
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Monitor conversations, knowledge and student feedback.
        </p>
      </div>

      <div className="flex items-center gap-4">
        {lastUpdated && (
          <div className="hidden text-right sm:block">
            <p className="text-[11px] text-slate-500">Last updated</p>

            <p className="mt-1 text-xs text-slate-300">
              {lastUpdated.toLocaleTimeString("en-IN")}
            </p>
          </div>
        )}

        <button
          onClick={refreshAll}
          disabled={loading || refreshing}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-blue-500/30 hover:bg-blue-500/10"
        >
          <RefreshCw
            size={16}
            className={loading || refreshing ? "animate-spin" : ""}
          />

          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>
    </header>
  );
};

export default DashboardHeader;
