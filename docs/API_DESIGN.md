# API Design

Base prefix: `/api`  
Interactive OpenAPI docs: `/docs`

---

## 1. Error Envelope

All errors return a consistent JSON shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Some answers are invalid",
    "fields": {
      "question-id": "Enter a valid email address"
    }
  }
}
```

Standard codes: `NOT_FOUND` (404), `VALIDATION_ERROR` (422), `NOT_PUBLISHABLE` (422), `CONFLICT` (409).

---

## 2. Creator Endpoints (Default Logged-In Creator)

| Method | Path | Purpose | Status |
|---|---|---|---|
| `GET` | `/api/health` | Health check | 200 |
| `GET` | `/api/forms` | List forms with `status`, `question_count`, `response_count` | 200 |
| `POST` | `/api/forms` | Create a new draft form (`{title}`) | 201 |
| `GET` | `/api/forms/{form_id}` | Get form metadata + live ordered questions | 200 |
| `PATCH` | `/api/forms/{form_id}` | Update `title`, `theme`, or `settings` (thank-you/welcome) | 200 |
| `POST` | `/api/forms/{form_id}/duplicate` | Deep-copy form & live questions as a new draft | 201 |
| `DELETE` | `/api/forms/{form_id}` | Delete form and all related data | 204 |
| `POST` | `/api/forms/{form_id}/publish` | Validate form, generate slug (if first publish), set `published` | 200 |
| `POST` | `/api/forms/{form_id}/unpublish` | Set status back to `draft` | 200 |
| `POST` | `/api/forms/{form_id}/questions` | Add a question (accepts optional client UUID `id`) | 201 |
| `PUT` | `/api/forms/{form_id}/questions/order` | Reorder live questions (`{ordered_ids: [...]}`) | 200 |
| `PATCH` | `/api/forms/{form_id}/questions/{question_id}` | Update question `title`, `description`, `required`, `settings` | 200 |
| `DELETE` | `/api/forms/{form_id}/questions/{question_id}` | Soft-delete question and reindex positions | 204 |
| `POST` | `/api/forms/{form_id}/questions/{question_id}/duplicate` | Duplicate question after original | 201 |
| `GET` | `/api/forms/{form_id}/responses` | Paginated list of responses (`page`, `page_size`) | 200 |
| `GET` | `/api/forms/{form_id}/responses/export.csv` | Stream CSV download (with formula-injection protection) | 200 |
| `GET` | `/api/forms/{form_id}/responses/{response_id}` | Full single response joined with question metadata | 200 |
| `GET` | `/api/forms/{form_id}/stats` | Per-question summary statistics + totals | 200 |

---

## 3. Public Respondent Endpoints (No Auth)

| Method | Path | Purpose | Status |
|---|---|---|---|
| `GET` | `/api/public/forms/{slug}` | Fetch published form + live questions (404 if draft or missing) | 200 / 404 |
| `POST` | `/api/public/forms/{slug}/responses` | Validate all answers server-side and store response | 201 / 404 / 422 |
