import { useEffect, useRef, useState } from "react";
import { CalendarPlus, X, Loader2, Save } from "lucide-react";
import { useEventStore } from "../../store/useEventStore";
import { getDateKey } from "../../utils/eventDate";

const EventModal = ({ event, selectedDate, onClose, onSaved }) => {
  const dialogRef = useRef(null);

  const { createEvent, updateEvent, actionLoading } = useEventStore();

  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: event?.title || "",
    description: event?.description || "",
    location: event?.location || "",
    date: event ? getDateKey(event.date) : selectedDate || getDateKey(),
    time: event?.time || "",
  });

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => dialog.close();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (actionLoading) return;

    const payload = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
    };

    if (Object.values(payload).some((value) => !value)) {
      return setError("All fields are required.");
    }

    const success = event
      ? await updateEvent(event._id, payload)
      : await createEvent(payload);

    if (success) {
      onSaved(payload.date);
      onClose();
    } else {
      setError("Unable to save event. Please try again.");
    }
  };

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500/60 focus:ring-3 focus:ring-blue-500/10 [color-scheme:dark]";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="event-modal-title"
      onCancel={(e) => {
        e.preventDefault();

        if (!actionLoading) onClose();
      }}
      className="m-auto max-h-[92dvh] w-[94%] max-w-lg overflow-y-auto rounded-3xl border border-white/10 bg-[#0d1525] text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-white/10 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
            <CalendarPlus size={22} />
          </div>

          <div>
            <h2 id="event-modal-title" className="text-lg font-semibold">
              {event ? "Edit event" : "Create event"}
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Manage your campus schedule
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          disabled={actionLoading}
          aria-label="Close"
          className="rounded-xl p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <fieldset
          disabled={actionLoading}
          className="min-w-0 space-y-5 p-5 sm:p-6"
        >
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-300">
              Event title
            </span>

            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Campus AI Hackathon"
              className={inputClass}
              maxLength={150}
              required
            />
          </label>

          <label className="block space-y-2">
            <div className="flex justify-between">
              <span className="text-sm font-medium text-slate-300">
                Description
              </span>

              <span className="text-xs text-slate-500">
                {form.description.length}/3000
              </span>
            </div>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the event, eligibility and registration details..."
              rows={4}
              maxLength={3000}
              className={`${inputClass} resize-y`}
              required
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-300">Location</span>

            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="University auditorium"
              maxLength={200}
              className={inputClass}
              required
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block min-w-0 space-y-2">
              <span className="text-sm font-medium text-slate-300">
                Event date
              </span>

              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </label>

            <label className="block min-w-0 space-y-2">
              <span className="text-sm font-medium text-slate-300">
                Start time (IST)
              </span>

              <input
                type="time"
                name="time"
                value={form.time}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </label>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
            >
              {error}
            </p>
          )}
        </fieldset>

        <div className="flex justify-end gap-3 border-t border-white/10 p-5">
          <button
            type="button"
            onClick={onClose}
            disabled={actionLoading}
            className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-slate-300 hover:bg-white/5"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={actionLoading}
            className="primary-button flex items-center gap-2 px-5 py-2.5 text-sm disabled:opacity-50"
          >
            {actionLoading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}

            {actionLoading
              ? "Saving..."
              : event
                ? "Save changes"
                : "Create event"}
          </button>
        </div>
      </form>
    </dialog>
  );
};

export default EventModal;
