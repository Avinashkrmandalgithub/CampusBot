import { useState } from "react";

import {
  Pencil,
  Trash2,
  ExternalLink,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock3,
  AlertCircle,
  Landmark,
} from "lucide-react";

import {
  getSectionStyle,
  isValidSource,
  isUniversitySource,
  formatUpdatedDate,
  countWords,
} from "../../utils/university";

const UniversityInfoCard = ({ item, onEdit, onDelete }) => {
  const [expanded, setExpanded] = useState(false);

  const { title, section, content, sourceUrl, updatedAt } = item;

  const validSource = isValidSource(sourceUrl);
  const universitySource = isUniversitySource(sourceUrl);

  const longContent = content.length > 220 || content.split("\n").length > 4;

  return (
    <article className="group flex min-w-0 flex-col rounded-2xl border border-white/10 bg-[#101827]/80 p-5 transition-all duration-300 hover:border-blue-400/30 hover:bg-[#131e31]">
      <div className="flex items-center justify-between gap-3">
        <span
          className={`rounded-lg px-3 py-1.5 text-xs font-medium ${getSectionStyle(
            section,
          )}`}
        >
          {section}
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={onEdit}
            aria-label={`Edit ${title}`}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-500/10 hover:text-blue-400"
          >
            <Pencil size={16} />
          </button>

          <button
            onClick={onDelete}
            aria-label={`Delete ${title}`}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <h3 className="mt-5 wrap-anywhere text-lg font-semibold leading-7 text-white">
        {title}
      </h3>

      <div className="mt-3 flex-1">
        <p
          className={`wrap-anywhere whitespace-pre-line text-sm leading-6 text-slate-400 ${
            !expanded && longContent ? "line-clamp-4" : ""
          }`}
        >
          {content}
        </p>

        {longContent && (
          <button
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            className="mt-3 flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
          >
            {expanded ? "Show less" : "Read more"}

            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        )}
      </div>

      <div className="mt-5">
        {validSource ? (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-3 text-xs font-medium transition ${
              universitySource
                ? "border-emerald-500/15 bg-emerald-500/5 text-emerald-400 hover:bg-emerald-500/10"
                : "border-blue-500/15 bg-blue-500/5 text-blue-400 hover:bg-blue-500/10"
            }`}
          >
            <span className="flex min-w-0 items-center gap-2">
              <Landmark size={15} className="shrink-0" />

              <span className="truncate">
                {universitySource
                  ? "University website"
                  : new URL(sourceUrl).hostname}
              </span>
            </span>

            <ExternalLink size={14} className="shrink-0" />
          </a>
        ) : (
          <div className="flex items-center gap-2 rounded-xl border border-amber-500/15 bg-amber-500/5 px-3 py-3 text-xs text-amber-400">
            <AlertCircle size={15} />

            {sourceUrl ? "Invalid source URL" : "Source not provided"}
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-4 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <Clock3 size={13} />
          {formatUpdatedDate(updatedAt)}
        </span>

        <span className="flex items-center gap-1.5">
          <BookOpen size={13} />
          {countWords(content)} words
        </span>
      </div>
    </article>
  );
};

export default UniversityInfoCard;
