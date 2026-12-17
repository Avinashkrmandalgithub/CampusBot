import { useEffect, useMemo, useState } from "react";

import {
  Plus,
  Search,
  BookOpen,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  Tags,
  Layers,
  AlertCircle,
} from "lucide-react";

import FaqTable from "../components/faq/FaqTable";
import FaqModal from "../components/faq/FaqModal";

import { useFaqStore } from "../store/useFaqStore";

const categories = [
  "All",
  "Exams",
  "Fees",
  "Admissions",
  "Hostel",
  "Library",
  "General",
];

const PAGE_SIZE = 10;

const FaqPage = () => {
  const { faqs, loading, error, fetchFaqs } = useFaqStore();

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    fetchFaqs();
  }, [fetchFaqs]);

  const filteredFaqs = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = faqs.filter((faq) => {
      const matchesCategory = category === "All" || faq.category === category;

      const searchableText = [
        faq.question,
        faq.answer,
        faq.category,
        ...(faq.tags || []),
      ]
        .join(" ")
        .toLowerCase();

      return matchesCategory && searchableText.includes(query);
    });

    if (sort === "oldest") {
      result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sort === "alphabetical") {
      result.sort((a, b) => a.question.localeCompare(b.question));
    } else if (sort === "updated") {
      result.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    } else {
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return result;
  }, [faqs, search, category, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredFaqs.length / PAGE_SIZE));

  const currentPage = Math.min(page, totalPages);

  const start = (currentPage - 1) * PAGE_SIZE;

  const paginatedFaqs = filteredFaqs.slice(start, start + PAGE_SIZE);

  const totalTags = new Set(
    faqs.flatMap((faq) => (faq.tags || []).map((tag) => tag.toLowerCase())),
  ).size;

  const totalCategories = new Set(faqs.map((faq) => faq.category)).size;

  const stats = [
    {
      label: "Total FAQs",
      value: faqs.length,
      icon: BookOpen,
      style: "bg-blue-500/10 text-blue-400",
    },
    {
      label: "Active categories",
      value: totalCategories,
      icon: Layers,
      style: "bg-violet-500/10 text-violet-400",
    },
    {
      label: "Unique tags",
      value: totalTags,
      icon: Tags,
      style: "bg-cyan-500/10 text-cyan-400",
    },
  ];

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setSort("newest");
    setPage(1);
  };

  return (
    <section className="mx-auto w-full max-w-375 space-y-6 py-7 lg:px-3">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-400">
            Knowledge management
          </p>

          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Knowledge base
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage the answers CampusBot provides to students.
          </p>
        </div>

        <button
          onClick={() => setOpen(true)}
          disabled={loading}
          className="primary-button flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium"
        >
          <Plus size={18} />
          Add FAQ
        </button>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-2xl border border-white/8 bg-[#101827]/80 p-5"
            >
              <div>
                <p className="text-xs text-slate-400">{item.label}</p>

                <h2 className="mt-2 text-3xl font-semibold text-white">
                  {loading ? "—" : item.value}
                </h2>
              </div>

              <div className={`rounded-xl p-3 ${item.style}`}>
                <Icon size={22} />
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
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search questions, answers or tags..."
              aria-label="Search FAQs"
              className="h-12 min-w-0 flex-1 bg-transparent text-sm text-white outline-none focus-visible:outline-none"
            />

            {search && (
              <button
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                aria-label="Clear search"
              >
                <X size={16} className="text-slate-400" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/10 bg-[#080f1e] px-4">
              <Filter size={16} className="text-slate-500" />

              <select
                value={sort}
                aria-label="Sort FAQs"
                onChange={(event) => {
                  setSort(event.target.value);
                  setPage(1);
                }}
                className="h-12 flex-1 bg-[#080f1e] text-sm text-slate-300 outline-none"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="updated">Recently updated</option>
                <option value="alphabetical">A–Z</option>
              </select>
            </div>

            <button
              onClick={fetchFaqs}
              disabled={loading}
              title="Refresh FAQs"
              aria-label="Refresh FAQs"
              className="rounded-xl border border-white/10 p-3.5 text-slate-400 hover:bg-white/5 hover:text-white"
            >
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categories.map((item) => {
            const count =
              item === "All"
                ? faqs.length
                : faqs.filter((faq) => faq.category === item).length;

            return (
              <button
                key={item}
                aria-pressed={category === item}
                onClick={() => {
                  setCategory(item);
                  setPage(1);
                }}
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium ${
                  category === item
                    ? "border-blue-500/25 bg-blue-500/15 text-blue-300"
                    : "border-white/8 bg-white/2 text-slate-400 hover:bg-white/5"
                }`}
              >
                {item}

                <span className="text-[10px] opacity-70">{count}</span>
              </button>
            );
          })}

          {(search || category !== "All" || sort !== "newest") && (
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

          <button onClick={fetchFaqs} className="text-sm text-red-300">
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton h-20 w-full" />
          ))}
        </div>
      ) : (
        <FaqTable faqs={paginatedFaqs} />
      )}

      {!loading && filteredFaqs.length > 0 && (
        <footer className="flex flex-wrap items-center justify-between gap-4 pb-5">
          <p className="text-xs text-slate-400">
            Showing {start + 1}–
            {Math.min(start + PAGE_SIZE, filteredFaqs.length)} of{" "}
            {filteredFaqs.length} FAQs
          </p>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
              className="rounded-xl border border-white/10 p-2.5 text-slate-300 hover:bg-white/5 disabled:opacity-30"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="text-sm text-slate-300">
              {currentPage} / {totalPages}
            </span>

            <button
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Next page"
              className="rounded-xl border border-white/10 p-2.5 text-slate-300 hover:bg-white/5 disabled:opacity-30"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </footer>
      )}

      {open && <FaqModal onClose={() => setOpen(false)} />}
    </section>
  );
};

export default FaqPage;
