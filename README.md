# Feelform — Conversational Form Builder

A full-stack conversational form platform built with **Next.js (App Router, TypeScript, Tailwind CSS)** and **FastAPI (Python, SQLAlchemy 2.0, SQLite)**, engineered to replicate Typeform's visual design, 4-pane builder, one-question-at-a-time respondent flow, conditional branching, and analytics.

- **Live Web App (Vercel):** https://feelform.vercel.app
- **Live API & Docs (Render):** https://feelform.onrender.com/docs
- **GitHub Repository:** https://github.com/radhilnarula1-afk/feelform

---

## Feature Checklist (Core + Bonus)

| Category | Feature | Status | Notes |
|---|---|---|---|
| **Form Builder** | Create form with title & ordered questions | Implemented | Debounced autosave + soft-delete recovery |
| **Form Builder** | Drag-and-drop question reordering | Implemented | `@dnd-kit/core` + `@dnd-kit/sortable`, persisted via `PUT /questions/order` |
| **Form Builder** | 16 Question Types | Implemented | Short text, Long text, Multiple choice, Dropdown, Email, Number, Yes/No, Rating, Opinion scale, NPS, Statement, Date, Phone, Website, Legal, **File Upload** |
| **Form Builder** | Per-question settings & live preview | Implemented | Required toggle, descriptions, choices, min/max, Desktop & iPhone Mobile preview |
| **Form Management** | CRUD, Duplicate, Rename, Delete | Implemented | Safe foreign-key cascade across answers, responses, and questions |
| **Form Management** | Publish / Unpublish & Shareable Slug | Implemented | Generates public `/f/[slug]`, QR code, link preview, iframe & email embeds |
| **Respondent Flow** | One-question-at-a-time full-screen UI | Implemented | Smooth transitions, keyboard navigation (`Enter`, `Shift+Enter`, `↑`/`↓`), progress bar |
| **Respondent Flow** | Client + server validation & Thank-You screen | Implemented | Zero login required on `/f/[slug]`; `@q1` answer recall piping |
| **Results & Analytics** | Per-form summary, response table, detail drawer | Implemented | Views, Starts, Submissions, Completion rate, Avg time, bar charts, quote cards |
| **Bonus: Branching** | Visual Workflow canvas + conditional logic jumps | Implemented | `equals`, `not_equals`, `contains`, `gt`, `lt`, `is_answered` -> target question or Ending |
| **Bonus: Themes** | Custom themes (colors, fonts, corner radius) | Implemented | 6 presets (default **Pearl White**) + custom color pickers |
| **Bonus: Export** | CSV response export | Implemented | Formula-injection sanitized (`=`, `+`, `-`, `@` prefixed) |
| **Bonus: Tracking** | Views, Starts, Completion rate & Avg duration | Implemented | Tracked via `POST /api/public/forms/{slug}/events` |
| **Bonus: File Upload** | File Upload + **Groq AI** extraction | Implemented | Reads `.txt`/`.csv`/`.json`/`.pdf` & images (`llama-4-scout-17b-16e-instruct`) |
| **Bonus: Dark Mode** | Light / Dark theme toggle | Implemented | Persisted across Workspace, Builder, and Results |
| **AI Copilot** | Form Generator, Live Editor, Voice, & Image Gen | Implemented | Groq LLM + Whisper (`whisper-large-v3-turbo`) + Cloudflare Workers AI (`flux-2-klein-4b`) |

---

## Visual Walkthrough

### 1. Creator Workspace (`/forms`)
Lists all forms with `DRAFT` / `PUBLISHED` status, question count, response/completion counts, last-updated timestamp, quick search, sorting, and one-click actions (Edit, Results, Duplicate, Delete, Copy link).

![Feelform Workspace Dashboard](docs/screenshots/01-dashboard.png)

### 2. 4-Pane Form Builder (`Content`)
Combines the **Feelform AI** copilot sidebar (left), drag-and-drop **Pages** & **Endings** list, inline question editor with **Live Preview** (Desktop & iPhone Mobile frame), and per-question settings + **Media Gallery** (upload or generate context-aware images with Cloudflare Workers AI) on the right.

![Feelform 4-Pane Content Builder](docs/screenshots/02-builder-content.png)

### 3. Visual Workflow & Conditional Logic Jumps (`Workflow`)
Interactive grab-and-pan dot-grid canvas showing URL hidden fields (`Pull data in`), question nodes, and conditional jump badges (`→ Q3`, `→ Q4`, `→ Ending`). Clicking any branch node opens the rule editor for `equals`, `not_equals`, `contains`, `gt`, `lt`, and `is_answered`.

![Feelform Visual Workflow Canvas](docs/screenshots/03-workflow-logic.png)

### 4. One-Question-at-a-Time Respondent Flow (`/f/[slug]`)
Unauthenticated public runner with smooth question transitions, keyboard shortcuts (`A`/`B`/`C` option keys, `Enter` to advance), `@q1` dynamic answer recall, client + server validation, and live conditional branching.

![Feelform Public Respondent Flow](docs/screenshots/04-respondent-flow.png)

### 5. Results: Response Summary & Charts (`Results`)
Per-question breakdowns with `#` / `%` toggle, purple vertical bar charts for choice questions, searchable quote cards for open-ended & file-upload responses, **Smart Insights (Groq AI)**, and **Form performance** metrics (`Views`, `Starts`, `Submissions`, `Completion rate`, `Time to complete`).

![Feelform Response Summary](docs/screenshots/05-results-summary.png)

