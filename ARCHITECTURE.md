# Architecture Note

## Prioritized product slice

This project focuses on a practical document workflow: authenticated access, persisted rich-text content, basic sharing, and text/Markdown imports. It intentionally does not recreate Google Docs.

## Backend structure

- `models`: Mongoose models for users, documents, and shares.
- `controllers`: validation, business rules, and JSON responses.
- `routes`: stable REST endpoints and middleware composition.
- `middleware`: bearer authentication, upload validation, and fallback errors.
- `config`: database connection setup.

## Data and authorization

`Document` stores a title, HTML content, and its owner. `DocumentShare` stores access independently, with a compound unique index on `{ document, sharedWith }` to prevent duplicate shares.

JWT middleware resolves the user for protected requests. Owners create, delete, and share documents. Owners and users with a share record can read and update documents. This deliberately implements two access states: owner and shared editor.

## Key tradeoffs

- HTML is persisted because it maps directly to Tiptap serialization.
- Multer memory storage with a 2 MB limit avoids temporary-file cleanup for small text imports.
- Logout is stateless: clients discard their JWT. Token revocation is out of scope.
- The server waits for MongoDB before accepting HTTP traffic, avoiding a partially available API.

## Next steps

With more time: pagination, share revocation, document versioning, rate limiting, structured logs, HTML sanitization at the rendering boundary, and an integration-test database.
