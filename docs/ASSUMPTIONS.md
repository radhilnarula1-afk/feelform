# Project Assumptions & Architectural Decisions

1. **Default Creator Session:** Creator authentication is simplified to a single default logged-in creator, as permitted by the assignment brief. All `/api/forms/*` endpoints operate in this single-workspace context.
2. **Public Draft Protection:** Unpublished (`draft`) forms return `404 Not Found` on `/api/public/forms/{slug}` and `/api/public/forms/{slug}/responses` rather than `403`, avoiding leaking draft existence.
3. **Stable Question IDs & Soft Delete:** Questions use UUIDs and soft deletion (`deleted_at`) so historical responses and analytics remain intact if a question is removed after responses have been collected.
4. **Choice IDs:** Multiple choice and dropdown answers store option IDs (e.g. `c1`) rather than option labels so creators can edit option wording without breaking summary counts.
5. **Server-Authoritative Validation:** Client-side Zod validation provides immediate UX feedback in the one-at-a-time respondent flow, while FastAPI re-validates every submitted answer against the persisted question definitions.
6. **SQLite Persistence:** SQLite is used as required. On startup, the backend initializes tables if missing and runs an idempotent seed if the database is empty so demo data is always available.
7. **Permitted Placeholders:** Logic jumps/branching, integrations/webhooks, team collaboration, and payment/file-upload question types are clearly marked as "Coming Soon" placeholders unless core features are 100% complete.
