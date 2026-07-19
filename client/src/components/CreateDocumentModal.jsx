import { useRef, useState } from "react";
import Modal from "./Modal";
import { getErrorMessage } from "../api/axios";

export default function CreateDocumentModal({ onClose, onCreate, onUpload }) {
  const [title, setTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Enter a document title.");
      return;
    }
    setIsSubmitting(true);
    try {
      await onCreate(trimmed);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setIsSubmitting(true);
    try {
      await onUpload(file);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <Modal title="New document" onClose={onClose}>
      <form onSubmit={handleCreate} className="space-y-3">
        <div>
          <label htmlFor="new-doc-title" className="mb-1 block text-sm font-medium text-slate-700">
            Title
          </label>
          <input
            id="new-doc-title"
            autoFocus
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Untitled document"
            maxLength={200}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isSubmitting ? "Creating..." : "Create blank document"}
        </button>
      </form>

      <div className="my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs uppercase text-slate-400">or</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isSubmitting}
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
      >
        Upload a .txt or .md file
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.md"
        className="hidden"
        onChange={handleFileChange}
      />
    </Modal>
  );
}
