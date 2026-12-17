import { useEffect, useRef, useState } from "react";

import {
  X,
  Newspaper,
  Star,
  LoaderCircle,
  Save,
  CalendarDays,
} from "lucide-react";

import { useNewsStore } from "../../store/useNewsStore";

const categories = ["Exam", "Holiday", "Notice", "Admission", "General"];

const getToday = () =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());

const inputStyle = `
  w-full rounded-xl border border-white/10
  bg-[#080f1e] px-4 py-3
  text-sm text-slate-200
  outline-none transition-all
  focus:border-blue-500/50
  focus:ring-2 focus:ring-blue-500/10
`;

const NewsModal = ({ news = null, onClose }) => {
  const dialogRef = useRef(null);

  const { addNews, updateNews, actionLoading } = useNewsStore();

  const isEditing = Boolean(news);

  const [form, setForm] = useState({
    title: news?.title || "",
    desc: news?.desc || "",
    category: news?.category || "Notice",
    date: news?.date
      ? new Intl.DateTimeFormat("sv-SE", {
          timeZone: "Asia/Kolkata",
        }).format(new Date(news.date))
      : getToday(),
    highlight: news?.highlight || false,
  });

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => dialog.close();
  }, []);

  const updateField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !form.title.trim() ||
      !form.desc.trim() ||
      !form.date ||
      actionLoading
    ) {
      return;
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      desc: form.desc.trim(),
    };

    const success = isEditing
      ? await updateNews(news._id, payload)
      : await addNews(payload);

    if (success) onClose();
  };

  const scheduled = form.date > getToday();

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="news-modal-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!actionLoading) onClose();
      }}
      className="m-auto max-h-[92dvh] w-[94%] max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-[#101827] p-0 text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={handleSubmit} className="flex max-h-[92dvh] flex-col">
        <header className="flex items-center justify-between border-b border-white/8 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/10 p-3">
              <Newspaper size={22} className="text-blue-400" />
            </div>

            <div>
              <h2 id="news-modal-title" className="text-lg font-semibold">
                {isEditing ? "Edit notice" : "Create notice"}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Manage university announcements.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={actionLoading}
            aria-label="Close modal"
            className="rounded-xl p-2 text-slate-400 hover:bg-white/5"
          >
            <X size={20} />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          <div>
            <label
              htmlFor="news-title"
              className="mb-2 block text-sm text-slate-300"
            >
              Notice title
            </label>

            <input
              id="news-title"
              value={form.title}
              maxLength={250}
              required
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="Enter announcement title"
              className={inputStyle}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="news-category"
                className="mb-2 block text-sm text-slate-300"
              >
                Category
              </label>

              <select
                id="news-category"
                value={form.category}
                onChange={(event) =>
                  updateField("category", event.target.value)
                }
                className={inputStyle}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="news-date"
                className="mb-2 block text-sm text-slate-300"
              >
                Publication date
              </label>

              <input
                id="news-date"
                type="date"
                required
                value={form.date}
                onChange={(event) => updateField("date", event.target.value)}
                className={inputStyle}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="news-description"
              className="mb-2 block text-sm text-slate-300"
            >
              Description
            </label>

            <textarea
              id="news-description"
              rows={7}
              maxLength={10000}
              required
              value={form.desc}
              onChange={(event) => updateField("desc", event.target.value)}
              placeholder="Write the complete announcement..."
              className={`${inputStyle} min-h-36 resize-y leading-6`}
            />

            <p className="mt-1 text-right text-xs text-slate-500">
              {form.desc.length}/10000
            </p>
          </div>

          <label
            className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 transition-colors ${
              form.highlight
                ? "border-amber-500/25 bg-amber-500/5"
                : "border-white/8 bg-white/2"
            }`}
          >
            <div className="flex items-center gap-3">
              <Star
                size={21}
                className={
                  form.highlight
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-500"
                }
              />

              <div>
                <p className="text-sm font-medium">Highlight announcement</p>

                <p className="mt-1 text-xs text-slate-400">
                  Display this notice above regular notices.
                </p>
              </div>
            </div>

            <input
              type="checkbox"
              checked={form.highlight}
              onChange={(event) =>
                updateField("highlight", event.target.checked)
              }
              className="h-5 w-5 accent-amber-400"
            />
          </label>

          {scheduled && (
            <div className="flex items-start gap-3 rounded-xl border border-blue-500/15 bg-blue-500/5 p-4">
              <CalendarDays size={18} className="shrink-0 text-blue-400" />

              <p className="text-xs leading-5 text-blue-300">
                This notice has a future publication date. CampusBot will
                include it in chatbot searches from that date.
              </p>
            </div>
          )}
        </div>

        <footer className="flex justify-end gap-3 border-t border-white/8 p-5">
          <button
            type="button"
            onClick={onClose}
            disabled={actionLoading}
            className="rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-300 hover:bg-white/5"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              actionLoading ||
              !form.title.trim() ||
              !form.desc.trim() ||
              !form.date
            }
            className="primary-button flex items-center gap-2 px-5 py-3 text-sm font-medium disabled:opacity-40"
          >
            {actionLoading ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}

            {actionLoading
              ? "Saving..."
              : isEditing
                ? "Save changes"
                : scheduled
                  ? "Schedule notice"
                  : "Publish notice"}
          </button>
        </footer>
      </form>
    </dialog>
  );
};

export default NewsModal;
