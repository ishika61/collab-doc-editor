import { useEffect, useState } from "react";
import * as shareApi from "../api/share";
import { getErrorMessage } from "../api/axios";
import { LoadingState, ErrorState, EmptyState } from "../components/StatusStates";
import DocumentCard from "../components/DocumentCard";

export default function SharedWithMe() {
  const [documents, setDocuments] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  const loadDocuments = async () => {
    setStatus("loading");
    setError("");
    try {
      const res = await shareApi.getSharedWithMe();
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">Shared With Me</h1>
        <p className="text-sm text-slate-500">Documents other people have shared with you.</p>
      </div>

      {status === "loading" && <LoadingState label="Loading shared documents..." />}
      {status === "error" && <ErrorState message={error} onRetry={loadDocuments} />}

      {status === "ready" &&
        (documents.length === 0 ? (
          <EmptyState
            title="Nothing shared with you yet"
            description="Documents that other users share with your email will show up here."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => (
              <DocumentCard key={doc._id} document={doc} ownerName={doc.owner?.name} canManage={false} />
            ))}
          </div>
        ))}
    </div>
  );
}
