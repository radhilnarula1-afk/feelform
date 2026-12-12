from datetime import datetime, timezone

from fastapi import APIRouter, Depends, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.db.session import get_db
from app.errors import AppError
from app.models import Answer, Form, Response, generate_uuid
from app.schemas import PublicEventIn, PublicFormOut, QuestionOut, SubmitResponseIn, SubmitResponseOut
from app.services.forms import get_live_questions
from app.services.validation import validate_submission
from app.services.webhooks import dispatch_webhooks

router = APIRouter(prefix="/public/forms", tags=["public"])


def _get_published_form_or_404(db: Session, slug: str) -> Form:
    form = db.scalar(
        select(Form)
        .options(selectinload(Form.questions))
        .where(Form.slug == slug, Form.status == "published")
    )
    if not form:
        raise AppError("NOT_FOUND", "Form not found", status_code=404)
    return form


def _ensure_form_open(db: Session, form: Form) -> None:
    access = (form.settings or {}).get("access") or {}
    closed_msg = str(access.get("closedMessage") or "This form is no longer accepting responses.")

    if access.get("isOpen") is False:
        raise AppError("FORM_CLOSED", closed_msg, status_code=403)

    close_at_raw = access.get("closeAt")
    if isinstance(close_at_raw, str) and close_at_raw.strip():
        try:
            close_dt = datetime.fromisoformat(close_at_raw.replace("Z", "+00:00"))
            if close_dt.tzinfo is None:
                close_dt = close_dt.replace(tzinfo=timezone.utc)
            if datetime.now(timezone.utc) >= close_dt:
                raise AppError("FORM_CLOSED", closed_msg, status_code=403)
        except ValueError:
            pass

    limit = access.get("responseLimit")
    if isinstance(limit, int) and limit > 0:
        count = db.scalar(select(func.count(Response.id)).where(Response.form_id == form.id)) or 0
        if count >= limit:
            raise AppError("FORM_CLOSED", closed_msg, status_code=403)


@router.get("/{slug}", response_model=PublicFormOut)
def handle_get_public_form(slug: str, db: Session = Depends(get_db)):
    form = _get_published_form_or_404(db, slug)
    _ensure_form_open(db, form)
    return PublicFormOut(
        slug=form.slug or slug,
        title=form.title,
        theme=form.theme or {},
        settings=form.settings or {},
        questions=[QuestionOut.model_validate(q) for q in get_live_questions(form)],
    )


@router.post("/{slug}/events")
def handle_track_public_event(
    slug: str, payload: PublicEventIn, db: Session = Depends(get_db)
):
    form = _get_published_form_or_404(db, slug)
    settings_copy = dict(form.settings or {})
    analytics = dict(settings_copy.get("analytics") or {})
    key = "views" if payload.event == "view" else "starts"
    analytics[key] = int(analytics.get(key, 0) or 0) + 1
    settings_copy["analytics"] = analytics
    form.settings = settings_copy
    db.commit()
    return {"ok": True}


@router.post(
    "/{slug}/responses",
    response_model=SubmitResponseOut,
    status_code=status.HTTP_201_CREATED,
)
def handle_submit_response(
    slug: str, payload: SubmitResponseIn, db: Session = Depends(get_db)
):
    form = _get_published_form_or_404(db, slug)
    _ensure_form_open(db, form)
    live_questions = get_live_questions(form)
    cleaned_answers, errors = validate_submission(
        live_questions, payload.answers, payload.visited_question_ids
    )
    if errors:
        raise AppError(
            "VALIDATION_ERROR",
            "Some answers are invalid",
            status_code=422,
            fields=errors,
        )

    now = datetime.now(timezone.utc)
    started = payload.started_at or now
    resp = Response(
        id=generate_uuid(),
        form_id=form.id,
        status="completed",
        started_at=started,
        submitted_at=now,
    )
    db.add(resp)
    db.flush()

    for qid, val in cleaned_answers.items():
        db.add(
            Answer(
                id=generate_uuid(),
                response_id=resp.id,
                question_id=qid,
                value=val,
            )
        )

    db.commit()

    dispatch_webhooks(
        form.settings,
        {
            "event": "form_response",
            "form_id": form.id,
            "slug": form.slug,
            "response_id": resp.id,
            "submitted_at": now.isoformat(),
            "hidden_fields": payload.hidden_fields,
            "answers": cleaned_answers,
        },
    )

    return SubmitResponseOut(id=resp.id, submitted_at=now)
