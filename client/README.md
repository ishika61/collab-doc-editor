# Collaborative Document Editor — Frontend

React + Vite + Tailwind CSS + React Router + Axios + Tiptap frontend for the existing Express/MongoDB backend in `../server`. The backend was not modified; every request uses its documented API contract.

## Setup

```bash
cd client
npm install
```

`client/.env` is already included and points at the backend:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the backend first (see `../README.md`), then run the frontend:

```bash
npm run dev
```

Visit `http://localhost:5173`.

Demo accounts (seeded on the backend):
- `ishika@example.com` / `Password@123`
- `demo@example.com` / `Password@123`

## What's implemented

- **Auth**: login, logout, session restore via `/api/auth/me`, JWT stored in `localStorage` and attached to every request via an Axios interceptor. A 401 response clears the session and redirects to `/login`.
- **Protected routes**: `/`, `/documents`, `/documents/:id`, `/shared` all require a valid session (`ProtectedRoute` + React Router).
- **Dashboard**: quick counts and recent documents.
- **My Documents**: list, create (blank), rename (inline), delete (with confirmation), share by email, upload `.txt`/`.md` files as new documents.
- **Shared With Me**: read-only list of documents shared by other users, showing the owner's name; documents can still be opened and edited per the backend's access rules.
- **Editor**: Tiptap rich-text editor with Bold, Italic, Underline, H1–H3, bullet list, and numbered list. Title is editable inline. Content autosaves 800ms after you stop typing (via `PATCH /api/documents/:id`) and there's also a manual "Save" button.
- **Loading / empty / error states** on every data-fetching view, with retry buttons where relevant.

## Project structure

```
src/
  api/            axios instance + one module per resource (auth, documents, share, upload)
  components/     shared UI: layout, protected route, editor, modals, status states
  context/        AuthContext (session state)
  pages/          Login, Dashboard, MyDocuments, SharedWithMe, DocumentEditor
```

## Notes

- No new backend endpoints or fields were introduced — the client only calls the routes and payload shapes already defined in `server/src`.
- Tailwind v4 is wired up via `@tailwindcss/vite`, so there's no separate `tailwind.config.js`/PostCSS setup required.
