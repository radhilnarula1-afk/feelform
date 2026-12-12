import json
from typing import Any

import httpx
from sqlalchemy.orm import Session

from app.core.config import settings
from app.errors import AppError
from app.models import Form, Question, generate_uuid
from app.schemas import QuestionCreateIn
from app.services.forms import get_form_or_404
from app.services.stats import compute_stats

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

_GENERATOR_SYSTEM_PROMPT = """You are an expert conversational form designer.
Given a user prompt, return ONLY a valid JSON object with this exact shape:
{
  "title": "Short Form Title",
  "questions": [
    {
      "type": "short_text | long_text | multiple_choice | dropdown | email | number | yes_no | rating | opinion_scale | nps | statement | date | phone | website | legal",
      "title": "Conversational question text",
      "description": "Optional helpful subtext or empty string",
      "required": true,
      "settings": {}
    }
  ]
}
Rules:
- Generate 4 to 7 well-ordered questions using a mix of the allowed types.
- For "multiple_choice": settings MUST be {"choices": [{"id": "c1", "label": "..."}, ...], "allowMultiple": false}.
- For "dropdown": settings MUST be {"choices": [{"id": "c1", "label": "..."}, ...], "placeholder": "Select an option"}.
- For "rating": settings MUST be {"steps": 5, "shape": "star"}.
- For "opinion_scale": settings MUST be {"steps": 10, "startAtZero": false, "leftLabel": "Not likely", "centerLabel": "", "rightLabel": "Very likely"}.
- For "nps": settings MUST be {"leftLabel": "Not at all likely", "rightLabel": "Extremely likely"}.
- For "statement": settings MUST be {"buttonText": "Continue"}.
- For "legal": settings MUST be {"acceptLabel": "I accept", "declineLabel": "I don't accept"}.
- For "number": settings MUST be {"min": null, "max": null, "integerOnly": true, "placeholder": "0"}.
- For "short_text", "long_text", "email", "date", "phone", "website": settings MUST be {"placeholder": "..."}.
- For "yes_no": settings MUST be {}.
"""

_INSIGHTS_SYSTEM_PROMPT = """You are a product data analyst summarizing form responses.
Given a JSON summary of a form's questions, counts, averages, and text samples, return ONLY a valid JSON object:
{
  "headline": "One-sentence executive takeaway",
  "highlights": ["Bullet 1", "Bullet 2", "Bullet 3"],
  "action_items": ["Recommended action 1", "Recommended action 2"]
}
Be concise, grounded strictly in the provided data, and never invent numbers.
"""


def _call_groq_json(system_prompt: str, user_prompt: str) -> dict[str, Any]:
    if not settings.groq_api_key.strip():
        raise AppError(
            "AI_NOT_CONFIGURED",
            "GROQ_API_KEY is not configured. Add it to backend/.env to enable AI features.",
            status_code=503,
        )

    try:
        with httpx.Client(timeout=25.0) as client:
            res = client.post(
                GROQ_API_URL,
                headers={
                    "Authorization": f"Bearer {settings.groq_api_key.strip()}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": settings.groq_model,
                    "response_format": {"type": "json_object"},
                    "temperature": 0.4,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                },
            )
    except httpx.HTTPError as exc:
        raise AppError("AI_ERROR", f"Could not reach Groq API: {exc}", status_code=502) from exc

    if res.status_code >= 400:
        raise AppError(
            "AI_ERROR",
            f"Groq API error ({res.status_code}): {res.text[:200]}",
            status_code=502,
        )

    data = res.json()
    content = data.get("choices", [{}])[0].get("message", {}).get("content", "{}")
    try:
        return json.loads(content)
    except json.JSONDecodeError as exc:
        raise AppError("AI_ERROR", "Groq returned invalid JSON", status_code=502) from exc


def generate_form_from_prompt(db: Session, prompt: str) -> Form:
    raw = _call_groq_json(_GENERATOR_SYSTEM_PROMPT, prompt.strip())
    title = str(raw.get("title") or "AI Generated Form").strip()[:200] or "AI Generated Form"
    raw_questions = raw.get("questions")
    if not isinstance(raw_questions, list) or not raw_questions:
        raise AppError("AI_ERROR", "AI did not generate any questions", status_code=502)

    validated: list[QuestionCreateIn] = []
    for item in raw_questions[:10]:
        if not isinstance(item, dict):
            continue
        try:
            validated.append(QuestionCreateIn.model_validate(item))
        except Exception:
            continue

    if not validated:
        raise AppError("AI_ERROR", "Generated questions failed schema validation", status_code=502)

    form = Form(
        id=generate_uuid(),
        title=title,
        status="draft",
        theme={},
        settings={
            "welcome": {"enabled": False, "title": "", "description": ""},
            "thankYou": {
                "title": "Thank you for your response!",
                "description": "Your submission has been recorded.",
            },
        },
    )
    db.add(form)
    db.flush()

    for idx, q_in in enumerate(validated):
        db.add(
            Question(
                id=generate_uuid(),
                form_id=form.id,
                type=q_in.type,
                title=q_in.title,
                description=q_in.description,
                required=q_in.required,
                position=idx,
                settings=q_in.settings,
            )
        )

    db.commit()
    return get_form_or_404(db, form.id)


def generate_form_insights(db: Session, form_id: str) -> dict[str, Any]:
    form = get_form_or_404(db, form_id)
    stats = compute_stats(db, form_id)
    if stats["total_responses"] == 0:
        raise AppError(
            "VALIDATION_ERROR",
            "Collect at least one response before generating AI insights.",
            status_code=422,
        )

    payload = {
        "form_title": form.title,
        "total_responses": stats["total_responses"],
        "questions": stats["questions"],
    }
    raw = _call_groq_json(_INSIGHTS_SYSTEM_PROMPT, json.dumps(payload))
    return {
        "headline": str(raw.get("headline") or "Summary of responses"),
        "highlights": [str(x) for x in (raw.get("highlights") or [])][:5],
        "action_items": [str(x) for x in (raw.get("action_items") or [])][:4],
    }
