import { useEffect, useRef } from "react";
import { Trash2, LoaderCircle } from "lucide-react";

import { useFaqStore } from "../../store/useFaqStore";

const DeleteFaqModal = ({ faq, onClose }) => {
  const dialogRef = useRef(null);

  const { deleteFaq, actionLoading } = useFaqStore();

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => dialog.close();
  }, []);

  const handleDelete = async () => {
    const success = await deleteFaq(faq._id);

    if (success) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-faq-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!actionLoading) onClose();
      }}
      className="m-auto w-[92%] max-w-md rounded-3xl border border-white/10 bg-[#101827] p-6 text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10">
        <Trash2 size={25} className="text-red-400" />
      </div>

      <h2 id="delete-faq-title" className="text-xl font-semibold">
        Delete this FAQ?
      </h2>

      <p className="mt-3 text-sm leading-6 text-slate-400">
        This answer will be permanently removed from CampusBot's knowledge base.
      </p>

      <div className="my-5 max-h-36 overflow-y-auto rounded-xl border border-white/8 bg-white/3 p-4">
        <p className="wrap-anywhere text-sm text-slate-200">{faq.question}</p>
      </div>

      <div className="flex justify-end gap-3">
        <button
          autoFocus
          onClick={onClose}
          disabled={actionLoading}
          className="rounded-xl border border-white/10 px-5 py-2.5 text-sm hover:bg-white/5"
        >
          Cancel
        </button>

        <button
          onClick={handleDelete}
          disabled={actionLoading}
          className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-medium hover:bg-red-500 disabled:opacity-50"
        >
          {actionLoading ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <Trash2 size={16} />
          )}

          {actionLoading ? "Deleting..." : "Delete FAQ"}
        </button>
      </div>
    </dialog>
  );
};

export default DeleteFaqModal;
