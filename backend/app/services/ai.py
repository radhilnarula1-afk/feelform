import base64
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
      "type": "short_text | long_text | multiple_choice | dropdown | email | number | yes_no | rating | opinion_scale | nps | statement | date | phone | website | legal | file_upload",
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
- For "file_upload": settings MUST be {"accept": ".pdf,.txt,.csv,.png,.jpg,.jpeg", "maxSizeMb": 4, "analyzeWithAi": true}.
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

_EDITOR_SYSTEM_PROMPT = """You are Feelform AI, an expert live form-editing copilot.
Given the current form JSON (title and questions) and a user instruction, return ONLY a valid JSON object:
{
  "summary": "Short 1-2 sentence summary of what you changed",
  "steps_completed": 3,
  "title": "Updated or existing form title",
  "questions": [
    {
      "id": "keep existing id if modifying an existing question, or omit for new questions",
      "type": "short_text | long_text | multiple_choice | dropdown | email | number | yes_no | rating | opinion_scale | nps | statement | date | phone | website | legal | file_upload",
      "title": "Question text",
      "description": "Optional subtext or empty string",
      "required": true,
      "settings": {},
      "mediaPrompt": "Optional: concise visual prompt ONLY when the user asks to add/generate a photo or image on this slide"
    }
  ]
}
Rules:
- Preserve existing question IDs when keeping or tweaking existing questions.
- If the user asks to add, generate, or attach a photo/image/picture to any slide or question (e.g. "add a photo in the second slide"), NEVER write markdown image links like ![...](https://example.com/...) in "description". Instead, set "mediaPrompt" on those target question(s) to a clean, descriptive visual prompt tailored to the form title and question.
- Preserve existing settings.mediaUrl on questions you are not changing.
- Follow the exact settings schema for each question type:
  - multiple_choice: {"choices": [{"id": "c1", "label": "..."}], "allowMultiple": false}
  - dropdown: {"choices": [{"id": "c1", "label": "..."}], "placeholder": "Select an option"}
  - rating: {"steps": 5, "shape": "star"}
  - opinion_scale: {"steps": 10, "startAtZero": false, "leftLabel": "Not likely", "centerLabel": "", "rightLabel": "Very likely"}
  - nps: {"leftLabel": "Not at all likely", "rightLabel": "Extremely likely"}
  - statement: {"buttonText": "Continue"}
  - legal: {"acceptLabel": "I accept", "declineLabel": "I don't accept"}
  - file_upload: {"accept": ".pdf,.txt,.csv,.png,.jpg,.jpeg", "maxSizeMb": 4, "analyzeWithAi": true}
  - number: {"min": null, "max": null, "integerOnly": true, "placeholder": "0"}
  - short_text, long_text, email, date, phone, website: {"placeholder": "..."}
  - yes_no: {}
"""


def _extract_json_object(text: str) -> dict[str, Any]:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.split("\n", 1)[-1]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        cleaned = cleaned.strip()
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start != -1 and end != -1 and end > start:
        cleaned = cleaned[start : end + 1]
    return json.loads(cleaned)


def _call_groq_json(system_prompt: str, user_prompt: str) -> dict[str, Any]:
    if not settings.groq_api_key.strip():
        raise AppError(
            "AI_NOT_CONFIGURED",
            "GROQ_API_KEY is not configured. Add it to backend/.env to enable AI features.",
            status_code=503,
        )

    headers = {
        "Authorization": f"Bearer {settings.groq_api_key.strip()}",
        "Content-Type": "application/json",
    }
    payload_base: dict[str, Any] = {
        "model": settings.groq_model,
        "temperature": 0.35,
        "max_tokens": 4096,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }

    try:
        with httpx.Client(timeout=35.0) as client:
            res = client.post(
                GROQ_API_URL,
                headers=headers,
                json={**payload_base, "response_format": {"type": "json_object"}},
            )
            if res.status_code == 400 and "json_validate_failed" in res.text:
                res = client.post(GROQ_API_URL, headers=headers, json=payload_base)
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
        return _extract_json_object(content)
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


