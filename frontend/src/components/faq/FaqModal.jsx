import { useEffect, useRef, useState } from "react";

import { X, BookOpen, Plus, Save, LoaderCircle, Tags } from "lucide-react";

import toast from "react-hot-toast";
import { useFaqStore } from "../../store/useFaqStore";

const categories = [
  "Exams",
  "Fees",
  "Admissions",
  "Hostel",
  "Library",
  "General",
];

const inputStyle = `
  w-full rounded-xl border border-white/10
  bg-[#080f1e] px-4 py-3
  text-sm text-slate-200
  outline-none transition-all
  focus:border-blue-500/50
  focus:ring-2 focus:ring-blue-500/10
`;

const FaqModal = ({ faq = null, onClose }) => {
  const dialogRef = useRef(null);

  const { addFaq, updateFaq, actionLoading } = useFaqStore();

  const isEditing = Boolean(faq);

  const [question, setQuestion] = useState(faq?.question || "");

  const [answer, setAnswer] = useState(faq?.answer || "");

  const [category, setCategory] = useState(faq?.category || "General");

  const [tags, setTags] = useState(faq?.tags || []);
  const [tagInput, setTagInput] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => dialog.close();
  }, []);

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase();

    if (!tag) return;

    if (tags.some((item) => item.toLowerCase() === tag)) {
      toast.error("Tag already exists.");
      return;
    }

    if (tags.length >= 20) {
      toast.error("Maximum 20 tags allowed.");
      return;
    }

    setTags((previous) => [...previous, tag]);
    setTagInput("");
  };

  const removeTag = (tag) => {
    setTags((previous) => previous.filter((item) => item !== tag));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!question.trim() || !answer.trim()) {
      toast.error("Question and answer are required.");
      return;
    }

    const finalTags = [
      ...new Set(
        [...tags, tagInput]
          .map((tag) => tag.trim().toLowerCase())
          .filter(Boolean),
      ),
    ];

    if (finalTags.length > 20 || finalTags.some((tag) => tag.length > 60)) {
      toast.error("Please check your search tags.");
      return;
    }

    const payload = {
      question: question.trim(),
      answer: answer.trim(),
      category,
      tags: finalTags,
    };

    const success = isEditing
      ? await updateFaq(faq._id, payload)
      : await addFaq(payload);

    if (success) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="faq-modal-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!actionLoading) onClose();
      }}
      className="m-auto max-h-[92dvh] w-[94%] max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-[#101827] p-0 text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={handleSubmit} className="flex max-h-[92dvh] flex-col">
        <div className="flex items-center justify-between border-b border-white/8 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/10 p-3">
              <BookOpen size={22} className="text-blue-400" />
            </div>

            <div>
              <h2 id="faq-modal-title" className="text-lg font-semibold">
                {isEditing ? "Edit FAQ" : "Create FAQ"}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Manage CampusBot's knowledge base.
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
          <div>
            <label
              htmlFor="question"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Question
            </label>

            <textarea
              id="question"
              rows={2}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="What are the library timings?"
              className={`${inputStyle} resize-none`}
              maxLength={1500}
              required
            />
          </div>

          <div>
            <label
              htmlFor="category"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Category
            </label>

            <select
              id="category"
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
              htmlFor="answer"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Answer
            </label>

            <textarea
              id="answer"
              rows={7}
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder="Write a clear and verified answer..."
              className={`${inputStyle} min-h-36 resize-y leading-6`}
              maxLength={10000}
              required
            />

            <div className="mt-2 flex justify-between text-[11px] text-slate-500">
              <span>Markdown supported</span>
              <span>{answer.length}/10000</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="tags"
              className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300"
            >
              <Tags size={16} />
              Search tags
            </label>

            <div className="flex items-center gap-2">
              <input
                id="tags"
                value={tagInput}
                maxLength={60}
                onChange={(event) => setTagInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === ",") {
                    event.preventDefault();
                    addTag();
                  }
                }}
                placeholder="Type a keyword and press Enter"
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
                  className="flex items-center gap-2 rounded-lg bg-blue-500/10 px-3 py-1.5 text-xs text-blue-300"
                >
                  {tag}

                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    aria-label={`Remove ${tag}`}
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-white/8 p-5">
          <button
            type="button"
            disabled={actionLoading}
            onClick={onClose}
            className="rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-300 hover:bg-white/5"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={actionLoading || !question.trim() || !answer.trim()}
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
                : "Publish FAQ"}
          </button>
        </div>
      </form>
    </dialog>
  );
};

export default FaqModal;
