import { useEffect, useRef, useState } from "react";

import {
  X,
  BookOpen,
  Plus,
  LoaderCircle,
  CircleCheck,
  AlertCircle,
  Tags,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAnalyticsStore } from "../../store/useAnalyticsStore";

const categories = [
  "Exams",
  "Fees",
  "Admissions",
  "Hostel",
  "Library",
  "General",
];

const categoryMap = {
  exam: "Exams",
  fees: "Fees",
  admission: "Admissions",
  hostel: "Hostel",
  library: "Library",
};

const inputStyle = `
  w-full rounded-xl border border-white/10
  bg-[#0b1220] px-4 py-3
  text-sm text-slate-200
  outline-none transition-all
  placeholder:text-slate-600
  focus:border-blue-500/50
  focus:ring-2 focus:ring-blue-500/10
`;

const ConvertFAQModal = ({ query, onClose }) => {
  const dialogRef = useRef(null);

  const { convertToFAQ, actionLoading } = useAnalyticsStore();

  const [question, setQuestion] = useState(query.question || "");

  const [answer, setAnswer] = useState("");

  const [category, setCategory] = useState(
    categoryMap[query.intent] || "General",
  );

  const [tags, setTags] = useState([
    ...new Set(
      [
        query.intent !== "unknown" ? query.intent : null,
        query.course?.toLowerCase(),
      ].filter(Boolean),
    ),
  ]);

  const [tagInput, setTagInput] = useState("");
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  const addTag = () => {
    const value = tagInput.trim().toLowerCase();

    if (!value) return;

    if (value.length > 60) {
      toast.error("Tag must be under 60 characters.");
      return;
    }

    if (tags.length >= 20) {
      toast.error("Maximum 20 tags allowed.");
      return;
    }

    if (tags.includes(value)) {
      toast.error("Tag already exists.");
      return;
    }

    setTags((previous) => [...previous, value]);
    setTagInput("");
  };

  const removeTag = (tag) => {
    setTags((previous) => previous.filter((item) => item !== tag));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (actionLoading) return;

    if (!question.trim() || !answer.trim()) {
      toast.error("Question and answer are required.");
      return;
    }

    if (!verified) {
      toast.error("Please verify the answer before publishing.");
      return;
    }

    const finalTags = [
      ...new Set([
        ...tags,
        ...(tagInput.trim() ? [tagInput.trim().toLowerCase()] : []),
      ]),
    ];

    if (finalTags.length > 20 || finalTags.some((tag) => tag.length > 60)) {
      toast.error("Check your tags.");
      return;
    }

    const success = await convertToFAQ(query._id, {
      question: question.trim(),
      answer: answer.trim(),
      category,
      tags: finalTags,
    });

    if (success) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="convert-faq-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!actionLoading) onClose();
      }}
      className="m-auto max-h-[92dvh] w-[94%] max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-[#101827] p-0 text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={handleSubmit} className="flex max-h-[92dvh] flex-col">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/8 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/10 p-3">
              <BookOpen size={22} className="text-blue-400" />
            </div>

            <div>
              <h2 id="convert-faq-title" className="text-lg font-semibold">
                Add to knowledge base
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Turn a student question into a reusable answer.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={actionLoading}
            aria-label="Close modal"
            className="rounded-xl p-2 text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          <div className="rounded-xl border border-blue-500/15 bg-blue-500/5 p-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-blue-400">
              Original student question
            </p>

            <p className="wrap-anywhere text-sm leading-6 text-slate-200">
              {query.question}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {[
                query.intent,
                query.course,
                query.semester ? `Semester ${query.semester}` : null,
                query.language,
              ]
                .filter(Boolean)
                .map((item, index) => (
                  <span
                    key={`${item}-${index}`}
                    className="rounded-md bg-white/5 px-2 py-1 text-[11px] capitalize text-slate-400"
                  >
                    {item}
                  </span>
                ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="faq-question"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              FAQ question
            </label>

            <textarea
              id="faq-question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              rows={2}
              maxLength={1500}
              required
              className={`${inputStyle} resize-none`}
              placeholder="Enter a clear, reusable question"
            />
          </div>

          <div>
            <label
              htmlFor="faq-category"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Category
            </label>

            <select
              id="faq-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className={inputStyle}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="faq-answer"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Answer
            </label>

            <textarea
              id="faq-answer"
              value={answer}
              onChange={(event) => {
                setAnswer(event.target.value);
                setVerified(false);
              }}
              rows={6}
              maxLength={10000}
              required
              className={`${inputStyle} min-h-36 resize-y leading-6`}
              placeholder="Write the verified answer. Include an official source link when available..."
            />

            <p className="mt-1 text-right text-[11px] text-slate-500">
              {answer.length}/10000
            </p>
          </div>

          <div>
            <label
              htmlFor="faq-tags"
              className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300"
            >
              <Tags size={16} />
              Search tags
            </label>

            <div className="flex items-center gap-2">
              <input
                id="faq-tags"
                value={tagInput}
                onChange={(event) => setTagInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === ",") {
                    event.preventDefault();
                    addTag();
                  }
                }}
                maxLength={60}
                placeholder="Add a keyword and press Enter"
                className={inputStyle}
              />

              <button
                type="button"
                onClick={addTag}
                aria-label="Add tag"
                className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-3 text-blue-400 hover:bg-blue-500/20"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-2 rounded-lg border border-blue-500/15 bg-blue-500/10 px-3 py-1.5 text-xs text-blue-300"
                >
                  {tag}

                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    aria-label={`Remove ${tag}`}
                    className="hover:text-white"
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-amber-500/15 bg-amber-500/5 p-4">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-400" />

            <p className="text-xs leading-5 text-amber-200/80">
              Published answers will be available to students. Remove personal
              information and verify dates, fees and university policies before
              publishing.
            </p>
          </div>

          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={verified}
              onChange={(event) => setVerified(event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-blue-500"
            />

            <span className="text-sm text-slate-300">
              I have reviewed and verified this answer.
            </span>
          </label>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-white/8 p-5">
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
              actionLoading || !verified || !question.trim() || !answer.trim()
            }
            className="primary-button flex items-center gap-2 px-5 py-3 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
          >
            {actionLoading ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Publishing...
              </>
            ) : (
              <>
                <CircleCheck size={17} />
                Publish FAQ
              </>
            )}
          </button>
        </div>
      </form>
    </dialog>
  );
};

export default ConvertFAQModal;
