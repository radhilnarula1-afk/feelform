import math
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
    if _is_empty(raw):
        if question.required:
            return None, "This question is required"
        return None, None

    q_type = question.type
    settings = question.settings or {}

    if q_type in ("short_text", "long_text"):
        if not isinstance(raw, str):
            return None, "Expected text"
        cleaned = raw.strip()
        default_max = 255 if q_type == "short_text" else 5000
        max_len = settings.get("maxLength", default_max)
        if isinstance(max_len, int) and len(cleaned) > max_len:
            return None, f"Must be at most {max_len} characters"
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
    live_questions: list[Question], raw_answers: dict[str, Any]
) -> tuple[dict[str, Any], dict[str, str]]:
    live_map = {q.id: q for q in live_questions}
    errors: dict[str, str] = {}
    cleaned: dict[str, Any] = {}

    for qid in raw_answers:
        if qid not in live_map:
            errors[qid] = "Unknown or deleted question"

    for q in live_questions:
        raw_val = raw_answers.get(q.id)
        val, err = validate_answer(q, raw_val)
        if err:
            errors[q.id] = err
        elif val is not None:
            cleaned[q.id] = val

    return cleaned, errors
