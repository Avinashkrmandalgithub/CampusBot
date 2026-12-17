import { useEffect, useRef, useState } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { useEventStore } from "../../store/useEventStore";

const DeleteEventModal = ({ event, onClose }) => {
  const dialogRef = useRef(null);

  const [error, setError] = useState("");

  const { deleteEvent, actionLoading } = useEventStore();

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => dialog.close();
  }, []);

  const handleDelete = async () => {
    setError("");

    const success = await deleteEvent(event._id);

    if (success) {
      onClose();
    } else {
      setError("Unable to delete event. Please try again.");
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-event-title"
      onCancel={(e) => {
        e.preventDefault();

        if (!actionLoading) onClose();
      }}
      className="m-auto w-[92%] max-w-md rounded-3xl border border-white/10 bg-[#0d1525] p-6 text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
        <Trash2 size={25} />
      </div>

      <h2 id="delete-event-title" className="text-xl font-semibold">
        Delete event?
      </h2>

      <p className="mt-3 wrap-anywhere text-sm leading-6 text-slate-400">
        Are you sure you want to delete{" "}
        <span className="font-medium text-white">{event.title}</span>? This
        action cannot be undone.
      </p>

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-400">
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={onClose}
          disabled={actionLoading}
          className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-slate-300 hover:bg-white/5"
        >
          Cancel
        </button>

        <button
          onClick={handleDelete}
          disabled={actionLoading}
          className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-medium transition hover:bg-red-500 disabled:opacity-50"
        >
          {actionLoading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Trash2 size={16} />
          )}

          {actionLoading ? "Deleting..." : "Delete event"}
        </button>
      </div>
    </dialog>
  );
};

export default DeleteEventModal;
