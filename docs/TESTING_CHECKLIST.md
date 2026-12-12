# Testing Checklist

## Automated Backend Tests (`backend/tests/test_api.py`)
- [x] `GET /api/health` returns `200 {"status": "ok"}`
- [x] Form create, empty-publish guard (`422 NOT_PUBLISHABLE`), question creation (`email`, `number`, `rating`, `multiple_choice`), question reorder (`PUT /order`), publish (`slug` generation), public `GET`, server-side validation (including `bool`-as-`int` rejection), valid submission, stats aggregation, CSV export, and unpublish (`404` on public route).
- [x] `POST /api/ai/generate-form` missing-key guard (`503 AI_NOT_CONFIGURED`).

## Frontend Checks
- [x] `npm run lint` (ESLint) passes with 0 errors and 0 warnings.
- [x] `npx tsc --noEmit` passes with 0 errors.
- [x] `npm run build` succeeds.

## Live Browser E2E Verification (`http://localhost:3010`)
- [x] Landing page (`/`) renders hero, 3D video showcases, Precision Architecture pipeline, testimonial carousel, marquee, and Ask Fy widget with 0 console errors.
- [x] Dashboard (`/forms`) loads seeded forms (`Product Feedback`, `Event Registration`, `Onboarding Check-in (Draft)`).
- [x] Create form → Add questions → Drag-and-drop reorder (verified via keyboard sensor + page reload persistence).
- [x] Publish generates shareable `/f/[slug]` link.
- [x] Public respondent flow works without login on desktop and mobile (`390×844`, no horizontal overflow): one question at a time, keyboard navigation, validation errors, auto-advance, submit, thank-you screen.
- [x] Results view (`/forms/[id]/results`) updates response count, summary cards, and individual response detail drawer.
