import { useState } from "react";
import Modal from "./Modal";

export default function ConfirmDeleteModal({ document, onClose, onConfirm }) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm(document._id);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal title="Delete document" onClose={onClose}>
      <p className="text-sm text-slate-600">
        Are you sure you want to delete <span className="font-medium">"{document.title}"</span>?
        This cannot be undone.
      </p>
      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isDeleting}
          className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </Modal>
  );
}
