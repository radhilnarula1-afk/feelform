# Interview Preparation — Feelform

Concise explanations grounded directly in this codebase.

---

## 1. Architecture Overview
- **Frontend (`frontend/`):** Next.js 16 (App Router, TypeScript, Tailwind CSS v4). Interactive surfaces (`FormsDashboard`, `BuilderShell`, `FormRunner`, `ResultsView`) are Client Components; `page.tsx` files stay thin and wrap `useParams()` in `<Suspense>` for Next.js 16 prerendering.
- **Backend (`backend/`):** FastAPI layered into `app/api/routes/` (HTTP), `app/services/` (business rules, server-side validation, stats, CSV export, Groq AI/RAG), `app/models.py` (SQLAlchemy 2.0), and `app/schemas.py` (Pydantic v2).
- **Database:** SQLite by default (`PRAGMA foreign_keys=ON` enabled on every connection in `app/db/session.py`), with `psycopg[binary]` and `supabase/schema.sql` ready for PostgreSQL/Supabase via `DATABASE_URL`.

## 2. Single Source of Truth: Question Registry
- `frontend/src/shared/types/question.ts` defines `Question` as a discriminated union across 8 types (`short_text`, `long_text`, `multiple_choice`, `dropdown`, `email`, `number`, `yes_no`, `rating`).
- `frontend/src/question-types/registry.ts` maps each `QuestionType` to its `BuilderSettings` component and `Respondent` input component, eliminating `switch(type)` duplication across `BuilderShell` and `FormRunner`.

## 3. Drag-and-Drop Reordering (`@dnd-kit`)
- `BuilderShell.tsx` uses `DndContext` + `SortableContext` (`verticalListSortingStrategy`) with `PointerSensor` (`distance: 6` so clicks/inputs still work) and `KeyboardSensor`.
- On `onDragEnd`, `arrayMove` updates Zustand state optimistically and sends `PUT /api/forms/{id}/questions/order` with the full `ordered_ids` array. The backend verifies `set(ordered_ids)` equals the live question IDs and updates `position` in a single transaction. On failure, the client rolls back and toasts.

## 4. One-Question-at-a-Time Respondent Flow
- `FormRunner.tsx` + `formRunnerReducer.ts` implement a reducer state machine (`welcome` → `question` → `submitting` → `done`).
- `AnimatePresence mode="wait"` keyed by `currentQuestion.id` animates vertical transitions (`useReducedMotion` respected).
- Auto-advance inputs (`Rating`, `Yes/No`, single-select `Multiple Choice`) pass `overrideValue` into `handleAdvanceOrSubmit` so the final answer is never lost to a stale closure.
- `BuilderShell` Live Preview renders the exact same `<FormRunner mode="preview" />` component.

## 5. Validation & Data Integrity
- **Dual Validation:** Client-side Zod (`src/shared/lib/validation.ts`) gives immediate feedback; FastAPI (`app/services/validation.py`) re-validates every submission against persisted question definitions (explicitly rejecting `bool` for `number`/`rating` since `isinstance(True, int)` is `True` in Python).
- **Soft Delete:** `DELETE /api/forms/{id}/questions/{qid}` sets `deleted_at` and reindexes live positions rather than hard-deleting, preserving historical answers (`answers.question_id` uses `ON DELETE RESTRICT`).
- **Choice IDs:** Choice answers store stable option IDs (`c1`, `c2`) so renaming an option label never corrupts historical stats.
- **Draft Protection:** Public endpoints (`/api/public/forms/{slug}`) return `404` for drafts so draft existence is not leaked.
