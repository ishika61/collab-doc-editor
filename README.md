# Collaborative Document Editor

A focused backend for the Ajaia Full Stack Product Engineer take-home assignment. It supports JWT login, persisted documents, simple sharing, and `.txt`/`.md` imports.

## Included backend scope

- JWT login, logout, and current-user lookup
- Create, rename, update, list, read, and delete documents
- Owner-only sharing with registered users; shared users can read and edit
- `.txt` and `.md` uploads that create documents
- MongoDB persistence and an automated API test

Deliberate scope cuts: no granular roles, document versioning, DOCX parsing, or real-time collaboration. The frontend is a separate remaining work item.

## Local setup

Prerequisites: Node.js 20+, npm, and MongoDB Atlas (or compatible MongoDB).

```bash
cd server
npm install
```

Create `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<url-encoded-password>@<cluster-host>/?retryWrites=true&w=majority
JWT_SECRET=<long-random-secret>
JWT_EXPIRES_IN=7d
```

In MongoDB Atlas, add your public IP under **Security → Network Access** and create a database user under **Security → Database Access**.

```bash
node src/scripts/seedUsers.js
npm run dev
npm test
```

Demo accounts:

- `ishika@example.com` / `Password@123`
- `demo@example.com` / `Password@123`

## API summary

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/login` | Sign in and receive a JWT |
| POST | `/api/auth/logout` | Confirm stateless logout |
| GET | `/api/auth/me` | Get the authenticated user |
| POST / GET | `/api/documents` | Create / list owned documents |
| GET / PATCH / DELETE | `/api/documents/:documentId` | Read, update, or delete a document |
| POST | `/api/share/:documentId` | Share an owned document by email |
| GET | `/api/share/shared-with-me` | List documents shared with the user |
| POST | `/api/upload` | Upload a `.txt` or `.md` file as a document |

Use `Authorization: Bearer <token>` on protected endpoints. For `/api/upload`, send multipart form-data with a `file` field. The upload limit is 2 MB.

## Deployment

Set `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `PORT` in the hosting provider’s environment settings. Never commit `.env` files or credentials. Configure Atlas Network Access for the deployment provider’s outbound IP range.

See [ARCHITECTURE.md](ARCHITECTURE.md) and [AI_WORKFLOW.md](AI_WORKFLOW.md).
