from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas import QuestionCreateIn, QuestionOrderIn, QuestionOut, QuestionUpdateIn
from app.services.forms import (
    add_question,
    delete_question,
    duplicate_question,
    reorder_questions,
    update_question,
)

router = APIRouter(prefix="/forms/{form_id}/questions", tags=["questions"])


@router.post("", response_model=QuestionOut, status_code=status.HTTP_201_CREATED)
def handle_add_question(
    form_id: str, payload: QuestionCreateIn, db: Session = Depends(get_db)
):
    return QuestionOut.model_validate(add_question(db, form_id, payload))


@router.put("/order")
def handle_reorder_questions(
    form_id: str, payload: QuestionOrderIn, db: Session = Depends(get_db)
):
    ordered = reorder_questions(db, form_id, payload.ordered_ids)
    return {"ordered_ids": ordered}


@router.patch("/{question_id}", response_model=QuestionOut)
def handle_update_question(
    form_id: str,
    question_id: str,
    payload: QuestionUpdateIn,
    db: Session = Depends(get_db),
):
    return QuestionOut.model_validate(update_question(db, form_id, question_id, payload))


@router.delete("/{question_id}", status_code=status.HTTP_204_NO_CONTENT)
def handle_delete_question(
    form_id: str, question_id: str, db: Session = Depends(get_db)
):
    delete_question(db, form_id, question_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post(
    "/{question_id}/duplicate",
    response_model=QuestionOut,
    status_code=status.HTTP_201_CREATED,
)
def handle_duplicate_question(
    form_id: str, question_id: str, db: Session = Depends(get_db)
):
    return QuestionOut.model_validate(duplicate_question(db, form_id, question_id))
