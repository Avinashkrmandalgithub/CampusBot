import { useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays, Plus } from "lucide-react";

import { getDateKey } from "../../utils/eventDate";

const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const EventCalendar = ({ events, selectedDate, onSelect, onCreate, today }) => {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const [year, month] = today.split("-").map(Number);

    return new Date(Date.UTC(year, month - 1, 1));
  });

  const year = currentMonth.getUTCFullYear();
  const month = currentMonth.getUTCMonth();

  const firstDay = new Date(Date.UTC(year, month, 1)).getUTCDay();

  const totalDays = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  const eventCounts = events.reduce((acc, event) => {
    const key = getDateKey(event.date);

    acc[key] = (acc[key] || 0) + 1;

    return acc;
  }, {});

  const changeMonth = (direction) => {
    setCurrentMonth(new Date(Date.UTC(year, month + direction, 1)));

    onSelect(null);
  };

  const goToToday = () => {
    const [y, m] = today.split("-").map(Number);

    setCurrentMonth(new Date(Date.UTC(y, m - 1, 1)));

    onSelect(today);
  };

  const makeDate = (day) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(
      2,
      "0",
    )}`;

  return (
    <section className="rounded-2xl border border-white/10 bg-[#101827]/80 p-5">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays size={18} className="text-blue-400" />

          <h2 className="font-semibold text-white">Calendar</h2>
        </div>

        <button
          onClick={goToToday}
          className="rounded-lg bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-400 transition hover:bg-blue-500/20"
        >
          Today
        </button>
      </div>

      <div className="mb-5 flex items-center justify-between">
        <button
          aria-label="Previous month"
          onClick={() => changeMonth(-1)}
          className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <ChevronLeft size={18} />
        </button>

        <h3 className="text-sm font-semibold text-white">
          {currentMonth.toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          })}
        </h3>

        <button
          aria-label="Next month"
          onClick={() => changeMonth(1)}
          className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="mb-3 grid grid-cols-7 text-center">
        {weekdays.map((day) => (
          <span key={day} className="text-xs font-medium text-slate-500">
            {day}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDay }, (_, index) => (
          <div key={`empty-${index}`} />
        ))}

        {Array.from({ length: totalDays }, (_, index) => {
          const day = index + 1;
          const date = makeDate(day);

          const isToday = date === today;
          const selected = selectedDate === date;
          const count = eventCounts[date] || 0;

          return (
            <button
              key={date}
              aria-label={`${date}, ${count} events`}
              aria-pressed={selected}
              title={`${count} events`}
              onClick={() => onSelect(selected ? null : date)}
              className={`
                relative flex aspect-square items-center justify-center
                rounded-xl text-sm transition-all
                ${
                  selected
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                    : isToday
                      ? "border border-blue-400/50 bg-blue-500/10 text-blue-300"
                      : count
                        ? "bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                }
              `}
            >
              {day}

              {count > 0 && (
                <span
                  className={`absolute bottom-1 h-1 w-1 rounded-full ${
                    selected ? "bg-white" : "bg-cyan-400"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap gap-4 border-t border-white/5 pt-4 text-xs text-slate-400">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-blue-500" />
          Today
        </span>

        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400" />
          Event scheduled
        </span>
      </div>

      {selectedDate && (
        <button
          onClick={() => onCreate(selectedDate)}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-blue-400/20 bg-blue-500/10 py-3 text-sm font-medium text-blue-300 transition hover:bg-blue-500/20"
        >
          <Plus size={16} />
          Schedule on {selectedDate}
        </button>
      )}
    </section>
  );
};

export default EventCalendar;
