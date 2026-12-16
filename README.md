# Feelform — Typeform Builder Clone

A full-stack, production-quality educational clone of the Typeform landing page, workspace dashboard, 4-pane form builder, one-question-at-a-time respondent runner, and analytics suite built with **Next.js (App Router, TypeScript)**, **Tailwind CSS v4**, **FastAPI**, **SQLAlchemy 2.0**, and **SQLite**.

- **Live Hosted Web App (Vercel):** https://feelform.vercel.app
- **Live Hosted API & OpenAPI Docs (Render):** https://feelform.onrender.com/docs
- **GitHub Repository:** https://github.com/radhilnarula1-afk/feelform

> **Important — Educational Disclaimer:** This project is an educational technical assignment clone built to replicate Typeform's UI, UX, and core conversational form-building workflows. It is not affiliated with or endorsed by Typeform.

---

## Table of Contents

- [Project Overview & Assignment Objective](#project-overview--assignment-objective)
- [Implemented Features](#implemented-features)
- [Implemented Bonus Features](#implemented-bonus-features)
- [Technology Stack](#technology-stack)
- [Application Screenshots](#application-screenshots)
- [Architecture Overview](#architecture-overview)
- [Database Schema & Relationships](#database-schema--relationships)
- [API Endpoint Overview](#api-endpoint-overview)
- [Local Setup & Installation (macOS / Linux / Windows)](#local-setup--installation-macos--linux--windows)
- [Testing Instructions](#testing-instructions)
- [Additions Beyond the Original Typeform](#additions-beyond-the-original-typeform)
- [Known Limitations](#known-limitations)

---

## Project Overview & Assignment Objective

The objective of this project is to faithfully recreate the Typeform experience—its 4-pane form builder, drag-and-drop question ordering, live preview, visual workflow branching, connect & share surfaces, one-question-at-a-time conversational respondent flow, and response analytics—backed by a persistent FastAPI + SQLite REST API.

---

## Implemented Features

### Landing Page & Navigation
- **Typeform-Style Marketing Landing (`/`):** Mega-menu navigation, interactive 3-tab showcase (auto-cycling every 3 seconds with progress bar), live embedded respondent demo, and dedicated `/mcp` page.
- **Open Creator Workspace (`/forms`):** Workspace header with `Integrations`, `Brand kit`, `View plans`, Dark Mode toggle, and `RN` account profile dropdown (`Account settings`, `Resources`, `Homepage`, `Log out`).

### Workspace & Form Management (CRUD)
- **Forms List (`/forms`):** Displays `DRAFT` / `PUBLISHED` status, question count, response & completion counts, and last-updated timestamp, with search, sorting (`Date created`, `Last updated`, `Alphabetical`), List/Grid toggle, and response quota bar.
- **Full CRUD:** Create (blank or AI-generated), rename, duplicate, delete (with safe cascade across answers, responses, and questions), and publish/unpublish generating a unique `/f/[slug]` link.

### 4-Pane Form Builder (`/forms/[id]/edit`)
- **All 8 Core + 8 Extended Question Types (16 Live Types):**
  - **Core:** Short text, Long text, Multiple choice, Dropdown, Email, Number, Yes / No, Rating.
  - **Extended:** Opinion scale, Net Promoter Score (NPS), Statement, Date, Phone, Website, Legal / Consent, and **File Upload** (with Groq AI extraction).
- **Drag-and-Drop Reordering:** `@dnd-kit/core` + `@dnd-kit/sortable` persists question order via `PUT /api/forms/{id}/questions/order`.
- **Add Form Elements Modal:** Typeform-style 3-tab modal (`Add form elements`, `Import questions`, `Create with AI`) with category search and color-coded element groups.
- **Per-Question Settings & Media Gallery:** Required toggle, help description, choice editor, min/max/regex rules, and **Media Gallery** (drag-and-drop laptop upload + **Cloudflare Workers AI** image generation).
- **Live Preview:** Inline preview plus fullscreen Desktop & **iPhone Mobile** bezel preview.
- **Connect & Share Views:** Full-page **Connect** catalog (`Integrations` + live `Webhooks` tester) and **Share** page (`Copy link`, `Link preview`, QR code generator, Website `<iframe>` & Email HTML embeds).

### One-Question-at-a-Time Respondent Flow (`/f/[slug]`)
- **Zero Auth Required:** Public respondents can open any published `/f/[slug]` link directly (unpublished drafts return `404`).
- **Conversational UX:** Full-screen animated transitions (`motion/react`), progress bar, keyboard navigation (`Enter`, `Shift+Enter`, `↑`/`↓`, `A`/`B`/`C` choice keys), `@q1` dynamic answer recall, client + server validation, and customizable Thank-You screen.

### Results & Analytics (`/forms/[id]/results`)
- **4-Tab Results Suite:** `Smart Insights` (live **Groq AI** response analysis), `Form performance` (`Views`, `Starts`, `Submissions`, `Completion rate`, `Time to complete`), `Response summary` (searchable quote cards + `#` / `%` purple bar charts), and paginated `Responses` table with slide-over detail drawer.

### Mocked Non-Core Sections
- **Workspace Tabs:** `Contacts`, `Automations`, `Insights`, `Pages`, and `Research Flow` display clean Coming Soon / preview placeholders.
- **Advanced Add-Ons:** `Scoring`, `Tagging`, `Outcome quiz`, `Drop-off funnel`, and third-party OAuth integrations (`Google Sheets`, `HubSpot`, `Salesforce`, `Slack`, etc.) display Coming Soon badges alongside live `Webhooks`.

---

## Implemented Bonus Features

- **Logic Jumps & Conditional Branching (`Workflow`):** Interactive grab-and-pan dot-grid canvas with `Pull data in` (URL hidden fields), node branch badges, and rule builder (`equals`, `not_equals`, `contains`, `gt`, `lt`, `is_answered`) targeting any question or Ending, with back-navigation history in the runner.
- **Custom Themes & Branding:** 6 curated presets (default **Pearl White**), custom background/text/button colors, font families (`Sans`, `Serif`, `Mono`), and button corner radius (`Sharp`, `Rounded`, `Pill`).
- **CSV Export:** Sanitized CSV export (`GET /api/forms/{id}/responses/export.csv`) neutralizing spreadsheet formula prefixes (`=`, `+`, `-`, `@`).
- **Partial / Completion Rate & Duration Tracking:** Tracks `views`, `starts`, `completed`, `completion_rate`, and `avg_completion_seconds` via `POST /api/public/forms/{slug}/events`.
- **File Upload Question Type + Groq AI Extraction:** Accepts `.pdf`, `.txt`, `.csv`, `.png`, `.jpg`, `.jpeg` up to 4 MB and runs `POST /api/ai/extract-file` (Groq LLM for documents, Groq Vision `llama-4-scout-17b-16e-instruct` for images) to attach extracted summaries to submissions.
- **Dark Mode:** Full light/dark mode toggle persisted across Workspace, Builder, and Results.
- **AI Copilot, Voice Input & Image Generation:** Generate forms from prompts, edit forms live with 1-click Undo, dictate prompts via **Speak with Fy** (Groq Whisper `whisper-large-v3-turbo`), and auto-generate images via **Cloudflare Workers AI** (`@cf/black-forest-labs/flux-2-klein-4b`).

---

## Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4 |
| **UI & Interaction** | `@dnd-kit/core`, `@dnd-kit/sortable`, `motion/react`, `lucide-react`, `sonner` |
| **Server State** | TanStack Query v5 (`@tanstack/react-query`) |
| **Backend** | Python 3.12+, FastAPI, Uvicorn, `httpx` |
| **Validation** | Pydantic v2, `pydantic-settings` |
| **Database & ORM** | SQLite (`backend/feelform.db`, `PRAGMA foreign_keys=ON`), SQLAlchemy 2.0 |
| **AI & Media** | Groq API (`llama`, `llama-4-scout-17b-16e-instruct`, `whisper-large-v3-turbo`), Cloudflare Workers AI (`@cf/black-forest-labs/flux-2-klein-4b`) |
| **Testing** | `pytest`, FastAPI `TestClient`, `tsc --noEmit`, `next build` |

---

## Application Screenshots

### Landing Home Page (`/`)
![Landing Home Page](docs/screenshots/00-landing-home.png)

### Workspace Dashboard (`/forms`)
![Workspace Dashboard](docs/screenshots/01-dashboard.png)

### 4-Pane Form Builder (`Content` & Live Preview)
![4-Pane Content Builder](docs/screenshots/02-builder-content.png)

### iPhone Mobile Preview Frame (`Preview -> Mobile`)
![iPhone Mobile Preview](docs/screenshots/09-iphone-mobile-preview.png)

### Visual Workflow & Conditional Logic Jumps (`Workflow`)
![Workflow Canvas](docs/screenshots/03-workflow-logic.png)

### Connect: Integrations & Webhooks (`Connect`)
![Connect Integrations](docs/screenshots/07-connect-integrations.png)

### Share: Link Preview, QR Code & Embeds (`Share`)
![Share Page](docs/screenshots/08-share-embed.png)

### One-Question-at-a-Time Respondent Flow (`/f/[slug]`)
![Public Respondent Flow](docs/screenshots/04-respondent-flow.png)

### Results: Response Summary & Bar Charts (`Results`)
![Response Summary](docs/screenshots/05-results-summary.png)

### Results: Individual Submissions & CSV Export (`Responses`)
![Responses Table](docs/screenshots/06-results-responses.png)

---

## Architecture Overview

Feelform separates a **Next.js App Router** client from a **layered FastAPI REST API** backed by **SQLite** (or PostgreSQL via `DATABASE_URL`):

```mermaid
flowchart LR
    U["Creator & Respondent Browsers"] --> FE["Next.js 16 Frontend (Vercel)"]
    FE -->|"REST / JSON"| API["FastAPI Routes (/api/*)"]
    API --> SVC["Services (forms, validation, stats, ai, rag)"]
    SVC --> DB[("SQLite / SQLAlchemy 2.0")]
    SVC --> GROQ["Groq API (LLM, Whisper, Vision)"]
    SVC --> CF["Cloudflare Workers AI (flux-2-klein-4b)"]
    SVC -->|"POST submission payload"| WH["Per-Form Webhooks"]
```

- **Frontend (`frontend/src/`):**
  - **Registry-Driven Question System (`question-types/registry.ts`):** Maps all 16 `QuestionType` keys to their default settings, `BuilderSettings` panel controls, and `RespondentInputs` components, keeping the builder shell and runner decoupled from individual question implementations.
  - **Shared Conversational Runner (`features/respondent/FormRunner.tsx` + `formRunnerReducer.ts`):** Powers both the public `/f/[slug]` form and the builder's Desktop / iPhone Mobile previews, maintaining a navigation history stack for backward traversal across conditional logic jumps and `@q1` answer recall.
  - **Builder State & Autosave (`features/builder/useBuilderStore.ts`):** Manages optimistic UI updates, debounced `PATCH` persistence, and undo snapshots for live AI edits.
- **Backend (`backend/app/`):**
  - **Routes -> Services -> Models:** HTTP contracts in `api/routes/` delegate to pure business logic in `services/` (server-side validation, stats/NPS computation, CSV sanitization, AI orchestration) over SQLAlchemy 2.0 models in `models.py`.
  - **Soft-Deleted Questions:** Deleting a question sets `questions.deleted_at` instead of hard-deleting rows so historical `answers` remain intact in Results and CSV exports.

### Repository Folder Structure

```text
.
├── README.md
├── render.yaml                     # Render Blueprint for FastAPI backend
├── docs/
│   ├── API_DESIGN.md
│   ├── DATABASE_DESIGN.md
│   ├── DESIGN_SYSTEM.md
│   ├── ASSUMPTIONS.md
│   └── screenshots/                # Production screenshots used in README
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
│   │   ├── db/                     # SQLite engine, PRAGMA foreign_keys=ON, session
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

`PRAGMA foreign_keys=ON` is enforced on every SQLite connection (`backend/app/db/session.py`).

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
| `POST` | `/api/ai/generate-form` | Generate a complete form from a natural-language prompt (Groq) |
| `POST` | `/api/forms/{id}/ai-edit` | Live AI copilot edit (with optional Cloudflare AI image attachment) |
| `POST` | `/api/forms/{id}/ai-restore` | 1-click Undo snapshot restore for AI edits |
| `POST` | `/api/forms/{id}/ai-insights` | Generate Groq AI summary & recommendations from responses |
| `POST` | `/api/ai/generate-image` | Generate image via Cloudflare Workers AI (`flux-2-klein-4b`) |
| `POST` | `/api/ai/transcribe` | Speech-to-text via Groq Whisper (`whisper-large-v3-turbo`) |
| `POST` | `/api/ai/extract-file` | Extract & summarize uploaded files/images via Groq |

---

## Local Setup & Installation (macOS / Linux / Windows)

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

---

## Additions Beyond the Original Typeform

In addition to replicating Typeform's core and bonus workflows, Feelform introduces several enhancements built to improve creator speed and respondent visualization:

- **Context-Aware AI Image Generator (Cloudflare Workers AI):** Directly inside the builder's Media Gallery (`@cf/black-forest-labs/flux-2-klein-4b`), creators can auto-suggest a prompt from the form title/question or ask **Feelform AI** (e.g., *"add a photo in the second slide"*) to generate and attach context-matched visuals on the spot—alongside drag-and-drop local uploads and a reusable **My gallery** tab.
- **Realistic iPhone Mobile Preview Frame:** Rather than shrinking the preview into a narrow white box, fullscreen Preview includes a Desktop / Mobile switcher that renders the form inside an iPhone bezel with Dynamic Island and side hardware buttons for accurate mobile layout visualization before publishing.
- **Speak with Fy (Cross-Browser Voice Input):** Creators can speak naturally into the AI Form Generator, Copilot sidebar, Workflow AI bar, or Workspace prompt using `MediaRecorder` + Groq Whisper (`whisper-large-v3-turbo` via `POST /api/ai/transcribe`), avoiding browser-specific `SpeechRecognition` network failures.
- **AI-Extracted File Uploads:** Respondents can upload documents or images (`.pdf`, `.txt`, `.csv`, `.png`, `.jpg`) that are automatically parsed and summarized by Groq (`llama-4-scout-17b-16e-instruct` for images, Groq LLM for documents) so summaries appear directly in Results, CSV exports, and AI Insights.
- **Unpaywalled AI Insights & Dark Mode:** **Smart Insights (Groq AI)** and **Dark Mode** across the Workspace, Builder, and Results are available out of the box without paywall gates.

---

## Known Limitations

- **Open Creator Workspace:** Uses a single default workspace session without multi-tenant authentication; public respondent routes (`/f/[slug]`) require no login and return `404` for unpublished drafts.
- **Simulated Third-Party OAuth Apps:** `Webhooks` are live and testable, while third-party OAuth connectors (`Google Sheets`, `HubSpot`, `Salesforce`, `Slack`, etc.) and `Scoring` / `Tagging` / `Outcome quiz` display Coming Soon placeholders.
- **Ephemeral Container Storage:** On Render's free tier without a persistent disk or external `DATABASE_URL`, the SQLite file resets when the container restarts and re-seeds on boot.
