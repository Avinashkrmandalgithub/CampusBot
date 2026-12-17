import { useEffect, useState } from "react";

import {
  CalendarDays,
  CalendarCheck,
  CalendarClock,
  History,
  Plus,
  Search,
  RefreshCw,
  X,
  AlertCircle,
  CalendarOff,
} from "lucide-react";

import { useEventStore } from "../store/useEventStore";

import EventCard from "../components/events/EventCard";
import EventCalendar from "../components/events/EventCalendar";
import EventModal from "../components/events/EventModal";
import DeleteEventModal from "../components/events/DeleteEventModal";

import {
  getDateKey,
  formatEventDate,
  getEventTimestamp,
} from "../utils/eventDate";

const EventStat = ({ icon: Icon, title, value, color }) => (
  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#101827]/80 p-4 sm:p-5">
    <div>
      <p className="text-xs text-slate-400 sm:text-sm">{title}</p>

      <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        {value}
      </h3>
    </div>

    <div className={`rounded-xl p-3 ${color}`}>
      <Icon size={21} />
    </div>
  </div>
);

const EventsPage = () => {
  const { events, loading, error, fetchEvents, actionLoading } =
    useEventStore();

  const [tab, setTab] = useState("upcoming");
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(null);

  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  const today = getDateKey(now);

  const upcoming = events.filter((event) => getEventTimestamp(event) > now);

  const past = events.filter((event) => getEventTimestamp(event) <= now);

  const todayEvents = events.filter(
    (event) => getDateKey(event.date) === today,
  );

  const tabs = [
    { id: "upcoming", label: "Upcoming", count: upcoming.length },
    { id: "today", label: "Today", count: todayEvents.length },
    { id: "past", label: "Past", count: past.length },
    { id: "all", label: "All", count: events.length },
  ];

  const filteredEvents = events
    .filter((event) => {
      if (selectedDate) {
        return getDateKey(event.date) === selectedDate;
      }

      if (tab === "upcoming") {
        return getEventTimestamp(event) > now;
      }

      if (tab === "past") {
        return getEventTimestamp(event) <= now;
      }

      if (tab === "today") {
        return getDateKey(event.date) === today;
      }

      return true;
    })
    .filter((event) => {
      const text = `
        ${event.title}
        ${event.description}
        ${event.location}
      `.toLowerCase();

      return text.includes(search.trim().toLowerCase());
    })
    .sort((a, b) => {
      const difference = getEventTimestamp(a) - getEventTimestamp(b);

      return tab === "past" && !selectedDate ? -difference : difference;
    });

  const openCreate = (date = null) => {
    setModal({
      event: null,
      date: date || today,
    });
  };

  const handleSaved = (date) => {
    setSelectedDate(date);
    setSearch("");
    setTab("all");
  };

  const clearFilters = () => {
    setSelectedDate(null);
    setSearch("");
    setTab("all");
  };

  return (
    <section className="mx-auto w-full max-w-375 space-y-6 py-7 lg:px-3">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-blue-400">
            <CalendarDays size={15} />
            Campus management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Events
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Schedule and manage campus activities.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchEvents}
            disabled={loading || actionLoading}
            aria-label="Refresh events"
            className="rounded-xl border border-white/10 bg-white/5 p-3 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>

          <button
            onClick={() => openCreate(selectedDate)}
            disabled={loading || actionLoading}
            className="primary-button flex flex-1 items-center justify-center gap-2 px-5 py-3 text-sm font-medium disabled:opacity-50"
          >
            <Plus size={18} />
            Create event
          </button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </div>

          <button onClick={fetchEvents} className="font-medium underline">
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <EventStat
          icon={CalendarDays}
          title="Total events"
          value={loading ? "—" : events.length}
          color="bg-blue-500/10 text-blue-400"
        />

        <EventStat
          icon={CalendarClock}
          title="Upcoming"
          value={loading ? "—" : upcoming.length}
          color="bg-emerald-500/10 text-emerald-400"
        />

        <EventStat
          icon={CalendarCheck}
          title="Today"
          value={loading ? "—" : todayEvents.length}
          color="bg-amber-500/10 text-amber-400"
        />

        <EventStat
          icon={History}
          title="Past events"
          value={loading ? "—" : past.length}
          color="bg-violet-500/10 text-violet-400"
        />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="space-y-4 xl:sticky xl:top-5">
          <EventCalendar
            // key={modal ? "editing" : "calendar"}
            events={events}
            selectedDate={selectedDate}
            onSelect={setSelectedDate}
            onCreate={openCreate}
            today={today}
          />

          <div className="rounded-2xl border border-blue-400/15 bg-blue-500/5 p-5">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-300">
              <CalendarClock size={17} />
              Campus timezone
            </div>

            <p className="text-xs leading-5 text-slate-400">
              All event dates and start times follow Indian Standard Time (UTC
              +05:30).
            </p>
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          <div className="relative">
            <Search
              size={18}
              className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-500"
            />

            <input
              type="search"
              aria-label="Search events"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events, descriptions or locations..."
              className="w-full rounded-xl border border-white/10 bg-[#101827]/80 py-3.5 pr-4 pl-12 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500/50 focus:ring-3 focus:ring-blue-500/10"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {tabs.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setTab(item.id);
                  setSelectedDate(null);
                }}
                aria-pressed={!selectedDate && tab === item.id}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  !selectedDate && tab === item.id
                    ? "bg-blue-600 text-white"
                    : "border border-white/10 bg-white/5 text-slate-400 hover:bg-white/10"
                }`}
              >
                {item.label}

                <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-xs">
                  {item.count}
                </span>
              </button>
            ))}
          </div>

          {selectedDate && (
            <div className="flex items-center justify-between rounded-xl border border-blue-400/20 bg-blue-500/10 px-4 py-3">
              <span className="flex items-center gap-2 text-sm text-blue-300">
                <CalendarDays size={16} />
                {formatEventDate(selectedDate)}
              </span>

              <button
                onClick={() => setSelectedDate(null)}
                aria-label="Clear selected date"
                className="rounded-lg p-1 text-blue-300 hover:bg-white/10"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white">Event schedule</h2>

            <span className="text-xs text-slate-500">
              {filteredEvents.length} results
            </span>
          </div>

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="skeleton h-44 rounded-2xl" />
              ))}
            </div>
          ) : filteredEvents.length > 0 ? (
            <div className="space-y-4">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event._id}
                  event={event}
                  now={now}
                  onEdit={() =>
                    setModal({
                      event,
                      date: getDateKey(event.date),
                    })
                  }
                  onDelete={() => setDeleteTarget(event)}
                />
              ))}
            </div>
          ) : !error ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/2 px-5 py-16 text-center">
              <div className="mb-5 rounded-2xl bg-blue-500/10 p-5 text-blue-400">
                <CalendarOff size={32} />
              </div>

              <h3 className="text-lg font-semibold text-white">
                No events found
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-6 text-slate-400">
                {search
                  ? "Try another search term or clear your filters."
                  : "Schedule a campus event to get started."}
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  onClick={clearFilters}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5"
                >
                  View all
                </button>

                <button
                  onClick={() => openCreate(selectedDate)}
                  className="primary-button flex items-center gap-2 px-4 py-2.5 text-sm"
                >
                  <Plus size={16} />
                  Create event
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {modal && (
        <EventModal
          event={modal.event}
          selectedDate={modal.date}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}

      {deleteTarget && (
        <DeleteEventModal
          event={deleteTarget}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </section>
  );
};

export default EventsPage;
