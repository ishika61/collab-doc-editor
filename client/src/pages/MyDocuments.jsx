import { useEffect, useState } from "react";
import * as documentsApi from "../api/documents";
import * as uploadApi from "../api/upload";
import { getErrorMessage } from "../api/axios";
import { LoadingState, ErrorState, EmptyState } from "../components/StatusStates";
import DocumentCard from "../components/DocumentCard";
import CreateDocumentModal from "../components/CreateDocumentModal";
import ShareModal from "../components/ShareModal";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";

export default function MyDocuments() {
  const [documents, setDocuments] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [shareTarget, setShareTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadDocuments = async () => {
    setStatus("loading");
    setError("");
    try {
      const res = await documentsApi.getMyDocuments();
      setDocuments(res.data.documents);
      setStatus("ready");
    } catch (err) {
      setError(getErrorMessage(err));
      setStatus("error");
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleCreate = async (title) => {
    const res = await documentsApi.createDocument(title);
    setDocuments((prev) => [res.data.document, ...prev]);
  };

  const handleUpload = async (file) => {
    const res = await uploadApi.uploadDocument(file);
    setDocuments((prev) => [res.data.document, ...prev]);
  };

  const handleRename = async (documentId, title) => {
    const res = await documentsApi.updateDocument(documentId, { title });
    setDocuments((prev) => prev.map((doc) => (doc._id === documentId ? res.data.document : doc)));
  };

  const handleDelete = async (documentId) => {
    await documentsApi.deleteDocument(documentId);
    setDocuments((prev) => prev.filter((doc) => doc._id !== documentId));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">My Documents</h1>
          <p className="text-sm text-slate-500">Documents you own and manage.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + New document
        </button>
      </div>

      {status === "loading" && <LoadingState label="Loading your documents..." />}
      {status === "error" && <ErrorState message={error} onRetry={loadDocuments} />}

      {status === "ready" &&
        (documents.length === 0 ? (
          <EmptyState
            title="No documents yet"
            description="Create a blank document or upload a .txt/.md file to get started."
            action={
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Create a document
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => (
              <DocumentCard
                key={doc._id}
                document={doc}
                onRename={handleRename}
                onDelete={setDeleteTarget}
                onShare={setShareTarget}
              />
            ))}
          </div>
        ))}

      {showCreateModal && (
        <CreateDocumentModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreate}
          onUpload={handleUpload}
        />
      )}

      {shareTarget && <ShareModal document={shareTarget} onClose={() => setShareTarget(null)} />}

      {deleteTarget && (
        <ConfirmDeleteModal
          document={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
