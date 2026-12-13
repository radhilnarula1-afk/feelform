# Feelform — Conversational Form Builder

An original, full-stack conversational form platform built with **Next.js (App Router, TypeScript, Tailwind CSS)** and **FastAPI (Python, SQLAlchemy 2.0, SQLite / PostgreSQL)**.

> Not affiliated with Typeform.

---

## Features

- **Live Demo:** Frontend at [feelform.vercel.app](https://feelform.vercel.app) · Backend API at [feelform.onrender.com](https://feelform.onrender.com)
- **Creator Workspace (`/forms`):** List forms with draft/published status, question count, and response count; create, rename, duplicate, delete, publish/unpublish, and copy/open public links.
- **Typeform-Style 4-Pane Form Builder (`/forms/[id]/edit`):**
  - **16 question types:** Short text, Long text, Multiple choice, Dropdown, Email, Number, Yes / No, Rating, Opinion scale, Net Promoter Score (NPS), Statement, Date, Phone, Website, Legal / Consent, and **File Upload** (with automatic **Groq AI** text & vision extraction).
  - **Live Feelform AI Copilot + Speak with Fy:** Generate entire forms from a prompt, edit existing forms live with 1-click Undo, dictate prompts via Groq Whisper (`whisper-large-v3-turbo`), and auto-generate & attach images via **Cloudflare Workers AI** (`@cf/black-forest-labs/flux-2-klein-4b`).
  - Drag-and-drop reordering (`@dnd-kit`), **Workflow** visual canvas (conditional logic jumps, `@recall` answer piping, URL hidden fields), **Connect** (integrations + live per-form Webhooks), **Share** (link preview, QR code, website/email embeds), **Custom Themes** (6 presets, default Pearl White), **Dark Mode**, and **Desktop + iPhone Mobile Preview**.
- **One-Question-at-a-Time Respondent Flow (`/f/[slug]`):**
  - Full-screen conversational presentation with smooth Motion transitions (`AnimatePresence`), progress bar, keyboard navigation (`Enter`, `Shift+Enter`, `↑`/`↓`), client + server validation, conditional branching, and thank-you screen.
- **Results & Analytics (`/forms/[id]/results`):**
  - **Smart Insights (Groq AI)**, **Form performance** (`Views`, `Starts`, `Submissions`, `Completion rate`, `Time to complete`), **Response summary** (charts + search), paginated **Responses** table, individual response detail drawer, and **Export CSV**.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, `@dnd-kit/core` + `@dnd-kit/sortable`, `motion` (`motion/react`), Zod, Zustand, TanStack Query, Lucide icons, Sonner toasts.
- **Backend:** FastAPI, Uvicorn, SQLAlchemy 2.0, Pydantic v2, SQLite (`PRAGMA foreign_keys=ON`), Pytest + FastAPI `TestClient`.

---

## Architecture

- **Frontend:**
  - `src/question-types/registry.ts` acts as the single source of truth mapping each `QuestionType` to its builder settings UI and respondent input component.
  - `src/features/respondent/FormRunner.tsx` + `formRunnerReducer.ts` powers both the public `/f/[slug]` runner and the builder's Live Preview.
- **Backend:**
  - Layered FastAPI structure: `app/api/routes/` (HTTP) → `app/services/` (business rules, server-side validation, stats, CSV export) → `app/models.py` (SQLAlchemy) & `app/schemas.py` (Pydantic).
  - Soft-delete (`deleted_at`) on `questions` preserves historical response data when a question is removed.

---

## Database Schema

- `forms` (`id`, `title`, `slug` UNIQUE, `status`, `theme` JSON, `settings` JSON, `created_at`, `updated_at`, `published_at`)
- `questions` (`id`, `form_id` FK, `type`, `title`, `description`, `required`, `position`, `settings` JSON, `deleted_at`)
- `responses` (`id`, `form_id` FK, `status`, `started_at`, `submitted_at`)
- `answers` (`id`, `response_id` FK, `question_id` FK `ON DELETE RESTRICT`, `value` JSON, UNIQUE `(response_id, question_id)`)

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

The backend automatically initializes `feelform.db` and seeds 3 demo forms (`Product Feedback`, `Event Registration`, and `Onboarding Check-in (Draft)`) with sample responses on first startup. OpenAPI docs are available at `http://localhost:8000/docs`.

### 2. Frontend (Next.js)

```bash
cd frontend
cp .env.example .env.local   # sets NEXT_PUBLIC_API_URL=http://localhost:8000
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Running Tests

### Backend (`pytest`)
```bash
cd backend
.venv\Scripts\python.exe -m pytest -v
```

### Frontend (Typecheck & Build)
```bash
cd frontend
npx tsc --noEmit
npm run build
```

---

## Deployment

### Backend (Render)
1. Create a **New Blueprint** or **Web Service** on Render pointing to `https://github.com/radhilnarula1-afk/feelform` (uses [render.yaml](render.yaml) with `rootDir: backend`).
2. Set environment variables:
   - `DATABASE_URL`: your Supabase Postgres URI (`postgresql+psycopg://...`) or mount a persistent disk for SQLite.
   - `FRONTEND_ORIGIN`: your deployed Vercel URL (e.g. `https://feelform.vercel.app`).
   - `PUBLIC_BASE_URL`: your deployed Vercel URL.
   - `GROQ_API_KEY`: optional, for AI insights & RAG assistant.

### Frontend (Vercel)
1. Import `https://github.com/radhilnarula1-afk/feelform` in Vercel with **Root Directory** set to `frontend`.
2. Add environment variable `NEXT_PUBLIC_API_URL` pointing to your deployed Render backend URL (no trailing slash).
3. Deploy.

---

## Assumptions & Limitations

- Single default workspace session (multi-tenant authentication can be layered on top of the workspace routes).
- Public routes (`/f/[slug]`, `/api/public/forms/{slug}`) return `404` for unpublished draft forms.
- On ephemeral container hosts, SQLite resets on redeploy unless mounted to a persistent disk or switched to PostgreSQL via `DATABASE_URL`.
