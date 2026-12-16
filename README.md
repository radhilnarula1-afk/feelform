# Feelform

A full-stack conversational form builder, workflow editor, one-question-at-a-time respondent runner, and analytics suite built with **Next.js (App Router, TypeScript)**, **Tailwind CSS v4**, **FastAPI**, **SQLAlchemy 2.0**, and **SQLite / PostgreSQL**.

- **Live Web App (Vercel):** https://feelform.vercel.app
- **Live API & OpenAPI Docs (Render):** https://feelform.onrender.com/docs

---

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture Overview](#architecture-overview)
- [Database Schema & Relationships](#database-schema--relationships)
- [API Endpoint Overview](#api-endpoint-overview)
- [Local Setup & Installation](#local-setup--installation)
- [Testing Instructions](#testing-instructions)

---

## Features

### Landing Page & Workspace (`/`, `/forms`, `/mcp`)
- **Marketing & Live Demo (`/`):** Mega-menu navigation, auto-cycling showcase, live embedded respondent demo, Ask Fy assistant widget, and `/mcp` overview page.
- **Workspace Dashboard (`/forms`):** Create blank or AI-generated forms, search and sort (`Date created`, `Last updated`, `Alphabetical`), switch List/Grid views, duplicate, rename, delete, and publish/unpublish forms with unique `/f/[slug]` links.

### 4-Pane Form Builder (`/forms/[id]/edit`)
- **16 Question Types:**
  - **Core:** Short text, Long text, Multiple choice (single or multi-select), Dropdown, Email, Number, Yes / No, Rating.
  - **Extended:** Opinion scale, Net Promoter Score (NPS), Statement, Date, Phone, Website, Legal / Consent, and **File Upload** (with Groq AI extraction).
- **Drag-and-Drop Reordering:** `@dnd-kit/core` + `@dnd-kit/sortable` persists question order via `PUT /api/forms/{id}/questions/order`.
- **AI Copilot & Voice Input:** Generate forms from prompts, edit forms live with 1-click Undo, dictate prompts via **Speak with Fy** (Groq Whisper `whisper-large-v3-turbo`), and generate slide images via **Cloudflare Workers AI** (`@cf/black-forest-labs/flux-2-klein-4b`).
- **Media Gallery & Themes:** Drag-and-drop image upload with client-side compression, plus 6 curated theme presets, custom colors, font families (`Sans`, `Serif`, `Mono`), and button corner radius (`Sharp`, `Rounded`, `Pill`).
- **Live Preview:** Inline preview plus fullscreen Desktop and Mobile frame preview.
- **Workflow & Conditional Branching (`Workflow`):** Interactive pan-and-zoom canvas with URL hidden fields, `@q1` answer recall, and conditional logic jumps (`equals`, `not_equals`, `contains`, `gt`, `lt`, `is_answered`).
- **Connect & Share:** Live **Webhooks** configuration and endpoint tester (`POST /api/forms/{id}/webhooks/test`), plus shareable links, QR codes, and website `<iframe>` / HTML email embed snippets.

### One-Question-at-a-Time Respondent Flow (`/f/[slug]`)
- **Public Access:** Respondents open any published `/f/[slug]` link without logging in (unpublished drafts return `404`).
- **Conversational UX:** Full-screen `motion/react` transitions, progress bar, keyboard navigation (`Enter`, `Shift+Enter`, `↑`/`↓`, `A`/`B`/`C`, `Y`/`N`), client + server validation, and customizable Welcome / Thank-You screens.

### Results & Analytics (`/forms/[id]/results`)
- **4-Tab Results Suite:** `Smart Insights` (Groq AI response analysis), `Form performance` (`Views`, `Starts`, `Submissions`, `Completion rate`, `Time to complete`), `Response summary` (searchable quote cards and `#` / `%` bar charts), and paginated `Responses` table with slide-over detail drawer.
- **CSV Export:** Sanitized CSV export (`GET /api/forms/{id}/responses/export.csv`) neutralizing spreadsheet formula prefixes (`=`, `+`, `-`, `@`).

---

## Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4 |
| **UI & Interaction** | `@dnd-kit/core`, `@dnd-kit/sortable`, `motion/react`, `lucide-react`, `sonner`, `zod` |
| **State Management** | TanStack Query v5 (`@tanstack/react-query`), Zustand v5 |
| **Backend** | Python 3.12+, FastAPI, Uvicorn, `httpx` |
| **Validation** | Pydantic v2, `pydantic-settings` |
| **Database & ORM** | SQLAlchemy 2.0, SQLite (`PRAGMA foreign_keys=ON`), PostgreSQL / Supabase (`psycopg`) |
| **AI & Media** | Groq API (LLM, Vision `llama-4-scout-17b-16e-instruct`, Whisper `whisper-large-v3-turbo`), Cloudflare Workers AI (`@cf/black-forest-labs/flux-2-klein-4b`) |
| **Testing** | `pytest`, FastAPI `TestClient`, `tsc --noEmit`, `next build` |

---

## Architecture Overview

```mermaid
flowchart LR
    U["Creator & Respondent Browsers"] --> FE["Next.js 16 Frontend (Vercel)"]
    FE -->|"REST / JSON"| API["FastAPI Routes (/api/*)"]
    API --> SVC["Services (forms, validation, stats, ai, rag)"]
    SVC --> DB[("SQLite / PostgreSQL (SQLAlchemy 2.0)")]
    SVC --> GROQ["Groq API (LLM, Whisper, Vision)"]
    SVC --> CF["Cloudflare Workers AI (flux-2-klein-4b)"]
    SVC -->|"POST submission payload"| WH["Per-Form Webhooks"]
```

### Repository Folder Structure

```text
.
├── README.md
├── render.yaml                     # Render Blueprint for FastAPI backend
├── supabase/
│   └── schema.sql                  # PostgreSQL / Supabase DDL
├── backend/
│   ├── .env.example
│   ├── Procfile
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py                 # FastAPI app, CORS, lifespan & startup seed
│   │   ├── models.py               # SQLAlchemy models (Form, Question, Response, Answer)
│   │   ├── schemas.py              # Pydantic request/response & settings validation
│   │   ├── seed.py                 # Idempotent demo forms & responses seeder
│   │   ├── errors.py               # Structured JSON error handlers
│   │   ├── core/                   # Environment config
│   │   ├── db/                     # Engine, PRAGMA foreign_keys=ON, session
│   │   ├── api/routes/             # forms, questions, public, responses, ai
│   │   └── services/               # Business logic, validation, stats, AI, RAG
│   └── tests/                      # pytest automated test suite
└── frontend/
    ├── .env.example
    ├── package.json
    └── src/
        ├── app/                    # Next.js App Router (/, /forms, /forms/[id]/edit, /forms/[id]/results, /f/[slug], /mcp)
        ├── features/               # landing, dashboard, builder, respondent, results, mcp
        ├── question-types/         # Registry, BuilderSettings, RespondentInputs (16 types)
        └── shared/                 # API client, logic evaluator, validation, themes, UI primitives
```

---

## Database Schema & Relationships

`PRAGMA foreign_keys=ON` is enforced on every SQLite connection (`backend/app/db/session.py`), and `supabase/schema.sql` provides the corresponding PostgreSQL schema.

| Table | Key Columns | Relationships & Constraints |
|---|---|---|
| `forms` | `id` (PK, UUID), `title`, `slug` (`UNIQUE`, indexed), `status` (`draft` \| `published`), `theme` (JSON), `settings` (JSON), `created_at`, `updated_at`, `published_at` | Parent of `questions` and `responses` |
| `questions` | `id` (PK, UUID), `form_id` (FK -> `forms.id` `ON DELETE CASCADE`), `type`, `title`, `description`, `required`, `position`, `settings` (JSON), `deleted_at` | Indexed on `(form_id, position)`; soft-deleted via `deleted_at` to preserve historical responses |
| `responses` | `id` (PK, UUID), `form_id` (FK -> `forms.id` `ON DELETE CASCADE`), `status`, `started_at`, `submitted_at` | Indexed on `(form_id, submitted_at)` |
| `answers` | `id` (PK, UUID), `response_id` (FK -> `responses.id` `ON DELETE CASCADE`), `question_id` (FK -> `questions.id` `ON DELETE RESTRICT`), `value` (JSON) | `UNIQUE (response_id, question_id)` |

---

## API Endpoint Overview

Interactive OpenAPI/Swagger docs are available at `http://localhost:8000/docs` (or https://feelform.onrender.com/docs).

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/forms` | List all forms with question & response counts |
| `POST` | `/api/forms` | Create a new form |
| `GET` | `/api/forms/{id}` | Fetch form details & live ordered questions |
| `PATCH` | `/api/forms/{id}` | Update title, theme, or settings (logic, welcome, thankYou, webhooks) |
| `DELETE` | `/api/forms/{id}` | Delete form and cascade answers/responses/questions |
| `POST` | `/api/forms/{id}/duplicate` | Duplicate form and questions |
| `POST` | `/api/forms/{id}/publish` | Publish form & generate unique public slug |
| `POST` | `/api/forms/{id}/unpublish` | Unpublish form back to draft |
| `POST` | `/api/forms/{id}/questions` | Add a question |
| `PATCH` | `/api/forms/{id}/questions/{qid}` | Update question fields/settings |
| `DELETE` | `/api/forms/{id}/questions/{qid}` | Soft-delete question (`deleted_at`) |
| `PUT` | `/api/forms/{id}/questions/order` | Persist drag-and-drop question ordering |
| `GET` | `/api/public/forms/{slug}` | Fetch published form for respondent runner (`404` if draft) |
| `POST` | `/api/public/forms/{slug}/events` | Track `view` or `start` analytics events |
| `POST` | `/api/public/forms/{slug}/responses` | Validate and store respondent submission + trigger webhooks |
| `GET` | `/api/forms/{id}/stats` | Form performance & per-question summary stats |
| `GET` | `/api/forms/{id}/responses` | Paginated submissions list |
| `GET` | `/api/forms/{id}/responses/{rid}` | Individual submission detail |
| `GET` | `/api/forms/{id}/responses/export.csv` | Download sanitized CSV of all submissions |
| `POST` | `/api/forms/{id}/test-response` | Generate a realistic test submission |
| `POST` | `/api/forms/{id}/webhooks/test` | Send a test webhook payload |
| `POST` | `/api/ai/generate-form` | Generate a complete form from a natural-language prompt (Groq) |
| `POST` | `/api/forms/{id}/ai-edit` | Live AI copilot edit (with optional Cloudflare AI image attachment) |
| `POST` | `/api/forms/{id}/ai-restore` | 1-click Undo snapshot restore for AI edits |
| `POST` | `/api/forms/{id}/ai-insights` | Generate Groq AI summary & recommendations from responses |
| `POST` | `/api/ai/generate-image` | Generate image via Cloudflare Workers AI (`flux-2-klein-4b`) |
| `POST` | `/api/ai/transcribe` | Speech-to-text via Groq Whisper (`whisper-large-v3-turbo`) |
| `POST` | `/api/ai/extract-file` | Extract & summarize uploaded files/images via Groq |

---

## Local Setup & Installation

### Prerequisites
- **Node.js** `>= 20.x` and **npm** `>= 10.x`
- **Python** `>= 3.12`
- **Git**

### 1. Clone & Configure Environment Variables

**macOS / Linux:**
```bash
git clone https://github.com/radhilnarula1-afk/feelform.git
cd feelform
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

**Windows (PowerShell):**
```powershell
git clone https://github.com/radhilnarula1-afk/feelform.git
cd feelform
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
```

| File | Variable | Default / Example | Purpose |
|---|---|---|---|
| `backend/.env` | `DATABASE_URL` | `sqlite:///./feelform.db` | SQLite (or Postgres) connection string |
| `backend/.env` | `FRONTEND_ORIGIN` | `http://localhost:3000` | Allowed CORS origin |
| `backend/.env` | `GROQ_API_KEY` | *(optional)* | Enables AI generator, copilot, insights, Whisper & file extraction |
| `backend/.env` | `CLOUDFLARE_ACCOUNT_ID` | *(optional)* | Cloudflare account for Workers AI image generation |
| `backend/.env` | `CLOUDFLARE_API_TOKEN` | *(optional)* | Cloudflare API token for `flux-2-klein-4b` |
| `frontend/.env.local` | `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | FastAPI backend base URL |

### 2. Backend Setup & Startup

**macOS / Linux:**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Windows (PowerShell):**
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup & Startup

In a second terminal:
```bash
cd frontend
npm install
npm run dev -- -p 3000
```

Open `http://localhost:3000` in your browser.

---

## Testing Instructions

### Backend Automated Tests (`pytest`)
```bash
cd backend
# macOS / Linux:
.venv/bin/pytest -v
# Windows:
.\.venv\Scripts\python.exe -m pytest -v
```

### Frontend Typecheck & Production Build
```bash
cd frontend
npx tsc --noEmit
npm run build
```
