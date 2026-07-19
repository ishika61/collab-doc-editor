import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import * as documentsApi from "../api/documents";
import { getErrorMessage } from "../api/axios";
import { LoadingState, ErrorState } from "../components/StatusStates";
import RichTextEditor from "../components/RichTextEditor";
import ShareModal from "../components/ShareModal";
import { useAuth } from "../context/AuthContext";

export default function DocumentEditor() {
  const { documentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [document, setDocument] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [saveState, setSaveState] = useState("saved"); // saved | saving | error
  const [showShareModal, setShowShareModal] = useState(false);

  const saveTimeout = useRef(null);
  const latestContent = useRef("");

  const loadDocument = async () => {
    setStatus("loading");
    setError("");
    try {
      const res = await documentsApi.getDocument(documentId);
      setDocument(res.data.document);
      setTitle(res.data.document.title);
      setContent(res.data.document.content);
      latestContent.current = res.data.document.content;
      setStatus("ready");
    } catch (err) {
      setError(getErrorMessage(err));
      setStatus("error");
    }
  };

  useEffect(() => {
    loadDocument();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documentId]);

  useEffect(
    () => () => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
    },
    []
  );

  const persist = async (updates) => {
    setSaveState("saving");
    try {
      await documentsApi.updateDocument(documentId, updates);
      setSaveState("saved");
    } catch (err) {
      setError(getErrorMessage(err));
      setSaveState("error");
    }
  };

  const handleContentChange = (html) => {
    latestContent.current = html;
    setSaveState("saving");
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(() => {
      persist({ content: latestContent.current });
    }, 800);
  };

  const handleTitleBlur = () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setTitle(document.title);
      return;
    }
    if (trimmed !== document.title) {
      setDocument((prev) => ({ ...prev, title: trimmed }));
      persist({ title: trimmed });
    }
  };

  const handleManualSave = () => {
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    persist({ content: latestContent.current });
  };

  if (status === "loading") {
    return <LoadingState label="Opening document..." />;
  }

  if (status === "error") {
    return <ErrorState message={error} onRetry={loadDocument} />;
  }

  const isOwner = document.owner === user?.id || document.owner?._id === user?.id;

  const saveLabel =
    saveState === "saving" ? "Saving..." : saveState === "error" ? "Save failed" : "All changes saved";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="text-sm font-medium text-slate-500 hover:text-slate-700"
        >
          ← Back
        </button>
        <div className="flex items-center gap-3">
          <span
            className={`text-xs ${
              saveState === "error" ? "text-red-600" : "text-slate-400"
            }`}
          >
            {saveLabel}
          </span>
          {isOwner && (
            <button
              type="button"
              onClick={() => setShowShareModal(true)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Share
            </button>
          )}
          <button
            type="button"
            onClick={handleManualSave}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Save
          </button>
        </div>
      </div>

      <input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onBlur={handleTitleBlur}
        maxLength={200}
        className="w-full border-none bg-transparent text-2xl font-semibold text-slate-800 focus:outline-none"
        placeholder="Untitled document"
      />

      <RichTextEditor content={content} onChange={handleContentChange} />

      {showShareModal && (
        <ShareModal document={document} onClose={() => setShowShareModal(false)} />
      )}
    </div>
  );
}
