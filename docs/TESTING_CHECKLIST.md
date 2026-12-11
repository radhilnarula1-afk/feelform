# Testing Checklist

## Automated Backend Tests (`backend/tests/test_api.py`)
- [x] `GET /api/health` returns `200 {"status": "ok"}`
- [x] Form create, empty-publish guard (`422 NOT_PUBLISHABLE`), question creation (`email`, `number`, `rating`, `multiple_choice`), question reorder (`PUT /order`), publish (`slug` generation), public `GET`, server-side validation (including `bool`-as-`int` rejection), valid submission, stats aggregation, CSV export, and unpublish (`404` on public route).

## Frontend Verification
- [ ] `npx tsc --noEmit` passes with zero errors.
- [ ] `npm run build` succeeds.
- [ ] Live browser end-to-end verification:
  - [ ] Dashboard loads seeded forms (`Product Feedback`, `Event Registration`, `Onboarding Check-in (Draft)`).
  - [ ] Create form → Add questions → Reorder via drag-and-drop → Reload confirms persisted order.
  - [ ] Live preview reflects inline edits.
  - [ ] Publish generates shareable `/f/[slug]` link.
  - [ ] Public respondent flow works without login: one question at a time, keyboard Enter/arrows, validation errors, submit, thank-you screen.
  - [ ] Results view updates response count, choice/rating summaries, individual response drawer, and CSV download.
