import { useEffect, useState } from "react";

import {
  Plus,
  Search,
  RefreshCw,
  Database,
  BookOpen,
  Layers3,
  Link2,
  AlertCircle,
  BookOpenCheck,
  GraduationCap,
  Filter,
} from "lucide-react";

import { useUniversityStore } from "../store/useUniversityStore";

import UniversityInfoCard from "../components/university/UniversityInfoCard";
import UniversityModal from "../components/university/UniversityModal";
import DeleteUniversityModal from "../components/university/DeleteUniversityModal";

import { isValidSource } from "../utils/university";

const KnowledgeStat = ({ icon: Icon, title, value, color }) => (
  <div className="flex min-w-0 items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#101827]/80 p-4 sm:p-5">
    <div className="min-w-0">
      <p className="text-xs text-slate-400 sm:text-sm">{title}</p>

      <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        {value}
      </h3>
    </div>

    <div className={`shrink-0 rounded-xl p-2.5 sm:p-3 ${color}`}>
      <Icon size={20} />
    </div>
  </div>
);

const UniversityInfoPage = () => {
  const { info, fetchInfo, loading, actionLoading, error } =
    useUniversityStore();

  const [query, setQuery] = useState("");
  const [section, setSection] = useState("All");
  const [sort, setSort] = useState("latest");
  const [sourceFilter, setSourceFilter] = useState("all");

  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    fetchInfo();
  }, [fetchInfo]);

  const sections = [
    ...new Set(info.map((item) => item.section).filter(Boolean)),
  ].sort();

  const withSource = info.filter((item) =>
    isValidSource(item.sourceUrl),
  ).length;

  const missingSources = info.length - withSource;

  const coverage = info.length
    ? Math.round((withSource / info.length) * 100)
    : 0;

  const filteredInfo = info
    .filter((item) => {
      const text = `
        ${item.section}
        ${item.title}
        ${item.content}
        ${item.sourceUrl || ""}
      `.toLowerCase();

      const matchesSearch = text.includes(query.trim().toLowerCase());

      const matchesSection = section === "All" || item.section === section;

      const matchesSource =
        sourceFilter === "all" ||
        (sourceFilter === "available" && isValidSource(item.sourceUrl)) ||
        (sourceFilter === "missing" && !isValidSource(item.sourceUrl));

      return matchesSearch && matchesSection && matchesSource;
    })
    .sort((a, b) => {
      if (sort === "alphabetical") {
        return a.title.localeCompare(b.title);
      }

      const first = new Date(a.updatedAt || a.createdAt || 0);
      const second = new Date(b.updatedAt || b.createdAt || 0);

      return sort === "oldest" ? first - second : second - first;
    });

  const resetFilters = () => {
    setQuery("");
    setSection("All");
    setSourceFilter("all");
    setSort("latest");
  };

  const selectClass =
    "rounded-xl border border-white/10 bg-[#101827] px-4 py-3 text-sm text-slate-300 outline-none transition focus:border-blue-500/50 [color-scheme:dark]";

  return (
    <section className="mx-auto w-full max-w-375 space-y-6 py-7 lg:px-3">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-blue-400">
            <GraduationCap size={16} />
            University information
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Knowledge Base
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Manage the information CampusBot uses to answer questions.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchInfo}
            disabled={loading || actionLoading}
            aria-label="Refresh knowledge base"
            className="rounded-xl border border-white/10 bg-white/5 p-3 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>

          <button
            onClick={() => setModal({ item: null })}
            disabled={loading || actionLoading}
            className="primary-button flex flex-1 items-center justify-center gap-2 px-5 py-3 text-sm font-medium disabled:opacity-50"
          >
            <Plus size={18} />
            Add entry
          </button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
        >
          <span className="flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </span>

          <button onClick={fetchInfo} className="font-medium underline">
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KnowledgeStat
          icon={Database}
          title="Total entries"
          value={loading ? "—" : info.length}
          color="bg-blue-500/10 text-blue-400"
        />

        <KnowledgeStat
          icon={Layers3}
          title="Sections"
          value={loading ? "—" : sections.length}
          color="bg-violet-500/10 text-violet-400"
        />

        <KnowledgeStat
          icon={Link2}
          title="With source"
          value={loading ? "—" : withSource}
          color="bg-emerald-500/10 text-emerald-400"
        />

        <KnowledgeStat
          icon={AlertCircle}
          title="Missing source"
          value={loading ? "—" : missingSources}
          color="bg-amber-500/10 text-amber-400"
        />
      </div>

      {!loading && info.length > 0 && (
        <div className="rounded-2xl border border-blue-500/15 bg-linear-to-r from-blue-500/8 to-cyan-500/5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-500/10 p-2.5 text-blue-400">
                <BookOpenCheck size={21} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-white">
                  Source coverage
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  {withSource} of {info.length} entries have a valid HTTPS
                  source link.
                </p>
              </div>
            </div>

            <span className="text-2xl font-bold text-blue-400">
              {coverage}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Source coverage"
            aria-valuenow={coverage}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"
          >
            <div
              className="h-full rounded-full bg-linear-to-r from-blue-500 to-cyan-400 transition-all duration-700"
              style={{ width: `${coverage}%` }}
            />
          </div>

          {missingSources > 0 && (
            <button
              onClick={() => {
                setSourceFilter("missing");
                setSection("All");
                setQuery("");
              }}
              className="mt-4 text-xs font-medium text-amber-400 hover:underline"
            >
              Review {missingSources} entries with missing or invalid sources →
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search
            size={18}
            className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-500"
          />

          <input
            type="search"
            aria-label="Search knowledge base"
            placeholder="Search titles, content and sections..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#101827]/80 py-3 pr-4 pl-12 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500/60 focus:ring-3 focus:ring-blue-500/10"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <select
            aria-label="Filter by source"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className={selectClass}
          >
            <option value="all">All sources</option>
            <option value="available">With source</option>
            <option value="missing">Missing source</option>
          </select>

          <select
            aria-label="Sort entries"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className={selectClass}
          >
            <option value="latest">Recently updated</option>
            <option value="oldest">Oldest first</option>
            <option value="alphabetical">Title A–Z</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <Filter size={16} className="mr-1 shrink-0 text-slate-500" />

        {["All", ...sections].map((name) => {
          const count =
            name === "All"
              ? info.length
              : info.filter((item) => item.section === name).length;

          return (
            <button
              key={name}
              onClick={() => setSection(name)}
              aria-pressed={section === name}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                section === name
                  ? "bg-blue-600 text-white"
                  : "border border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              {name}

              <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-xs">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BookOpen size={18} className="text-blue-400" />

          <h2 className="font-semibold text-white">Knowledge entries</h2>

          <span className="rounded-lg bg-white/5 px-2 py-1 text-xs text-slate-400">
            {filteredInfo.length}
          </span>
        </div>

        {(query || section !== "All" || sourceFilter !== "all") && (
          <button
            onClick={resetFilters}
            className="text-xs font-medium text-blue-400 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="skeleton h-72 rounded-2xl" />
          ))}
        </div>
      ) : filteredInfo.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredInfo.map((item) => (
            <UniversityInfoCard
              key={item._id}
              item={item}
              onEdit={() => setModal({ item })}
              onDelete={() => setDeleteTarget(item)}
            />
          ))}
        </div>
      ) : !error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/2 px-5 py-16 text-center">
          <div className="mb-5 rounded-2xl bg-blue-500/10 p-5 text-blue-400">
            <Database size={32} />
          </div>

          <h3 className="text-lg font-semibold text-white">
            {info.length
              ? "No matching entries"
              : "Your knowledge base is empty"}
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
            {info.length
              ? "Try another search term or clear your filters."
              : "Add university information to help CampusBot answer student questions."}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {info.length > 0 && (
              <button
                onClick={resetFilters}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5"
              >
                Clear filters
              </button>
            )}

            <button
              onClick={() => setModal({ item: null })}
              className="primary-button flex items-center gap-2 px-5 py-2.5 text-sm"
            >
              <Plus size={17} />
              Add entry
            </button>
          </div>
        </div>
      ) : null}

      {modal && (
        <UniversityModal
          item={modal.item}
          onClose={() => setModal(null)}
          onSaved={resetFilters}
        />
      )}

      {deleteTarget && (
        <DeleteUniversityModal
          item={deleteTarget}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </section>
  );
};

export default UniversityInfoPage;
