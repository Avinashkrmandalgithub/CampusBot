import { useState } from "react";

import {
  Inbox,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CircleCheck,
  MessageSquareWarning,
  LoaderCircle,
} from "lucide-react";

import { useAnalyticsStore } from "../../store/useAnalyticsStore";
import ConvertFAQModal from "./ConvertFAQModal";

const PendingQueries = () => {
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const {
    pendingQueries,
    pagination,
    pendingLoading,
    pendingError,
    actionLoading,
    fetchPendingQueries,
    ignoreQuery,
  } = useAnalyticsStore();

  const handleIgnore = async (id) => {
    const success = await ignoreQuery(id);

    if (success) {
      setConfirmId(null);
    }
  };

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-white/8 bg-[#101827]/80">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/6 p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-amber-500/10 p-2.5">
              <Inbox size={20} className="text-amber-400" />
            </div>

            <h3 className="text-base font-semibold text-white">
              Pending questions
            </h3>

            <span className="rounded-full border border-amber-500/15 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-400">
              {pagination?.total ?? 0}
            </span>
          </div>

          <p className="mt-2 text-xs leading-5 text-slate-400">
            Review unanswered questions and improve CampusBot's knowledge base.
          </p>
        </div>

        <button
          onClick={() => fetchPendingQueries(pagination?.page || 1)}
          disabled={pendingLoading}
          title="Refresh questions"
          aria-label="Refresh questions"
          className="rounded-xl border border-white/8 bg-white/3 p-2.5 text-slate-400 hover:bg-white/8 hover:text-white"
        >
          <RefreshCw
            size={17}
            className={pendingLoading ? "animate-spin" : ""}
          />
        </button>
      </div>

      {pendingLoading && !pendingQueries.length ? (
        <div className="space-y-4 p-6">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="skeleton h-16 w-full" />
          ))}
        </div>
      ) : pendingError ? (
        <div className="flex flex-col items-center gap-3 py-12">
          <MessageSquareWarning size={32} className="text-red-400" />

          <p className="text-sm text-red-400">{pendingError}</p>

          <button
            onClick={() => fetchPendingQueries()}
            className="text-sm text-blue-400 hover:text-blue-300"
          >
            Try again
          </button>
        </div>
      ) : pendingQueries.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 px-5 py-14 text-center">
          <div className="rounded-2xl bg-emerald-500/10 p-4">
            <CircleCheck size={32} className="text-emerald-400" />
          </div>

          <h4 className="font-semibold text-slate-200">You're all caught up</h4>

          <p className="text-sm text-slate-500">
            No pending questions require your attention.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/6">
          {pendingQueries.map((query) => {
            const sensitive =
              query.question === "[SENSITIVE QUESTION]" ||
              query.question === "[EMPTY]";

            return (
              <div
                key={query._id}
                className="flex flex-col gap-4 p-5 transition-colors hover:bg-white/2 sm:px-6 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-2.5 flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-blue-500/10 px-2.5 py-1 text-[11px] font-medium capitalize text-blue-400">
                      {query.intent || "General"}
                    </span>

                    {query.course && (
                      <span className="rounded-md bg-violet-500/10 px-2.5 py-1 text-[11px] text-violet-400">
                        {query.course}
                      </span>
                    )}

                    {query.semester && (
                      <span className="rounded-md bg-cyan-500/10 px-2.5 py-1 text-[11px] text-cyan-400">
                        Sem {query.semester}
                      </span>
                    )}

                    <span className="rounded-md bg-white/5 px-2.5 py-1 text-[11px] capitalize text-slate-400">
                      {query.language}
                    </span>

                    {query.feedback === "negative" && (
                      <span className="rounded-md bg-red-500/10 px-2.5 py-1 text-[11px] text-red-400">
                        Negative feedback
                      </span>
                    )}
                  </div>

                  <p className="wrap-anywhere text-sm font-medium leading-6 text-slate-100">
                    {query.question}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                    <span>
                      {new Date(query.createdAt).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "Asia/Kolkata",
                      })}
                    </span>

                    <span className="capitalize">{query.source}</span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {!sensitive && (
                    <button
                      onClick={() => setSelectedQuery(query)}
                      disabled={actionLoading}
                      className="flex items-center gap-2 rounded-xl border border-blue-500/20 bg-blue-500/10 px-4 py-2.5 text-xs font-medium text-blue-300 hover:bg-blue-500/20"
                    >
                      <Plus size={15} />
                      Convert to FAQ
                    </button>
                  )}

                  {confirmId === query._id ? (
                    <>
                      <button
                        onClick={() => handleIgnore(query._id)}
                        disabled={actionLoading}
                        className="rounded-xl bg-red-500/15 px-3 py-2.5 text-xs text-red-400"
                      >
                        {actionLoading ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          "Confirm ignore"
                        )}
                      </button>

                      <button
                        onClick={() => setConfirmId(null)}
                        disabled={actionLoading}
                        aria-label="Cancel"
                        className="rounded-lg p-2 text-slate-400 hover:bg-white/5"
                      >
                        <X size={16} />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setConfirmId(query._id)}
                      disabled={actionLoading}
                      className="rounded-xl border border-white/8 px-4 py-2.5 text-xs text-slate-400 hover:border-red-500/20 hover:bg-red-500/5 hover:text-red-400"
                    >
                      Ignore
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {pagination?.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-white/6 px-5 py-4">
          <p className="text-xs text-slate-400">
            Page {pagination.page} of {pagination.totalPages}
          </p>

          <div className="flex gap-2">
            <button
              onClick={() => fetchPendingQueries(pagination.page - 1)}
              disabled={pagination.page <= 1 || pendingLoading}
              aria-label="Previous page"
              className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/5 disabled:opacity-30"
            >
              <ChevronLeft size={17} />
            </button>

            <button
              onClick={() => fetchPendingQueries(pagination.page + 1)}
              disabled={!pagination.hasMore || pendingLoading}
              aria-label="Next page"
              className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/5 disabled:opacity-30"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      )}

      {selectedQuery && (
        <ConvertFAQModal
          key={selectedQuery._id}
          query={selectedQuery}
          onClose={() => setSelectedQuery(null)}
        />
      )}
    </section>
  );
};

export default PendingQueries;
