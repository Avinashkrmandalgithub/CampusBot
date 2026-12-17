import { History } from "lucide-react";
import { useAnalyticsStore } from "../../store/useAnalyticsStore";

const styles = {
  FAQ: "bg-blue-500/10 text-blue-400",
  Event: "bg-amber-500/10 text-amber-400",
  News: "bg-cyan-500/10 text-cyan-400",
  University: "bg-violet-500/10 text-violet-400",
};

const RecentUpdates = () => {
  const updates = useAnalyticsStore(
    (state) => state.dashboard?.recentUpdates
  );

  const data = (updates || []).slice(0, 6);

  return (
    <section className="min-w-0 rounded-2xl border border-white/8 bg-[#101827]/80 p-5 sm:p-6">
      <div className="mb-5">
        <div className="flex items-center gap-2">
          <History size={19} className="text-blue-400" />

          <h3 className="font-semibold text-white">
            Recent updates
          </h3>
        </div>

        <p className="mt-1.5 text-xs text-slate-500">
          Latest changes to campus content
        </p>
      </div>

      {!data.length ? (
        <p className="py-14 text-center text-sm text-slate-500">
          No updates available.
        </p>
      ) : (
        <div className="divide-y divide-white/5">
          {data.map((item) => (
            <div
              key={`${item.type}-${item.id}`}
              className="flex items-center justify-between gap-3 py-3.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-medium ${
                    styles[item.type] ||
                    "bg-slate-500/10 text-slate-400"
                  }`}
                >
                  {item.type}
                </span>

                <p
                  title={item.title}
                  className="truncate text-sm text-slate-300"
                >
                  {item.title}
                </p>
              </div>

              <span className="shrink-0 text-[11px] text-slate-500">
                {new Date(item.updatedAt).toLocaleDateString(
                  "en-IN",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    timeZone: "Asia/Kolkata",
                  }
                )}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default RecentUpdates;
