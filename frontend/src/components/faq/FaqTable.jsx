import { useState } from "react";

import { Pencil, Trash2, ChevronDown, ChevronUp, BookOpen } from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import FaqModal from "./FaqModal";
import DeleteFaqModal from "./DeleteFaqModal";

const categoryStyles = {
  Exams: "bg-blue-500/10 text-blue-400",
  Fees: "bg-emerald-500/10 text-emerald-400",
  Admissions: "bg-violet-500/10 text-violet-400",
  Hostel: "bg-amber-500/10 text-amber-400",
  Library: "bg-cyan-500/10 text-cyan-400",
  General: "bg-slate-500/10 text-slate-300",
};

const FaqTable = ({ faqs }) => {
  const [expandedId, setExpandedId] = useState(null);
  const [editingFaq, setEditingFaq] = useState(null);
  const [deletingFaq, setDeletingFaq] = useState(null);

  if (!faqs.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/8 bg-[#101827]/80 px-5 py-16 text-center">
        <BookOpen size={36} className="text-slate-600" />

        <h3 className="font-semibold text-white">No FAQs found</h3>

        <p className="text-sm text-slate-500">
          Try a different search or category.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-white/8 bg-[#101827]/80">
        <div className="hidden grid-cols-[minmax(0,1fr)_130px_180px_100px] gap-4 border-b border-white/8 bg-white/3 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 lg:grid">
          <span>Question</span>
          <span>Category</span>
          <span>Search tags</span>
          <span className="text-right">Actions</span>
        </div>

        <div className="divide-y divide-white/6">
          {faqs.map((faq) => {
            const expanded = expandedId === faq._id;

            return (
              <article
                key={faq._id}
                className="transition-colors hover:bg-white/2"
              >
                <div className="grid grid-cols-1 items-center gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_130px_180px_100px] lg:px-6">
                  <button
                    onClick={() => setExpandedId(expanded ? null : faq._id)}
                    aria-expanded={expanded}
                    className="flex min-w-0 items-start gap-3 text-left"
                  >
                    <div className="mt-0.5 shrink-0 text-slate-500">
                      {expanded ? (
                        <ChevronUp size={17} className="text-blue-400" />
                      ) : (
                        <ChevronDown size={17} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="wrap-anywhere text-sm font-medium leading-6 text-slate-200 hover:text-blue-300">
                        {faq.question}
                      </p>

                      <p className="mt-1 text-[11px] text-slate-500">
                        Updated{" "}
                        {new Date(
                          faq.updatedAt || faq.createdAt,
                        ).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </button>

                  <div>
                    <span
                      className={`inline-flex rounded-lg px-3 py-1.5 text-xs font-medium ${
                        categoryStyles[faq.category] || categoryStyles.General
                      }`}
                    >
                      {faq.category}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {faq.tags?.length ? (
                      <>
                        {faq.tags.slice(0, 3).map((tag, index) => (
                          <span
                            key={`${tag}-${index}`}
                            className="max-w-40 truncate rounded-md border border-white/6 bg-white/4 px-2 py-1 text-[11px] text-slate-400"
                          >
                            {tag}
                          </span>
                        ))}

                        {faq.tags.length > 3 && (
                          <span className="rounded-md bg-blue-500/10 px-2 py-1 text-[11px] text-blue-400">
                            +{faq.tags.length - 3}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-xs text-slate-500">No tags</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 lg:justify-end">
                    <button
                      onClick={() => setEditingFaq(faq)}
                      title="Edit FAQ"
                      aria-label="Edit FAQ"
                      className="rounded-xl border border-blue-500/10 bg-blue-500/5 p-2.5 text-blue-400 hover:bg-blue-500/15"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => setDeletingFaq(faq)}
                      title="Delete FAQ"
                      aria-label="Delete FAQ"
                      className="rounded-xl border border-red-500/10 bg-red-500/5 p-2.5 text-red-400 hover:bg-red-500/15"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="animate-fade-in px-5 pb-5 lg:px-6">
                    <div className="rounded-xl border border-blue-500/10 bg-[#0b1220] p-5">
                      <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-blue-400">
                        Answer
                      </p>

                      <div className="chat-markdown">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            img: () => null,

                            a: ({ href, children }) => (
                              <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {children}
                              </a>
                            ),
                          }}
                        >
                          {faq.answer}
                        </ReactMarkdown>
                      </div>

                      {faq.tags?.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-2 border-t border-white/6 pt-4">
                          {faq.tags.map((tag, index) => (
                            <span
                              key={`${tag}-${index}`}
                              className="rounded-lg bg-blue-500/10 px-2.5 py-1 text-xs text-blue-300"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {editingFaq && (
        <FaqModal faq={editingFaq} onClose={() => setEditingFaq(null)} />
      )}

      {deletingFaq && (
        <DeleteFaqModal
          faq={deletingFaq}
          onClose={() => setDeletingFaq(null)}
        />
      )}
    </>
  );
};

export default FaqTable;
