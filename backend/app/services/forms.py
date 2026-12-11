import re
import secrets
from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.core.config import settings
from app.errors import AppError
from app.models import Form, Question, Response, generate_uuid
from app.schemas import FormSummaryOut, QuestionCreateIn, QuestionUpdateIn, _validate_question_settings


def _slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug[:40] or "form"


def get_form_or_404(db: Session, form_id: str) -> Form:
    form = db.scalar(
        select(Form)
        .options(selectinload(Form.questions))
        .where(Form.id == form_id)
    )
    if not form:
        raise AppError("NOT_FOUND", "Form not found", status_code=404)
    return form


def get_live_questions(form: Form) -> list[Question]:
    return sorted(
        [q for q in form.questions if q.deleted_at is None],
        key=lambda q: q.position,
    )


def list_forms(db: Session) -> list[FormSummaryOut]:
    forms = db.scalars(select(Form).order_by(Form.updated_at.desc())).all()
    q_counts = dict(
        db.execute(
            select(Question.form_id, func.count(Question.id))
            .where(Question.deleted_at.is_(None))
            .group_by(Question.form_id)
        ).all()
    )
    r_counts = dict(
        db.execute(
            select(Response.form_id, func.count(Response.id)).group_by(Response.form_id)
        ).all()
    )
    return [
        FormSummaryOut(
            id=f.id,
            title=f.title,
            slug=f.slug,
            status=f.status,
            question_count=q_counts.get(f.id, 0),
            response_count=r_counts.get(f.id, 0),
            created_at=f.created_at,
            updated_at=f.updated_at,
            published_at=f.published_at,
        )
        for f in forms
    ]


def create_form(db: Session, title: str) -> Form:
    form = Form(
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
    db.commit()
    db.refresh(form)
    return form


def duplicate_form(db: Session, form_id: str) -> Form:
    source = get_form_or_404(db, form_id)
    copy_form = Form(
        title=f"{source.title} (Copy)"[:200],
        slug=None,
        status="draft",
        theme=dict(source.theme or {}),
        settings=dict(source.settings or {}),
    )
    db.add(copy_form)
    db.flush()

    for idx, q in enumerate(get_live_questions(source)):
        db.add(
            Question(
                id=generate_uuid(),
                form_id=copy_form.id,
                type=q.type,
                title=q.title,
                description=q.description,
                required=q.required,
                position=idx,
                settings=dict(q.settings or {}),
            )
        )

    db.commit()
    return get_form_or_404(db, copy_form.id)


def publish_form(db: Session, form_id: str) -> dict[str, str]:
    form = get_form_or_404(db, form_id)
    live = get_live_questions(form)
    if not live:
        raise AppError(
            "NOT_PUBLISHABLE",
            "Add at least one question before publishing",
            status_code=422,
        )
    for q in live:
        if not q.title.strip():
            raise AppError(
                "NOT_PUBLISHABLE",
                "All questions must have a title before publishing",
                status_code=422,
                fields={q.id: "Question title cannot be empty"},
            )

    if not form.slug:
        base = _slugify(form.title)
        for _ in range(5):
            candidate = f"{base}-{secrets.token_urlsafe(4)}"
            form.slug = candidate
            try:
                db.flush()
                break
            except IntegrityError:
                db.rollback()
                form = get_form_or_404(db, form_id)
                form.slug = None
        if not form.slug:
            raise AppError("CONFLICT", "Could not generate unique slug", status_code=409)

    form.status = "published"
    form.published_at = datetime.now(timezone.utc)
    db.commit()

    base_url = settings.public_base_url.rstrip("/")
    return {
        "status": form.status,
        "slug": form.slug,
        "public_url": f"{base_url}/f/{form.slug}",
    }


def unpublish_form(db: Session, form_id: str) -> Form:
    form = get_form_or_404(db, form_id)
    form.status = "draft"
    db.commit()
    db.refresh(form)
    return form


def add_question(db: Session, form_id: str, payload: QuestionCreateIn) -> Question:
    form = get_form_or_404(db, form_id)
    live = get_live_questions(form)
    q = Question(
        id=payload.id or generate_uuid(),
        form_id=form.id,
        type=payload.type,
        title=payload.title,
        description=payload.description,
        required=payload.required,
        position=len(live),
        settings=payload.settings,
    )
    db.add(q)
    form.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(q)
    return q


def update_question(
    db: Session, form_id: str, question_id: str, payload: QuestionUpdateIn
) -> Question:
    form = get_form_or_404(db, form_id)
    q = next(
        (item for item in form.questions if item.id == question_id and item.deleted_at is None),
        None,
    )
    if not q:
        raise AppError("NOT_FOUND", "Question not found", status_code=404)

    if payload.title is not None:
        q.title = payload.title
    if payload.description is not None:
        q.description = payload.description
    if payload.required is not None:
        q.required = payload.required
    if payload.settings is not None:
        try:
            q.settings = _validate_question_settings(q.type, payload.settings)  # type: ignore[arg-type]
        except ValueError as exc:
            raise AppError("VALIDATION_ERROR", str(exc), status_code=422) from exc

    form.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(q)
    return q


def delete_question(db: Session, form_id: str, question_id: str) -> None:
    form = get_form_or_404(db, form_id)
    target = next(
        (item for item in form.questions if item.id == question_id and item.deleted_at is None),
        None,
    )
    if not target:
        raise AppError("NOT_FOUND", "Question not found", status_code=404)

    target.deleted_at = datetime.now(timezone.utc)
    remaining = [q for q in get_live_questions(form) if q.id != question_id]
    for idx, q in enumerate(remaining):
        q.position = idx

    form.updated_at = datetime.now(timezone.utc)
    db.commit()


def duplicate_question(db: Session, form_id: str, question_id: str) -> Question:
    form = get_form_or_404(db, form_id)
    live = get_live_questions(form)
    idx = next((i for i, q in enumerate(live) if q.id == question_id), None)
    if idx is None:
        raise AppError("NOT_FOUND", "Question not found", status_code=404)

    src = live[idx]
    clone = Question(
        id=generate_uuid(),
        form_id=form.id,
        type=src.type,
        title=f"{src.title} (Copy)"[:500] if src.title else "Untitled question (Copy)",
        description=src.description,
        required=src.required,
        position=idx + 1,
        settings=dict(src.settings or {}),
    )
    db.add(clone)

    new_order = live[: idx + 1] + [clone] + live[idx + 1 :]
    for pos, q in enumerate(new_order):
        q.position = pos

    form.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(clone)
    return clone


def reorder_questions(db: Session, form_id: str, ordered_ids: list[str]) -> list[str]:
    form = get_form_or_404(db, form_id)
    live = get_live_questions(form)
    live_ids = {q.id for q in live}
    if len(ordered_ids) != len(live_ids) or set(ordered_ids) != live_ids:
        raise AppError(
            "VALIDATION_ERROR",
            "ordered_ids must match the exact set of live question IDs",
            status_code=422,
        )

    q_map = {q.id: q for q in live}
    for pos, qid in enumerate(ordered_ids):
        q_map[qid].position = pos

    form.updated_at = datetime.now(timezone.utc)
    db.commit()
    return ordered_ids
