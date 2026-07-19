# AI Workflow Note

## Tools used

I used OpenAI Codex as a pair-programming assistant for implementation and review. It accelerated repetitive setup, endpoint scaffolding, test design, and documentation drafting.

## Where AI materially helped

- Broke the requirements into small backend increments.
- Drafted Mongoose schemas, Express route wiring, and validation paths.
- Identified review issues: credential logging, startup ordering, malformed-request handling, and stale sharing records after deletion.
- Produced an initial automated API test and documentation outline.

## Human judgment and scope control

I kept the product intentionally small: owner/shared-editor access, `.txt`/`.md` imports, and stateless JWT logout. I rejected real-time collaboration, DOCX parsing, granular permissions, version history, and an unnecessary service layer because they would dilute the core workflow within the timebox.

AI-generated suggestions were reviewed and adjusted to preserve the existing API routes and keep the implementation interview-readable.

## Verification approach

- Run the automated authentication API test with `npm test`.
- Manually verify login, document creation/editing, upload, sharing between the two demo accounts, and persistence after refresh in the deployed product.
- Verify MongoDB Atlas Network Access independently when diagnosing connectivity issues.