def generate_image_with_cloudflare(prompt: str) -> dict[str, str]:
    account_id = settings.cloudflare_account_id.strip()
    api_token = settings.cloudflare_api_token.strip()
    if not account_id or not api_token:
        raise AppError(
            "AI_NOT_CONFIGURED",
            "CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN are not configured. Add them to backend/.env or Render Environment Variables.",
            status_code=503,
        )

    model = settings.cloudflare_image_model.strip() or "@cf/black-forest-labs/flux-2-klein-4b"
    url = f"https://api.cloudflare.com/client/v4/accounts/{account_id}/ai/run/{model}"

    try:
        with httpx.Client(timeout=45.0) as client:
            if "flux-2" in model:
                res = client.post(
                    url,
                    headers={"Authorization": f"Bearer {api_token}"},
                    files={"prompt": (None, prompt.strip())},
                )
            else:
                res = client.post(
                    url,
                    headers={"Authorization": f"Bearer {api_token}"},
                    json={"prompt": prompt.strip(), "steps": 4},
                )
    except httpx.HTTPError as exc:
        raise AppError("AI_ERROR", f"Could not reach Cloudflare Workers AI: {exc}", status_code=502) from exc

    if res.status_code >= 400:
        raise AppError(
            "AI_ERROR",
            f"Cloudflare Workers AI error ({res.status_code}): {res.text[:200]}",
            status_code=502,
        )

    content_type = res.headers.get("content-type", "")
    if "application/json" in content_type:
        data = res.json()
        b64 = (data.get("result") or {}).get("image")
        if not b64:
            raise AppError("AI_ERROR", "Cloudflare Workers AI did not return an image", status_code=502)
        return {"data_url": f"data:image/jpeg;base64,{b64}"}

    encoded = base64.b64encode(res.content).decode("ascii")
    mime = content_type.split(";")[0].strip() or "image/png"
    return {"data_url": f"data:{mime};base64,{encoded}"}


def transcribe_audio_with_groq(audio_base64: str, mime_type: str = "audio/webm") -> dict[str, str]:
    if not settings.groq_api_key.strip():
        raise AppError(
            "AI_NOT_CONFIGURED",
            "GROQ_API_KEY is not configured. Add it to backend/.env to enable voice transcription.",
            status_code=503,
        )

    raw_b64 = audio_base64.split(",", 1)[-1].strip()
    try:
        audio_bytes = base64.b64decode(raw_b64)
    except Exception as exc:
        raise AppError("VALIDATION_ERROR", "Invalid audio payload", status_code=422) from exc

    if not audio_bytes:
        raise AppError("VALIDATION_ERROR", "Empty audio recording", status_code=422)

    ext = "webm"
    if "mp4" in mime_type or "m4a" in mime_type:
        ext = "m4a"
    elif "wav" in mime_type:
        ext = "wav"
    elif "ogg" in mime_type:
        ext = "ogg"

    try:
        with httpx.Client(timeout=30.0) as client:
            res = client.post(
                "https://api.groq.com/openai/v1/audio/transcriptions",
                headers={"Authorization": f"Bearer {settings.groq_api_key.strip()}"},
                data={"model": "whisper-large-v3-turbo", "response_format": "json"},
                files={"file": (f"recording.{ext}", audio_bytes, mime_type)},
            )
    except httpx.HTTPError as exc:
        raise AppError("AI_ERROR", f"Could not reach Groq Whisper API: {exc}", status_code=502) from exc

    if res.status_code >= 400:
        raise AppError(
            "AI_ERROR",
            f"Groq Whisper error ({res.status_code}): {res.text[:200]}",
            status_code=502,
        )

    data = res.json()
    return {"text": str(data.get("text") or "").strip()}


