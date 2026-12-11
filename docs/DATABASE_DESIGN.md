# Database Design

**Engine:** SQLite (with `PRAGMA foreign_keys=ON` enabled on every connection via SQLAlchemy `connect` event)  
**ORM:** SQLAlchemy 2.0

---

## 1. Entity-Relationship Overview

```text
forms (1) ──< questions (N)
  │               │
  │               └──< answers (N) >── responses (N) ──> (1) forms
  └──< responses (N)
```

---

## 2. Tables & Columns

### `forms`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `String(36)` | PK | UUID |
| `title` | `String(200)` | NOT NULL | Form title |
| `slug` | `String(80)` | UNIQUE, INDEX, NULLABLE | Generated on first publish; stable thereafter |
| `status` | `String(12)` | NOT NULL, default `"draft"` | `"draft"` or `"published"` |
| `theme` | `JSON` | NOT NULL, default `{}` | Theme configuration placeholder |
| `settings` | `JSON` | NOT NULL, default `{}` | Welcome / thank-you screen config |
| `created_at` | `DateTime(tz=True)` | NOT NULL | UTC |
| `updated_at` | `DateTime(tz=True)` | NOT NULL | UTC |
| `published_at` | `DateTime(tz=True)` | NULLABLE | First/latest publish timestamp |

### `questions`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `String(36)` | PK | Client- or server-generated UUID |
| `form_id` | `String(36)` | FK -> `forms.id` (`ON DELETE CASCADE`) | Indexed with `position` |
| `type` | `String(24)` | NOT NULL | One of 8 supported types |
| `title` | `String(500)` | NOT NULL, default `""` | Question prompt |
| `description` | `Text` | NULLABLE | Optional help text |
| `required` | `Boolean` | NOT NULL, default `False` | Required flag |
| `position` | `Integer` | NOT NULL, default `0` | 0-indexed display order |
| `settings` | `JSON` | NOT NULL, default `{}` | Type-specific settings |
| `deleted_at` | `DateTime(tz=True)` | NULLABLE | Soft delete to preserve historical answers |

Index: `ix_questions_form_position (form_id, position)`

### `responses`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `String(36)` | PK | UUID |
| `form_id` | `String(36)` | FK -> `forms.id` (`ON DELETE CASCADE`) | Indexed with `submitted_at` |
| `status` | `String(12)` | NOT NULL, default `"completed"` | `"completed"` |
| `started_at` | `DateTime(tz=True)` | NOT NULL | UTC |
| `submitted_at` | `DateTime(tz=True)` | NULLABLE | UTC |

Index: `ix_responses_form_submitted (form_id, submitted_at)`

### `answers`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `String(36)` | PK | UUID |
| `response_id` | `String(36)` | FK -> `responses.id` (`ON DELETE CASCADE`) | |
| `question_id` | `String(36)` | FK -> `questions.id` (`ON DELETE RESTRICT`) | Prevents accidental hard-delete data loss |
| `value` | `JSON` | NOT NULL | String, number, boolean, or string[] |

Unique constraint: `uq_answer_per_question (response_id, question_id)`

---

## 3. Deletion & Data Integrity Decisions

1. **Question Soft Delete:** Deleting a question in the builder sets `deleted_at = now()` and reindexes live questions (`0..n-1`). Public forms and the builder exclude `deleted_at IS NOT NULL`, while historical responses and results continue to display the question (marked as deleted) without losing data.
2. **Form Hard Delete:** Deleting an entire form cascades to `questions`, `responses`, and `answers` (`ON DELETE CASCADE` + SQLAlchemy `cascade="all, delete-orphan"`).
3. **Choice IDs:** Multiple choice and dropdown answers store stable choice IDs (`c1`, `c2`, etc.) rather than display labels so renaming an option does not corrupt historical statistics.
4. **Transactions:** Creating a response and its answers happens in a single database transaction.
