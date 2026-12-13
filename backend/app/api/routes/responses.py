import random
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Answer, Response, generate_uuid
from app.schemas import WebhookTestIn
from app.services.forms import get_form_or_404, get_live_questions
from app.services.stats import (
    compute_stats,
    get_response_detail,
    list_responses,
    stream_responses_csv,
)
from app.services.webhooks import test_webhook

from fastapi.responses import StreamingResponse

router = APIRouter(prefix="/forms/{form_id}", tags=["results"])


@router.get("/responses")
def handle_list_responses(
    form_id: str,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return list_responses(db, form_id, page, page_size)


@router.get("/responses/export.csv")
def handle_export_csv(form_id: str, db: Session = Depends(get_db)):
    return StreamingResponse(
        stream_responses_csv(db, form_id),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="form-{form_id}-responses.csv"'},
    )


@router.get("/responses/{response_id}")
def handle_get_response(
    form_id: str, response_id: str, db: Session = Depends(get_db)
):
    return get_response_detail(db, form_id, response_id)


@router.get("/stats")
def handle_get_stats(form_id: str, db: Session = Depends(get_db)):
    return compute_stats(db, form_id)


@router.post("/test-response", status_code=status.HTTP_201_CREATED)
def handle_generate_test_response(form_id: str, db: Session = Depends(get_db)):
    form = get_form_or_404(db, form_id)
    live_questions = get_live_questions(form)
    now = datetime.now(timezone.utc)
    started = now - timedelta(seconds=random.randint(18, 95))

    resp = Response(
        id=generate_uuid(),
        form_id=form.id,
        status="completed",
        started_at=started,
        submitted_at=now,
    )
    db.add(resp)
    db.flush()

    for q in live_questions:
        s = q.settings or {}
        val = None
        if q.type == "statement":
            continue
        elif q.type == "short_text":
            val = random.choice(["Alex Rivera", "Jordan Lee", "Sam Taylor", "Maya Patel"])
        elif q.type == "long_text":
            val = random.choice([
                "The onboarding flow felt super smooth and intuitive.",
                "Would love to see more conditional logic templates.",
                "Fast, clean, and easy to fill out on mobile.",
            ])
        elif q.type == "email":
            val = random.choice(["alex@example.com", "jordan@acme.io", "maya@studio.dev"])
        elif q.type == "number":
            lo = int(s.get("min") or 1)
            hi = int(s.get("max") or max(lo + 10, 25))
            val = random.randint(lo, hi)
        elif q.type == "yes_no":
            val = random.choice([True, False])
        elif q.type == "legal":
            val = True
        elif q.type == "file_upload":
            val = {
                "fileName": "sample-document.pdf",
                "mimeType": "application/pdf",
                "sizeBytes": 24500,
                "extractedText": "Sample uploaded document summary extracted by Groq AI.",
            }
        elif q.type == "rating":
            steps = int(s.get("steps") or 5)
            val = random.randint(max(1, steps - 2), steps)
        elif q.type == "opinion_scale":
            steps = int(s.get("steps") or 10)
            start = 0 if s.get("startAtZero") else 1
            val = random.randint(start, start + steps - 1)
        elif q.type == "nps":
            val = random.randint(6, 10)
        elif q.type == "date":
            val = now.date().isoformat()
        elif q.type == "phone":
            val = "+1 (555) 234-5678"
        elif q.type == "website":
            val = "https://feelform.app"
        elif q.type in ("multiple_choice", "dropdown"):
            choices = [c["id"] for c in s.get("choices", []) if isinstance(c, dict) and c.get("id")]
            if choices:
                if q.type == "multiple_choice" and s.get("allowMultiple"):
                    val = random.sample(choices, k=min(2, len(choices)))
                else:
                    val = random.choice(choices)

        if val is not None:
            db.add(Answer(id=generate_uuid(), response_id=resp.id, question_id=q.id, value=val))

    db.commit()
    return {"id": resp.id, "submitted_at": now}


@router.post("/webhooks/test")
def handle_test_webhook(form_id: str, payload: WebhookTestIn, db: Session = Depends(get_db)):
    get_form_or_404(db, form_id)
    return test_webhook(payload.url)
