import { useEffect, useRef, useState } from "react";

import {
  BookOpen,
  X,
  Save,
  Loader2,
  Link2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { useUniversityStore } from "../../store/useUniversityStore";

import {
  UNIVERSITY_SECTIONS,
  isValidSource,
  isUniversitySource,
  countWords,
} from "../../utils/university";

const UniversityModal = ({ item, onClose, onSaved }) => {
  const dialogRef = useRef(null);

  const { addInfo, updateInfo, actionLoading } = useUniversityStore();

  const [error, setError] = useState("");

  const [form, setForm] = useState({
    section: item?.section || "",
    title: item?.title || "",
    content: item?.content || "",
    sourceUrl: item?.sourceUrl || "",
  });

  const sections = [
    ...new Set([
      ...UNIVERSITY_SECTIONS,
      ...(item?.section ? [item.section] : []),
    ]),
  ];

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
      section: form.section.trim(),
      title: form.title.trim(),
      content: form.content.trim(),
      sourceUrl: form.sourceUrl.trim(),
    };

    if (!payload.section || !payload.title || !payload.content) {
      return setError("Section, title and content are required.");
    }

    if (payload.sourceUrl && !isValidSource(payload.sourceUrl)) {
      return setError("Please provide a valid HTTPS source URL.");
    }

    const success = item
      ? await updateInfo(item._id, payload)
      : await addInfo(payload);

    if (success) {
      onSaved();
      onClose();
    } else {
      setError("Unable to save information. Please try again.");
    }
  };

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500/60 focus:ring-3 focus:ring-blue-500/10";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="knowledge-modal-title"
      onCancel={(e) => {
        e.preventDefault();

        if (!actionLoading) onClose();
      }}
      className="m-auto max-h-[92dvh] w-[94%] max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#0d1525] text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-white/10 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
            <BookOpen size={22} />
          </div>

          <div>
            <h2 id="knowledge-modal-title" className="text-lg font-semibold">
              {item ? "Edit knowledge entry" : "Add knowledge entry"}
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Manage information used by CampusBot
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          disabled={actionLoading}
          aria-label="Close"
          className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white"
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
            <span className="text-sm font-medium text-slate-300">Section</span>

            <select
              name="section"
              value={form.section}
              onChange={handleChange}
              className={`${inputClass} scheme-dark`}
              required
            >
              <option value="" className="bg-[#101827]">
                Select a section
              </option>

              {sections.map((section) => (
                <option key={section} value={section} className="bg-[#101827]">
                  {section}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-300">Title</span>

            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="BCA Fee Structure"
              maxLength={200}
              className={inputClass}
              required
            />
          </label>

          <label className="block space-y-2">
            <span className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-300">
                Knowledge content
              </span>

              <span className="text-xs text-slate-500">
                {countWords(form.content)} words
              </span>
            </span>

            <textarea
              name="content"
              value={form.content}
              onChange={handleChange}
              rows={7}
              placeholder="Enter accurate university information, eligibility, dates and relevant details..."
              className={`${inputClass} resize-y leading-6`}
              required
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-300">
              Source URL
              <span className="ml-2 text-xs text-slate-500">Recommended</span>
            </span>

            <div className="relative">
              <Link2
                size={17}
                className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-500"
              />

              <input
                type="url"
                name="sourceUrl"
                value={form.sourceUrl}
                onChange={handleChange}
                placeholder="https://www.brainwareuniversity.ac.in/..."
                className={`${inputClass} pl-11`}
              />
            </div>
          </label>

          {form.sourceUrl.trim() && (
            <div
              className={`flex items-center gap-2 text-xs ${
                isUniversitySource(form.sourceUrl)
                  ? "text-emerald-400"
                  : isValidSource(form.sourceUrl)
                    ? "text-amber-400"
                    : "text-red-400"
              }`}
            >
              {isUniversitySource(form.sourceUrl) ? (
                <>
                  <CheckCircle2 size={15} />
                  Brainware University domain detected
                </>
              ) : isValidSource(form.sourceUrl) ? (
                <>
                  <AlertCircle size={15} />
                  External source. Verify before publishing.
                </>
              ) : (
                <>
                  <AlertCircle size={15} />
                  Enter a valid HTTPS URL
                </>
              )}
            </div>
          )}

          <div className="rounded-xl border border-blue-500/15 bg-blue-500/5 p-4 text-xs leading-5 text-blue-300">
            CampusBot may use this information to answer student questions.
            Verify fees, dates and official policies before saving.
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

            {actionLoading ? "Saving..." : item ? "Save changes" : "Add entry"}
          </button>
        </div>
      </form>
    </dialog>
  );
};

export default UniversityModal;