### 6. Individual Submissions & CSV Export (`Responses`)
Paginated submissions table with slide-over detail drawer showing every answered/skipped question, Groq-extracted file summaries, `Generate test response`, and sanitized `Export CSV`.

![Feelform Responses Table](docs/screenshots/06-results-responses.png)

---

## Architecture

### Frontend (`frontend/`)
- **Framework:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4.
- **Registry Pattern:** `src/question-types/registry.ts` maps all 16 `QuestionType` definitions to their default settings, `BuilderSettings` controls, and `RespondentInputs` components so adding a new question type requires zero boilerplate in the runner or builder shell.
- **Shared Runner:** `src/features/respondent/FormRunner.tsx` + `formRunnerReducer.ts` powers both the public `/f/[slug]` form and the builder's inline/fullscreen Desktop & iPhone Mobile previews, including navigation history for backward traversal across logic jumps.
- **Libraries:** `@dnd-kit/core`, `@dnd-kit/sortable`, `motion/react`, `@tanstack/react-query`, `lucide-react`, `sonner`.

### Backend (`backend/`)
- **Framework:** FastAPI, Uvicorn, SQLAlchemy 2.0, Pydantic v2, `httpx`, Pytest.
- **Layered Design:**
  - `app/api/routes/` (`forms.py`, `questions.py`, `public.py`, `responses.py`, `ai.py`) — HTTP request/response contracts.
  - `app/services/` (`forms.py`, `validation.py`, `stats.py`, `ai.py`, `rag.py`) — business logic, server-side answer validation, analytics aggregation, CSV export, and AI integrations.
- **Soft Delete:** Removing a question sets `questions.deleted_at` so historical response data remains intact in Results and CSV exports.

---

## Database Schema (SQLite)

SQLite runs with `PRAGMA foreign_keys=ON` (`app/db/session.py`):

| Table | Columns | Relationships & Constraints |
|---|---|---|
| `forms` | `id` (PK, UUID), `title`, `slug` (UNIQUE, indexed), `status` (`draft` \| `published`), `theme` (JSON), `settings` (JSON: welcome, thankYou, logic, hiddenFields, webhooks, analytics), `created_at`, `updated_at`, `published_at` | One-to-many with `questions` and `responses` |
| `questions` | `id` (PK, UUID), `form_id` (FK -> `forms.id` `ON DELETE CASCADE`), `type`, `title`, `description`, `required`, `position`, `settings` (JSON), `deleted_at` | Indexed on `(form_id, position)` |
| `responses` | `id` (PK, UUID), `form_id` (FK -> `forms.id` `ON DELETE CASCADE`), `status`, `started_at`, `submitted_at` | Indexed on `(form_id, submitted_at)` |
| `answers` | `id` (PK, UUID), `response_id` (FK -> `responses.id` `ON DELETE CASCADE`), `question_id` (FK -> `questions.id` `ON DELETE RESTRICT`), `value` (JSON) | `UNIQUE (response_id, question_id)` |

---

## API Overview

- **Forms:** `GET /api/forms`, `POST /api/forms`, `GET /api/forms/{id}`, `PATCH /api/forms/{id}`, `DELETE /api/forms/{id}`, `POST /api/forms/{id}/duplicate`, `POST /api/forms/{id}/publish`, `POST /api/forms/{id}/unpublish`
- **Questions:** `POST /api/forms/{id}/questions`, `PATCH /api/forms/{id}/questions/{qid}`, `DELETE /api/forms/{id}/questions/{qid}`, `PUT /api/forms/{id}/questions/order`
- **Public Respondent:** `GET /api/public/forms/{slug}`, `POST /api/public/forms/{slug}/events`, `POST /api/public/forms/{slug}/responses`
- **Results & Export:** `GET /api/forms/{id}/stats`, `GET /api/forms/{id}/responses`, `GET /api/forms/{id}/responses/{rid}`, `GET /api/forms/{id}/responses/export.csv`, `POST /api/forms/{id}/test-response`
- **AI & Media:** `POST /api/ai/generate-form`, `POST /api/forms/{id}/ai-edit`, `POST /api/forms/{id}/ai-restore`, `POST /api/forms/{id}/ai-insights`, `POST /api/ai/generate-image`, `POST /api/ai/transcribe`, `POST /api/ai/extract-file`

---

## Local Setup

### 1. Backend (FastAPI + SQLite)

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

OpenAPI docs are available at `http://localhost:8000/docs`.

### 2. Frontend (Next.js)

```bash
cd frontend
cp .env.example .env.local   # sets NEXT_PUBLIC_API_URL=http://localhost:8000
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Running Tests & Builds

```bash
# Backend
cd backend
.venv\Scripts\python.exe -m pytest -v

# Frontend
cd frontend
npx tsc --noEmit
npm run build
```

---

## Deployment

- **Backend (Render):** Blueprint in `render.yaml` (`rootDir: backend`). Configure `FRONTEND_ORIGIN`, `PUBLIC_BASE_URL`, `GROQ_API_KEY`, `CLOUDFLARE_ACCOUNT_ID`, and `CLOUDFLARE_API_TOKEN` (optional `DATABASE_URL` for PostgreSQL or persistent disk for SQLite).
- **Frontend (Vercel):** Root directory `frontend`, with `NEXT_PUBLIC_API_URL` set to the Render backend URL.

---

## Assumptions & Notes

- Single default creator workspace (open creator mode without login friction; public respondent routes `/f/[slug]` require no authentication and return `404` for unpublished drafts).
- On ephemeral container hosts, SQLite resets on redeploy unless mounted to a persistent disk or configured with a PostgreSQL `DATABASE_URL`.
