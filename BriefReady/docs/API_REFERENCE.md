# BriefReady – Backend API Reference

Base URL: `http://localhost:5000`

## Health Check
- **GET `/api/health`** — Public. Returns `{ status: "ok", message: "BriefReady API is running", timestamp }`.

## AI Analysis
- **POST `/api/analysis`** — Rate-limited (30 req / 15 min).
  - Body: `{ "originalText": string (1..20000 chars) }`
  - Success `200`: `{ success: true, data: { analysis, prioritisedQuestions } }`
  - Errors: `400 VALIDATION_ERROR`, `422 ANALYSIS_ERROR`, `429 RATE_LIMIT_EXCEEDED`, `502 GEMINI_API_ERROR`

## Projects
- **POST `/api/projects`**
  - Body: `{ "title": string, "originalText": string, "description"?: string, "runAnalysis"?: boolean }`
  - Success `201`: `{ success: true, data: Project }`
- **GET `/api/projects`**
  - Query: `page` (default 1), `limit` (default 20, max 100), `sortBy` (`createdAt | updatedAt | title`), `order` (`asc | desc`)
  - Success `200`: `{ success: true, data: Project[], pagination: { page, limit, total, totalPages } }`
- **GET `/api/projects/:id`**
  - Params: `id` (MongoDB ObjectId)
  - Success `200`: `{ success: true, data: Project }` | Error `404 PROJECT_NOT_FOUND`
- **PATCH `/api/projects/:id/brief`**
  - Body: `{ "content"?: string, "checklist"?: string[] }` (strict; protected fields rejected)
  - Success `200`: `{ success: true, data: Project }`
- **DELETE `/api/projects/:id`**
  - Deletes project and associated `ClientAnswer` records.
  - Success `200`: `{ success: true, message }`
- **POST `/api/projects/:id/share-token`**
  - Generates a cryptographically random share token (stores SHA-256 hash).
  - Success `201`: `{ success: true, data: { shareToken, expiresAt } }`
- **DELETE `/api/projects/:id/share-token`**
  - Revokes the active share token.
  - Success `200`: `{ success: true, message }`

## Client Confirmation
- **GET `/api/client/projects/:id/questions`** — Returns prioritised clarification questions for a project.
- **POST `/api/client/projects/:id/answers`** — Body: `{ pointId, question, quote?, status: "Confirmed" | "Answered", answerText }`. Upserts answer per `(projectId, pointId)`.
- **GET `/api/client/projects/:id/answers`** — Returns saved `ClientAnswer` records for a project.
- **GET `/api/client/public/:token`** — Public (requires valid, non-expired, non-revoked share token). Returns safe project brief, questions, and answers.

