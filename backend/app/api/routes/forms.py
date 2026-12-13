from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Answer, Question
from app.models import Response as FormResponse
from app.schemas import (
    FormCreateIn,
    FormDetailOut,
    FormSummaryOut,
    FormUpdateIn,
    PublishOut,
    QuestionOut,
)
from app.services.forms import (
    create_form,
    duplicate_form,
    get_form_or_404,
    get_live_questions,
    list_forms,
    publish_form,
    unpublish_form,
)

router = APIRouter(prefix="/forms", tags=["forms"])


def _to_form_detail(form) -> FormDetailOut:
    return FormDetailOut(
        id=form.id,
        title=form.title,
        slug=form.slug,
        status=form.status,
        theme=form.theme or {},
        settings=form.settings or {},
        questions=[QuestionOut.model_validate(q) for q in get_live_questions(form)],
        created_at=form.created_at,
        updated_at=form.updated_at,
        published_at=form.published_at,
    )


@router.get("", response_model=list[FormSummaryOut])
def handle_list_forms(db: Session = Depends(get_db)):
    return list_forms(db)


@router.post("", response_model=FormDetailOut, status_code=status.HTTP_201_CREATED)
def handle_create_form(payload: FormCreateIn, db: Session = Depends(get_db)):
    form = create_form(db, payload.title)
    return _to_form_detail(form)


@router.get("/{form_id}", response_model=FormDetailOut)
def handle_get_form(form_id: str, db: Session = Depends(get_db)):
    form = get_form_or_404(db, form_id)
    return _to_form_detail(form)


@router.patch("/{form_id}", response_model=FormDetailOut)
def handle_update_form(form_id: str, payload: FormUpdateIn, db: Session = Depends(get_db)):
    form = get_form_or_404(db, form_id)
    if payload.title is not None:
        form.title = payload.title
    if payload.theme is not None:
        form.theme = payload.theme
    if payload.settings is not None:
        form.settings = payload.settings
    db.commit()
    db.refresh(form)
    return _to_form_detail(get_form_or_404(db, form_id))


@router.post("/{form_id}/duplicate", response_model=FormDetailOut, status_code=status.HTTP_201_CREATED)
def handle_duplicate_form(form_id: str, db: Session = Depends(get_db)):
    copy = duplicate_form(db, form_id)
    return _to_form_detail(copy)


@router.delete("/{form_id}", status_code=status.HTTP_204_NO_CONTENT)
def handle_delete_form(form_id: str, db: Session = Depends(get_db)):
    form = get_form_or_404(db, form_id)
    response_ids = [
        row[0]
        for row in db.query(FormResponse.id).filter(FormResponse.form_id == form_id).all()
    ]
    if response_ids:
        db.query(Answer).filter(Answer.response_id.in_(response_ids)).delete(
            synchronize_session=False
        )
        db.query(FormResponse).filter(FormResponse.form_id == form_id).delete(
            synchronize_session=False
        )
    db.query(Question).filter(Question.form_id == form_id).delete(
        synchronize_session=False
    )
    db.delete(form)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{form_id}/publish", response_model=PublishOut)
def handle_publish_form(form_id: str, db: Session = Depends(get_db)):
    return publish_form(db, form_id)


@router.post("/{form_id}/unpublish", response_model=FormDetailOut)
def handle_unpublish_form(form_id: str, db: Session = Depends(get_db)):
    unpublish_form(db, form_id)
    return _to_form_detail(get_form_or_404(db, form_id))