def extract_file_with_groq(
    file_name: str, mime_type: str, file_base64: str
) -> dict[str, str]:
    if not settings.groq_api_key.strip():
        raise AppError(
            "AI_NOT_CONFIGURED",
            "GROQ_API_KEY is not configured. Add it to backend/.env to enable AI file extraction.",
            status_code=503,
        )

    is_data_url = file_base64.strip().startswith("data:")
    raw_b64 = file_base64.split(",", 1)[-1].strip()
    try:
        file_bytes = base64.b64decode(raw_b64)
    except Exception as exc:
        raise AppError("VALIDATION_ERROR", "Invalid file payload", status_code=422) from exc

    if not file_bytes:
        raise AppError("VALIDATION_ERROR", "Uploaded file is empty", status_code=422)

    headers = {
        "Authorization": f"Bearer {settings.groq_api_key.strip()}",
        "Content-Type": "application/json",
    }

    # Image files -> Groq Vision model
    if mime_type.startswith("image/"):
        image_url = file_base64 if is_data_url else f"data:{mime_type};base64,{raw_b64}"
        body = {
            "model": "meta-llama/llama-4-scout-17b-16e-instruct",
            "temperature": 0.2,
            "max_tokens": 600,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": (
                                f"Extract all visible text, key fields, and a concise 1-2 sentence summary from this uploaded image ({file_name})."
                            ),
                        },
                        {"type": "image_url", "image_url": {"url": image_url}},
                    ],
                }
            ],
        }
    else:
        # Text, CSV, JSON, MD, or PDF printable text extraction
        lower = file_name.lower()
        decoded_text = ""
        if mime_type.startswith("text/") or lower.endswith((".txt", ".csv", ".json", ".md", ".log")):
            decoded_text = file_bytes.decode("utf-8", errors="ignore")[:12000]
        else:
            # Extract readable ASCII/UTF-8 text runs from PDF/binary documents
            import re

            chunks = re.findall(rb"[A-Za-z0-9][A-Za-z0-9 ,.;:!?@#%&*()_/+='\"-]{4,}", file_bytes)
            decoded_text = " ".join(c.decode("latin1", errors="ignore") for c in chunks)[:10000]

        if not decoded_text.strip():
            return {
                "extracted_text": f"Uploaded {file_name} ({len(file_bytes)} bytes). No readable plain text found.",
            }

        body = {
            "model": settings.groq_model,
            "temperature": 0.2,
            "max_tokens": 500,
            "messages": [
                {
                    "role": "system",
                    "content": "You extract key information and summarize uploaded form documents concisely in 2-4 bullet points or sentences.",
                },
                {
                    "role": "user",
                    "content": f"File: {file_name} ({mime_type})\n\nContent:\n{decoded_text}",
                },
            ],
        }

    try:
        with httpx.Client(timeout=30.0) as client:
            res = client.post(GROQ_API_URL, headers=headers, json=body)
    except httpx.HTTPError as exc:
        raise AppError("AI_ERROR", f"Could not reach Groq API: {exc}", status_code=502) from exc

    if res.status_code >= 400:
        raise AppError(
            "AI_ERROR",
            f"Groq extraction error ({res.status_code}): {res.text[:200]}",
            status_code=502,
        )

    content = res.json()["choices"][0]["message"]["content"]
    return {"extracted_text": str(content).strip()[:4000]}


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


def apply_ai_edit_to_form(db: Session, form_id: str, instruction: str) -> dict[str, Any]:
    from datetime import datetime, timezone
    from app.services.forms import get_live_questions

    form = get_form_or_404(db, form_id)
    live = get_live_questions(form)

    current_payload = {
        "title": form.title,
        "questions": [
            {
                "id": q.id,
                "type": q.type,
                "title": q.title,
                "description": q.description or "",
                "required": q.required,
                "settings": {
                    k: v
                    for k, v in (q.settings or {}).items()
                    if k != "mediaUrl"
                },
            }
            for q in live
        ],
    }

    user_prompt = f"Current form:\n{json.dumps(current_payload)}\n\nUser instruction: {instruction.strip()}"
    raw = _call_groq_json(_EDITOR_SYSTEM_PROMPT, user_prompt)

    new_title = str(raw.get("title") or form.title).strip()[:200] or form.title
    raw_questions = raw.get("questions")
    if not isinstance(raw_questions, list) or not raw_questions:
        raise AppError("AI_ERROR", "AI did not return updated questions", status_code=502)

    existing_map_for_media = {q.id: q for q in live}
    validated: list[tuple[str | None, QuestionCreateIn]] = []
    for item in raw_questions[:25]:
        if not isinstance(item, dict):
            continue
        qid = item.get("id")
        q_type = str(item.get("type") or "short_text")
        q_settings = dict(item.get("settings")) if isinstance(item.get("settings"), dict) else {}

        # Preserve existing mediaUrl unless replaced
        if isinstance(qid, str) and qid in existing_map_for_media:
            old_media = (existing_map_for_media[qid].settings or {}).get("mediaUrl")
            if old_media and not q_settings.get("mediaUrl"):
                q_settings["mediaUrl"] = old_media

        # Generate real Cloudflare AI image when AI requests mediaPrompt
        media_prompt = item.get("mediaPrompt")
        if isinstance(media_prompt, str) and media_prompt.strip():
            try:
                generated = generate_image_with_cloudflare(media_prompt.strip())
                img_url = generated.get("data_url") or generated.get("image_data_url")
                if img_url:
                    q_settings["mediaUrl"] = img_url
            except AppError:
                pass
        if q_type in ("multiple_choice", "dropdown") and not q_settings.get("choices"):
            q_settings = {
                **q_settings,
                "choices": [
                    {"id": "c1", "label": "Option 1"},
                    {"id": "c2", "label": "Option 2"},
                ],
            }
        normalized = {
            "type": q_type,
            "title": str(item.get("title") or "Untitled question")[:500],
            "description": str(item.get("description") or "")[:1000],
            "required": bool(item.get("required", False)),
            "settings": q_settings,
        }
        try:
            q_in = QuestionCreateIn.model_validate(normalized)
            validated.append((str(qid) if isinstance(qid, str) and qid.strip() else None, q_in))
        except Exception:
            continue

    if not validated:
        raise AppError("AI_ERROR", "Updated questions failed schema validation", status_code=502)

    existing_map = {q.id: q for q in live}
    kept_ids: set[str] = set()
    form.title = new_title

    for idx, (qid, q_in) in enumerate(validated):
        if qid and qid in existing_map and qid not in kept_ids:
            q = existing_map[qid]
            q.type = q_in.type
            q.title = q_in.title
            q.description = q_in.description
            q.required = q_in.required
            q.position = idx
            q.settings = q_in.settings
            kept_ids.add(qid)
        else:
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

    now = datetime.now(timezone.utc)
    for q in live:
        if q.id not in kept_ids:
            q.deleted_at = now

    db.commit()
    updated_form = get_form_or_404(db, form.id)
    return {
        "form": updated_form,
        "summary": str(raw.get("summary") or "Updated your form based on your instructions."),
        "steps_completed": int(raw.get("steps_completed") or max(1, len(validated))),
    }


