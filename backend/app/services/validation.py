import math
import re
from datetime import date as dt_date
from typing import Any

from pydantic import EmailStr, TypeAdapter, ValidationError

from app.models import Question

_email_adapter = TypeAdapter(EmailStr)


def _is_empty(raw: Any) -> bool:
    if raw is None:
        return True
    if isinstance(raw, str) and raw.strip() == "":
        return True
    if isinstance(raw, list) and len(raw) == 0:
        return True
    return False


def validate_answer(question: Question, raw: Any) -> tuple[Any, str | None]:
    q_type = question.type
    if q_type == "statement":
        return None, None

    if _is_empty(raw):
        if question.required:
            return None, "This question is required"
        return None, None

    settings = question.settings or {}

    if q_type in ("short_text", "long_text"):
        if not isinstance(raw, str):
            return None, "Expected text"
        cleaned = raw.strip()
        default_max = 255 if q_type == "short_text" else 5000
        max_len = settings.get("maxLength", default_max)
        if isinstance(max_len, int) and len(cleaned) > max_len:
            return None, f"Must be at most {max_len} characters"
        regex_pattern = settings.get("regexPattern")
        if isinstance(regex_pattern, str) and regex_pattern.strip():
            try:
                if not re.search(regex_pattern.strip(), cleaned):
                    return None, str(settings.get("regexMessage") or "Does not match required format")
            except re.error:
                pass
        return cleaned, None

    if q_type == "email":
        if not isinstance(raw, str):
            return None, "Enter a valid email address"
        try:
            valid_email = _email_adapter.validate_python(raw.strip())
            return str(valid_email), None
        except ValidationError:
            return None, "Enter a valid email address"

    if q_type == "number":
        if isinstance(raw, bool):
            return None, "Enter a valid number"
        if isinstance(raw, str):
            try:
                num = float(raw.strip())
            except ValueError:
                return None, "Enter a valid number"
        elif isinstance(raw, (int, float)):
            num = float(raw)
        else:
            return None, "Enter a valid number"

        if not math.isfinite(num):
            return None, "Enter a finite number"
        if settings.get("integerOnly") and not num.is_integer():
            return None, "Enter a whole number"
        min_val = settings.get("min")
        max_val = settings.get("max")
        if min_val is not None and num < min_val:
            return None, f"Must be at least {min_val}"
        if max_val is not None and num > max_val:
            return None, f"Must be at most {max_val}"
        return int(num) if num.is_integer() else num, None

    if q_type == "yes_no":
        if not isinstance(raw, bool):
            return None, "Select Yes or No"
        return raw, None

    if q_type == "rating":
        steps = settings.get("steps", 5)
        if isinstance(raw, bool) or not isinstance(raw, int):
            return None, f"Pick a rating between 1 and {steps}"
        if not (1 <= raw <= steps):
            return None, f"Pick a rating between 1 and {steps}"
        return raw, None

    if q_type == "opinion_scale":
        steps = settings.get("steps", 10)
        start = 0 if settings.get("startAtZero") else 1
        end = start + steps - 1
        if isinstance(raw, bool) or not isinstance(raw, int):
            return None, f"Pick a value between {start} and {end}"
        if not (start <= raw <= end):
            return None, f"Pick a value between {start} and {end}"
        return raw, None

    if q_type == "nps":
        if isinstance(raw, bool) or not isinstance(raw, int) or not (0 <= raw <= 10):
            return None, "Pick a score between 0 and 10"
        return raw, None

    if q_type == "date":
        if not isinstance(raw, str):
            return None, "Enter a valid date (YYYY-MM-DD)"
        cleaned = raw.strip()
        try:
            dt_date.fromisoformat(cleaned)
        except ValueError:
            return None, "Enter a valid date (YYYY-MM-DD)"
        return cleaned, None

    if q_type == "phone":
        if not isinstance(raw, str):
            return None, "Enter a valid phone number"
        cleaned = raw.strip()
        digits = re.sub(r"\D", "", cleaned)
        if len(digits) < 7 or len(digits) > 15:
            return None, "Enter a valid phone number (7-15 digits)"
        return cleaned, None

    if q_type == "website":
        if not isinstance(raw, str):
            return None, "Enter a valid URL"
        cleaned = raw.strip()
        if not re.match(r"^https?://[^\s/$.?#].[^\s]*$", cleaned, re.IGNORECASE):
            return None, "Enter a valid URL starting with http:// or https://"
        return cleaned, None

    if q_type == "legal":
        if not isinstance(raw, bool):
            return None, "Please select an option"
        if question.required and raw is not True:
            return None, "You must accept to continue"
        return raw, None

    if q_type == "file_upload":
        if not isinstance(raw, dict) or not raw.get("fileName"):
            return None, "Please upload a file"
        max_mb = int(settings.get("maxSizeMb") or 4)
        size_bytes = int(raw.get("sizeBytes") or 0)
        if size_bytes > max_mb * 1024 * 1024:
            return None, f"File exceeds {max_mb}MB limit"
        cleaned = {
            "fileName": str(raw.get("fileName"))[:255],
            "mimeType": str(raw.get("mimeType") or "application/octet-stream")[:120],
            "sizeBytes": size_bytes,
            "dataUrl": str(raw.get("dataUrl") or "") if isinstance(raw.get("dataUrl"), str) else "",
            "extractedText": str(raw.get("extractedText") or "")[:4000],
        }
        return cleaned, None

    if q_type == "dropdown":
        valid_ids = {c["id"] for c in settings.get("choices", []) if isinstance(c, dict)}
        if not isinstance(raw, str) or raw not in valid_ids:
            return None, "Select a valid option"
        return raw, None

    if q_type == "multiple_choice":
        valid_ids = {c["id"] for c in settings.get("choices", []) if isinstance(c, dict)}
        allow_multiple = bool(settings.get("allowMultiple", False))
        if allow_multiple:
            if not isinstance(raw, list):
                return None, "Select one or more options"
            if any(not isinstance(item, str) or item not in valid_ids for item in raw):
                return None, "One or more selected options are invalid"
            deduped = list(dict.fromkeys(raw))
            return deduped, None
        else:
            if not isinstance(raw, str) or raw not in valid_ids:
                return None, "Select a valid option"
            return raw, None

    return None, "Unsupported question type"


def validate_submission(
    live_questions: list[Question],
    raw_answers: dict[str, Any],
    visited_question_ids: list[str] | None = None,
) -> tuple[dict[str, Any], dict[str, str]]:
    live_map = {q.id: q for q in live_questions}
    visited_set = set(visited_question_ids) if visited_question_ids is not None else None
    errors: dict[str, str] = {}
    cleaned: dict[str, Any] = {}

    for qid in raw_answers:
        if qid not in live_map:
            errors[qid] = "Unknown or deleted question"

    for q in live_questions:
        raw_val = raw_answers.get(q.id)
        if visited_set is not None and q.id not in visited_set and _is_empty(raw_val):
            continue
        val, err = validate_answer(q, raw_val)
        if err:
            errors[q.id] = err
        elif val is not None:
            cleaned[q.id] = val

    return cleaned, errors
