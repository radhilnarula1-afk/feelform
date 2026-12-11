from datetime import datetime, timezone

from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.db.session import get_db
from app.errors import AppError
from app.models import Answer, Form, Response, generate_uuid
from app.schemas import PublicFormOut, QuestionOut, SubmitResponseIn, SubmitResponseOut
from app.services.forms import get_live_questions
from app.services.validation import validate_submission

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


@router.get("/{slug}", response_model=PublicFormOut)
def handle_get_public_form(slug: str, db: Session = Depends(get_db)):
    form = _get_published_form_or_404(db, slug)
    return PublicFormOut(
        slug=form.slug or slug,
        title=form.title,
        theme=form.theme or {},
        settings=form.settings or {},
        questions=[QuestionOut.model_validate(q) for q in get_live_questions(form)],
    )


@router.post(
    "/{slug}/responses",
    response_model=SubmitResponseOut,
    status_code=status.HTTP_201_CREATED,
)
def handle_submit_response(
    slug: str, payload: SubmitResponseIn, db: Session = Depends(get_db)
):
    form = _get_published_form_or_404(db, slug)
    live_questions = get_live_questions(form)
    cleaned_answers, errors = validate_submission(live_questions, payload.answers)
    if errors:
        raise AppError(
            "VALIDATION_ERROR",
            "Some answers are invalid",
            status_code=422,
            fields=errors,
        )

    now = datetime.now(timezone.utc)
    resp = Response(
        id=generate_uuid(),
        form_id=form.id,
        status="completed",
        started_at=now,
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
    return SubmitResponseOut(id=resp.id, submitted_at=now)
