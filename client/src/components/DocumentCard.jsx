import { useState } from "react";
import { useNavigate } from "react-router-dom";

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function DocumentCard({
  document,
  ownerName,
  onRename,
  onDelete,
  onShare,
  canManage = true,
}) {
  const navigate = useNavigate();
  const [isRenaming, setIsRenaming] = useState(false);
  const [title, setTitle] = useState(document.title);
  const [menuOpen, setMenuOpen] = useState(false);

  const submitRename = async (event) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || trimmed === document.title) {
      setIsRenaming(false);
      setTitle(document.title);
      return;
    }
    await onRename(document._id, trimmed);
    setIsRenaming(false);
  };

  return (
    <div className="group relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      <div>
        {isRenaming ? (
          <form onSubmit={submitRename} className="flex gap-2">
            <input
              autoFocus
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              onBlur={submitRename}
              maxLength={200}
              className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </form>
        ) : (
          <button
            type="button"
            onClick={() => navigate(`/documents/${document._id}`)}
            className="text-left text-base font-semibold text-slate-800 hover:text-indigo-700"
          >
            {document.title}
          </button>
        )}
        <p className="mt-1 text-xs text-slate-500">
          {ownerName ? `Shared by ${ownerName} · ` : ""}
          Updated {formatDate(document.updatedAt)}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(`/documents/${document._id}`)}
          className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
        >
          Open
        </button>

        {canManage && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              onBlur={() => setTimeout(() => setMenuOpen(false), 150)}
              className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100"
              aria-label="Document actions"
            >
              ⋯
            </button>
            {menuOpen && (
              <div className="absolute right-0 z-10 mt-1 w-36 rounded-lg border border-slate-200 bg-white py-1 text-sm shadow-lg">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setIsRenaming(true);
                    setMenuOpen(false);
                  }}
                  className="block w-full px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50"
                >
                  Rename
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onShare(document);
                    setMenuOpen(false);
                  }}
                  className="block w-full px-3 py-1.5 text-left text-slate-700 hover:bg-slate-50"
                >
                  Share
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onDelete(document);
                    setMenuOpen(false);
                  }}
                  className="block w-full px-3 py-1.5 text-left text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
