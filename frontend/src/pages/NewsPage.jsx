import { useEffect, useMemo, useState } from "react";

import {
  Plus,
  Search,
  Newspaper,
  Star,
  Clock3,
  CircleCheck,
  RefreshCw,
  X,
  AlertCircle,
} from "lucide-react";

import { useNewsStore } from "../store/useNewsStore";

import NewsCard from "../components/news/NewsCard";
import NewsModal from "../components/news/NewsModal";
import DeleteNewsModal from "../components/news/DeleteNewsModal";

const categories = ["All", "Exam", "Holiday", "Notice", "Admission", "General"];

const formatDate = (date) =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));

const NewsPage = () => {
  const { news, loading, error, fetchNews } = useNewsStore();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("all");

  const [openAdd, setOpenAdd] = useState(false);
  const [editingNews, setEditingNews] = useState(null);
  const [deletingNews, setDeletingNews] = useState(null);

  const today = formatDate(new Date());

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const filteredNews = useMemo(() => {
    const query = search.trim().toLowerCase();

    return news
      .filter((item) => {
        const matchesSearch = `${item.title} ${item.desc} ${item.category}`
          .toLowerCase()
          .includes(query);

        const matchesCategory =
          category === "All" || item.category === category;

        const scheduled = formatDate(item.date) > today;

        let matchesStatus = true;

        if (status === "highlighted") {
          matchesStatus = item.highlight;
        }

        if (status === "published") {
          matchesStatus = !scheduled;
        }

        if (status === "scheduled") {
          matchesStatus = scheduled;
        }

        return matchesSearch && matchesCategory && matchesStatus;
      })
      .sort((a, b) => {
        if (Boolean(a.highlight) !== Boolean(b.highlight)) {
          return Number(Boolean(b.highlight)) - Number(Boolean(a.highlight));
        }

        return new Date(b.date) - new Date(a.date);
      });
  }, [news, search, category, status, today]);

  const publishedCount = news.filter(
    (item) => formatDate(item.date) <= today,
  ).length;

  const scheduledCount = news.length - publishedCount;

  const highlightedCount = news.filter((item) => item.highlight).length;

  const stats = [
    {
      title: "Total notices",
      value: news.length,
      icon: Newspaper,
      style: "bg-blue-500/10 text-blue-400",
    },
    {
      title: "Published",
      value: publishedCount,
      icon: CircleCheck,
      style: "bg-emerald-500/10 text-emerald-400",
    },
    {
      title: "Scheduled",
      value: scheduledCount,
      icon: Clock3,
      style: "bg-violet-500/10 text-violet-400",
    },
    {
      title: "Highlighted",
      value: highlightedCount,
      icon: Star,
      style: "bg-amber-500/10 text-amber-400",
    },
  ];

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setStatus("all");
  };

  return (
    <section className="mx-auto w-full max-w-375 space-y-6 py-7 lg:px-3">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-400">
            Campus communication
          </p>

          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            News & notices
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Publish and manage university announcements.
          </p>
        </div>

        <button
          onClick={() => setOpenAdd(true)}
          disabled={loading}
          className="primary-button flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium"
        >
          <Plus size={18} />
          Create notice
        </button>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#101827]/80 p-4 sm:p-5"
            >
              <div>
                <p className="text-xs text-slate-400">{item.title}</p>

                <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                  {loading ? "—" : item.value}
                </h2>
              </div>

              <div className={`rounded-xl p-2.5 sm:p-3 ${item.style}`}>
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-4 rounded-2xl border border-white/8 bg-[#101827]/70 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-white/10 bg-[#080f1e] px-4 focus-within:border-blue-500/40">
            <Search size={18} className="shrink-0 text-slate-500" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search announcements..."
              aria-label="Search announcements"
              className="h-12 min-w-0 flex-1 bg-transparent text-sm text-white outline-none focus-visible:outline-none"
            />

            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search">
                <X size={16} className="text-slate-400" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              aria-label="Filter by publication status"
              className="h-12 flex-1 rounded-xl border border-white/10 bg-[#080f1e] px-4 text-sm text-slate-300 outline-none"
            >
              <option value="all">All notices</option>
              <option value="published">Published</option>
              <option value="scheduled">Scheduled</option>
              <option value="highlighted">Highlighted</option>
            </select>

            <button
              onClick={fetchNews}
              disabled={loading}
              aria-label="Refresh notices"
              title="Refresh notices"
              className="rounded-xl border border-white/10 p-3.5 text-slate-400 hover:bg-white/5 hover:text-white"
            >
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((item) => {
            const count =
              item === "All"
                ? news.length
                : news.filter((notice) => notice.category === item).length;

            return (
              <button
                key={item}
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium ${
                  category === item
                    ? "border-blue-500/25 bg-blue-500/15 text-blue-300"
                    : "border-white/8 text-slate-400 hover:bg-white/5"
                }`}
              >
                {item}

                <span className="text-[10px] opacity-70">{count}</span>
              </button>
            );
          })}

          {(search || category !== "All" || status !== "all") && (
            <button
              onClick={resetFilters}
              className="px-3 py-2 text-xs text-blue-400 hover:text-blue-300"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/15 bg-red-500/5 p-4">
          <div className="flex items-center gap-2 text-sm text-red-400">
            <AlertCircle size={18} />
            {error}
          </div>

          <button onClick={fetchNews} className="text-sm text-red-300">
            Retry
          </button>
        </div>
      )}

      {!loading && (
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">Announcements</h2>

          <span className="text-xs text-slate-500">
            {filteredNews.length} results
          </span>
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton h-64 w-full" />
          ))}
        </div>
      ) : filteredNews.length > 0 ? (
        <div className="grid items-start gap-5 pb-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredNews.map((item) => (
            <NewsCard
              key={item._id}
              news={item}
              scheduled={formatDate(item.date) > today}
              onEdit={() => setEditingNews(item)}
              onDelete={() => setDeletingNews(item)}
            />
          ))}
        </div>
      ) : !error ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-white/10 bg-white/2 px-5 py-20 text-center">
          <div className="rounded-2xl bg-blue-500/10 p-5">
            <Newspaper size={32} className="text-blue-400" />
          </div>

          <h3 className="text-lg font-semibold">No notices found</h3>

          <p className="text-sm text-slate-500">
            {news.length
              ? "Try changing your filters."
              : "Create your first university announcement."}
          </p>

          <button
            onClick={news.length ? resetFilters : () => setOpenAdd(true)}
            className="primary-button flex items-center gap-2 px-5 py-2.5 text-sm"
          >
            {news.length ? (
              "Clear filters"
            ) : (
              <>
                <Plus size={16} />
                Create notice
              </>
            )}
          </button>
        </div>
      ) : null}

      {openAdd && <NewsModal onClose={() => setOpenAdd(false)} />}

      {editingNews && (
        <NewsModal news={editingNews} onClose={() => setEditingNews(null)} />
      )}

      {deletingNews && (
        <DeleteNewsModal
          news={deletingNews}
          onClose={() => setDeletingNews(null)}
        />
      )}
    </section>
  );
};

export default NewsPage;
