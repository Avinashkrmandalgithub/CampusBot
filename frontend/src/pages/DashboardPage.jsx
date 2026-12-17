import { useEffect } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

import { useAnalyticsStore } from "../store/useAnalyticsStore";

import DashboardHeader from "../components/dashboard/DashboardHeader";
import StatsGrid from "../components/dashboard/StatsGrid";
import WeeklyChart from "../components/dashboard/WeeklyChart";
import SourceChart from "../components/dashboard/SourceChart";
import RecentUpdates from "../components/dashboard/RecentUpdates";
import TopQueries from "../components/dashboard/TopQueries";
import QuickActions from "../components/dashboard/QuickActions";
import PendingQueries from "../components/dashboard/PendingQueries";

const DashboardSkeleton = () => (
  <div className="space-y-5">
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="skeleton h-40 w-full"
        />
      ))}
    </div>

    <div className="grid gap-5 xl:grid-cols-3">
      <div className="skeleton h-80 xl:col-span-2" />
      <div className="skeleton h-80" />
    </div>

    <div className="grid gap-5 xl:grid-cols-2">
      <div className="skeleton h-72" />
      <div className="skeleton h-72" />
    </div>
  </div>
);

const DashboardPage = () => {
  const {
    dashboard,
    loading,
    error,
    refreshAll,
    resetAnalytics,
  } = useAnalyticsStore();

  useEffect(() => {
    refreshAll();

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        const state = useAnalyticsStore.getState();

        if (
          !state.loading &&
          !state.refreshing &&
          !state.actionLoading
        ) {
          refreshAll();
        }
      }
    }, 60000);

    return () => {
      clearInterval(interval);
      resetAnalytics();
    };
  }, [refreshAll, resetAnalytics]);

  return (
    <section className="mx-auto w-full max-w-400 space-y-6 py-6 sm:py-8 lg:px-3">
      <DashboardHeader />

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <div className="flex items-center gap-3 text-sm text-red-400">
            <AlertCircle size={18} />

            {error}
          </div>

          <button
            onClick={refreshAll}
            className="flex items-center gap-2 rounded-lg bg-red-500/10 px-4 py-2 text-xs text-red-300"
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {loading && !dashboard ? (
        <DashboardSkeleton />
      ) : dashboard ? (
        <>
          <StatsGrid />

          <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
              <WeeklyChart />
            </div>

            <SourceChart />
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
            <TopQueries />
            <RecentUpdates />
          </div>
          
          <PendingQueries />

          <div>
            <h3 className="mb-4 text-base font-semibold text-white">
              Quick actions
            </h3>

            <QuickActions />
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/6 py-4 text-xs text-slate-500">
            <span>CampusBot Analytics</span>

            <span>
              Auto-refresh every 60 seconds
            </span>
          </footer>
        </>
      ) : null}
    </section>
  );
};

export default DashboardPage;