def restore_form_snapshot(
    db: Session, form_id: str, title: str, questions: list[dict[str, Any]]
) -> Form:
    from datetime import datetime, timezone
    from app.services.forms import get_live_questions

    form = get_form_or_404(db, form_id)
    live = get_live_questions(form)
    form.title = title.strip()[:200] or form.title

    now = datetime.now(timezone.utc)
    for q in live:
        q.deleted_at = now

    for idx, item in enumerate(questions):
        q_in = QuestionCreateIn.model_validate(item)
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


def generate_image_with_cloudflare(prompt: str) -> dict[str, str]:
    account_id = settings.cloudflare_account_id.strip()
    api_token = settings.cloudflare_api_token.strip()
    if not account_id or not api_token:
        raise AppError(
            "AI_NOT_CONFIGURED",
            "CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN are not configured. Add them to backend/.env or Render Environment Variables.",
            status_code=503,
        )

    model = settings.cloudflare_image_model.strip() or "@cf/black-forest-labs/flux-2-klein-4b"
    url = f"https://api.cloudflare.com/client/v4/accounts/{account_id}/ai/run/{model}"

    try:
        with httpx.Client(timeout=45.0) as client:
            if "flux-2" in model:
                res = client.post(
                    url,
                    headers={"Authorization": f"Bearer {api_token}"},
                    files={"prompt": (None, prompt.strip())},
                )
            else:
                res = client.post(
                    url,
                    headers={"Authorization": f"Bearer {api_token}"},
                    json={"prompt": prompt.strip(), "steps": 4},
                )
    except httpx.HTTPError as exc:
        raise AppError("AI_ERROR", f"Could not reach Cloudflare Workers AI: {exc}", status_code=502) from exc

    if res.status_code >= 400:
        raise AppError(
            "AI_ERROR",
            f"Cloudflare Workers AI error ({res.status_code}): {res.text[:200]}",
            status_code=502,
        )

    content_type = res.headers.get("content-type", "")
    if "application/json" in content_type:
        data = res.json()
        b64 = (data.get("result") or {}).get("image")
        if not b64:
            raise AppError("AI_ERROR", "Cloudflare Workers AI did not return an image", status_code=502)
        return {"data_url": f"data:image/jpeg;base64,{b64}"}

    encoded = base64.b64encode(res.content).decode("ascii")
    mime = content_type.split(";")[0].strip() or "image/png"
    return {"data_url": f"data:{mime};base64,{encoded}"}


