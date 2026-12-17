import { useState } from "react";

import {
  CalendarDays,
  Star,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  Clock3,
  CheckCircle2,
  Copy,
} from "lucide-react";

import toast from "react-hot-toast";

const categoryStyles = {
  Exam: "bg-violet-500/10 text-violet-400",
  Holiday: "bg-emerald-500/10 text-emerald-400",
  Notice: "bg-blue-500/10 text-blue-400",
  Admission: "bg-cyan-500/10 text-cyan-400",
  General: "bg-slate-500/10 text-slate-300",
};

const NewsCard = ({ news, scheduled, onEdit, onDelete }) => {
  const [expanded, setExpanded] = useState(false);

  const { title, desc, category, date, highlight } = news;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${title}\n\n${desc}`);

      toast.success("Notice copied.");
    } catch {
      toast.error("Unable to copy notice.");
    }
  };

  const longDescription = desc.length > 180 || desc.split("\n").length > 4;

  return (
    <article
      className={`group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-[#101827]/85 p-5 transition-all duration-300 sm:p-6 ${
        highlight
          ? "border-amber-500/25 hover:border-amber-500/50"
          : "border-white/8 hover:border-blue-500/25"
      }`}
    >
      {highlight && (
        <>
          <div className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-amber-500/20 via-amber-400 to-amber-500/20" />

          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-amber-500/8 blur-3xl" />
        </>
      )}

      <div className="relative mb-5 flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              categoryStyles[category] || categoryStyles.General
            }`}
          >
            {category}
          </span>

          {highlight && (
            <span className="flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-400">
              <Star size={12} fill="currentColor" />
              Featured
            </span>
          )}
        </div>

        {scheduled ? (
          <span className="flex items-center gap-1.5 text-[11px] text-orange-400">
            <Clock3 size={13} />
            Scheduled
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-[11px] text-emerald-400">
            <CheckCircle2 size={13} />
            Published
          </span>
        )}
      </div>

      <h3 className="mb-3 wrap-anywhere text-base font-semibold leading-6 text-white">
        {title}
      </h3>

      <p
        className={`whitespace-pre-wrap wrap-anywhere text-sm leading-6 text-slate-400 ${
          !expanded && longDescription ? "line-clamp-4" : ""
        }`}
      >
        {desc}
      </p>

      {longDescription && (
        <button
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          className="mt-3 flex w-fit items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
        >
          {expanded ? (
            <>
              Show less
              <ChevronUp size={14} />
            </>
          ) : (
            <>
              Read more
              <ChevronDown size={14} />
            </>
          )}
        </button>
      )}

      <div className="mt-auto pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/6 pt-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <CalendarDays size={15} />

            {new Date(date).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
              timeZone: "Asia/Kolkata",
            })}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleCopy}
              title="Copy notice"
              aria-label="Copy notice"
              className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
            >
              <Copy size={16} />
            </button>

            <button
              onClick={onEdit}
              title="Edit notice"
              aria-label="Edit notice"
              className="rounded-lg p-2 text-blue-400 hover:bg-blue-500/10"
            >
              <Pencil size={16} />
            </button>

            <button
              onClick={onDelete}
              title="Delete notice"
              aria-label="Delete notice"
              className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default NewsCard;
