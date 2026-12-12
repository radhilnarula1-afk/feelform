# Project Assumptions & Architectural Decisions

1. **Default Workspace Session:** The workspace operates in a single-creator context by default; multi-tenant authentication can be added later without changing the core form/response schema.
2. **Public Draft Protection:** Unpublished (`draft`) forms return `404 Not Found` on `/api/public/forms/{slug}` and `/api/public/forms/{slug}/responses` rather than `403`, avoiding leaking draft existence.
3. **Stable Question IDs & Soft Delete:** Questions use UUIDs and soft deletion (`deleted_at`) so historical responses and analytics remain intact if a question is removed after responses have been collected.
4. **Choice IDs:** Multiple choice and dropdown answers store option IDs (e.g. `c1`) rather than option labels so creators can edit option wording without breaking summary counts.
5. **Server-Authoritative Validation:** Client-side Zod validation provides immediate UX feedback in the one-at-a-time respondent flow, while FastAPI re-validates every submitted answer against the persisted question definitions.
6. **SQLite Persistence:** SQLite is used as required. On startup, the backend initializes tables if missing and runs an idempotent seed if the database is empty so demo data is always available.
7. **Roadmap Placeholders:** Logic jumps/conditional branching, webhooks, custom themes, and team collaboration are marked as "Coming Soon" placeholders.
