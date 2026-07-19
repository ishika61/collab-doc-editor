import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyDocuments } from "../api/documents";
import { getSharedWithMe } from "../api/share";
import { getErrorMessage } from "../api/axios";
import { LoadingState, ErrorState, EmptyState } from "../components/StatusStates";
import { useAuth } from "../context/AuthContext";

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function Dashboard() {
  const { user } = useAuth();
  const [myDocuments, setMyDocuments] = useState([]);
  const [sharedDocuments, setSharedDocuments] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  const loadData = async () => {
    setStatus("loading");
    setError("");
    try {
      const [mine, shared] = await Promise.all([getMyDocuments(), getSharedWithMe()]);
      setMyDocuments(mine.data.documents);
      setSharedDocuments(shared.data.documents);
      setStatus("ready");
    } catch (err) {
      setError(getErrorMessage(err));
      setStatus("error");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (status === "loading") {
    return <LoadingState label="Loading your dashboard..." />;
  }

  if (status === "error") {
    return <ErrorState message={error} onRetry={loadData} />;
  }

  const recentDocs = [...myDocuments].slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">Welcome back, {user?.name}</h1>
        <p className="text-sm text-slate-500">Here's what's happening with your documents.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">My Documents</p>
          <p className="mt-1 text-3xl font-semibold text-slate-800">{myDocuments.length}</p>
          <Link to="/documents" className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-800">
            View all →
          </Link>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Shared With Me</p>
          <p className="mt-1 text-3xl font-semibold text-slate-800">{sharedDocuments.length}</p>
          <Link to="/shared" className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-800">
            View all →
          </Link>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">Recent documents</h2>
          <Link to="/documents" className="text-sm font-medium text-indigo-600 hover:text-indigo-800">
            Go to My Documents
          </Link>
        </div>

        {recentDocs.length === 0 ? (
          <EmptyState
            title="No documents yet"
            description="Create your first document from the My Documents page to get started."
            action={
              <Link
                to="/documents"
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Create a document
              </Link>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <ul className="divide-y divide-slate-100">
              {recentDocs.map((doc) => (
                <li key={doc._id}>
                  <Link
                    to={`/documents/${doc._id}`}
                    className="flex items-center justify-between px-4 py-3 hover:bg-slate-50"
                  >
                    <span className="font-medium text-slate-700">{doc.title}</span>
                    <span className="text-xs text-slate-400">Updated {formatDate(doc.updatedAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