def transcribe_audio_with_groq(audio_base64: str, mime_type: str = "audio/webm") -> dict[str, str]:
    if not settings.groq_api_key.strip():
        raise AppError(
            "AI_NOT_CONFIGURED",
            "GROQ_API_KEY is not configured. Add it to backend/.env to enable voice transcription.",
            status_code=503,
        )

    raw_b64 = audio_base64.split(",", 1)[-1].strip()
    try:
        audio_bytes = base64.b64decode(raw_b64)
    except Exception as exc:
        raise AppError("VALIDATION_ERROR", "Invalid audio payload", status_code=422) from exc

    if not audio_bytes:
        raise AppError("VALIDATION_ERROR", "Empty audio recording", status_code=422)

    ext = "webm"
    if "mp4" in mime_type or "m4a" in mime_type:
        ext = "m4a"
    elif "wav" in mime_type:
        ext = "wav"
    elif "ogg" in mime_type:
        ext = "ogg"

    try:
        with httpx.Client(timeout=30.0) as client:
            res = client.post(
                "https://api.groq.com/openai/v1/audio/transcriptions",
                headers={"Authorization": f"Bearer {settings.groq_api_key.strip()}"},
                data={"model": "whisper-large-v3-turbo", "response_format": "json"},
                files={"file": (f"recording.{ext}", audio_bytes, mime_type)},
            )
    except httpx.HTTPError as exc:
        raise AppError("AI_ERROR", f"Could not reach Groq Whisper API: {exc}", status_code=502) from exc

    if res.status_code >= 400:
        raise AppError(
            "AI_ERROR",
            f"Groq Whisper error ({res.status_code}): {res.text[:200]}",
            status_code=502,
        )

    data = res.json()
    return {"text": str(data.get("text") or "").strip()}


def extract_file_with_groq(
    file_name: str, mime_type: str, file_base64: str
) -> dict[str, str]:
    if not settings.groq_api_key.strip():
        raise AppError(
            "AI_NOT_CONFIGURED",
            "GROQ_API_KEY is not configured. Add it to backend/.env to enable AI file extraction.",
            status_code=503,
        )

    is_data_url = file_base64.strip().startswith("data:")
    raw_b64 = file_base64.split(",", 1)[-1].strip()
    try:
        file_bytes = base64.b64decode(raw_b64)
    except Exception as exc:
        raise AppError("VALIDATION_ERROR", "Invalid file payload", status_code=422) from exc

    if not file_bytes:
        raise AppError("VALIDATION_ERROR", "Uploaded file is empty", status_code=422)

    headers = {
        "Authorization": f"Bearer {settings.groq_api_key.strip()}",
        "Content-Type": "application/json",
    }

    # Image files -> Groq Vision model
    if mime_type.startswith("image/"):
        image_url = file_base64 if is_data_url else f"data:{mime_type};base64,{raw_b64}"
        body = {
            "model": "meta-llama/llama-4-scout-17b-16e-instruct",
            "temperature": 0.2,
            "max_tokens": 600,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": (
                                f"Extract all visible text, key fields, and a concise 1-2 sentence summary from this uploaded image ({file_name})."
                            ),
                        },
                        {"type": "image_url", "image_url": {"url": image_url}},
                    ],
                }
            ],
        }
    else:
        # Text, CSV, JSON, MD, or PDF printable text extraction
        lower = file_name.lower()
        decoded_text = ""
        if mime_type.startswith("text/") or lower.endswith((".txt", ".csv", ".json", ".md", ".log")):
            decoded_text = file_bytes.decode("utf-8", errors="ignore")[:12000]
        else:
            # Extract readable ASCII/UTF-8 text runs from PDF/binary documents
            import re

            chunks = re.findall(rb"[A-Za-z0-9][A-Za-z0-9 ,.;:!?@#%&*()_/+='\"-]{4,}", file_bytes)
            decoded_text = " ".join(c.decode("latin1", errors="ignore") for c in chunks)[:10000]

        if not decoded_text.strip():
            return {
                "extracted_text": f"Uploaded {file_name} ({len(file_bytes)} bytes). No readable plain text found.",
            }

        body = {
            "model": settings.groq_model,
            "temperature": 0.2,
            "max_tokens": 500,
            "messages": [
                {
                    "role": "system",
                    "content": "You extract key information and summarize uploaded form documents concisely in 2-4 bullet points or sentences.",
                },
                {
                    "role": "user",
                    "content": f"File: {file_name} ({mime_type})\n\nContent:\n{decoded_text}",
                },
            ],
        }

    try:
        with httpx.Client(timeout=30.0) as client:
            res = client.post(GROQ_API_URL, headers=headers, json=body)
    except httpx.HTTPError as exc:
        raise AppError("AI_ERROR", f"Could not reach Groq API: {exc}", status_code=502) from exc

    if res.status_code >= 400:
        raise AppError(
            "AI_ERROR",
            f"Groq extraction error ({res.status_code}): {res.text[:200]}",
            status_code=502,
        )

    content = res.json()["choices"][0]["message"]["content"]
    return {"extracted_text": str(content).strip()[:4000]}
