import { Clock3, MapPin, Users, Pencil, Trash2, Timer } from "lucide-react";

import {
  getDateKey,
  formatEventTime,
  getCountdown,
  getEventTimestamp,
} from "../../utils/eventDate";

const EventCard = ({ event, onEdit, onDelete, now }) => {
  const date = new Date(event.date);

  const isToday = getDateKey(event.date) === getDateKey(now);
  const isPast = getEventTimestamp(event) <= now;

  const month = date.toLocaleDateString("en-IN", {
    month: "short",
    timeZone: "Asia/Kolkata",
  });

  const day = getDateKey(event.date).slice(-2);

  return (
    <article className="group rounded-2xl border border-white/10 bg-[#101827]/80 p-4 transition-all duration-300 hover:border-blue-400/30 sm:p-5">
      <div className="flex items-start gap-4">
        <div
          className={`flex h-19 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border ${
            isPast
              ? "border-white/10 bg-white/5 text-slate-400"
              : "border-blue-400/20 bg-blue-500/10 text-blue-300"
          }`}
        >
          <span className="text-xs font-semibold uppercase tracking-wider">
            {month}
          </span>

          <span className="text-2xl font-bold">{day}</span>

          <span className="text-[10px]">
            {getDateKey(event.date).slice(0, 4)}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                isToday
                  ? "bg-amber-500/10 text-amber-400"
                  : isPast
                    ? "bg-white/5 text-slate-400"
                    : "bg-emerald-500/10 text-emerald-400"
              }`}
            >
              {isToday ? "Today" : isPast ? "Past" : "Upcoming"}
            </span>

            {!isPast && (
              <span className="flex items-center gap-1 text-xs text-cyan-400">
                <Timer size={13} />
                {getCountdown(event, now)}
              </span>
            )}
          </div>

          <h3 className="mt-2 wrap-anywhere text-base font-semibold text-white sm:text-lg">
            {event.title}
          </h3>

          <p className="mt-1 whitespace-pre-line wrap-anywhere text-sm leading-6 text-slate-400">
            {event.description}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/5 pt-4">
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <Clock3 size={14} className="text-blue-400" />
            {formatEventTime(event.time)}
          </span>

          <span className="flex min-w-0 items-center gap-1.5 wrap-anywhere">
            <MapPin size={14} className="shrink-0 text-cyan-400" />
            {event.location}
          </span>

          <span className="flex items-center gap-1.5">
            <Users size={14} className="text-violet-400" />
            {event.attendees ?? 0} attendees
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onEdit}
            aria-label={`Edit ${event.title}`}
            className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-blue-400/30 hover:bg-blue-500/10 hover:text-blue-400"
          >
            <Pencil size={16} />
          </button>

          <button
            onClick={onDelete}
            aria-label={`Delete ${event.title}`}
            className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-red-400/30 hover:bg-red-500/10 hover:text-red-400"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </article>
  );
};

export default EventCard;
