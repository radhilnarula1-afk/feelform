from fastapi import APIRouter, Depends, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.api.routes.forms import _to_form_detail
from app.db.session import get_db
from app.schemas import FormDetailOut
from app.services.ai import generate_form_from_prompt, generate_form_insights

router = APIRouter(tags=["ai"])


class GenerateFormIn(BaseModel):
    prompt: str = Field(min_length=5, max_length=1000)


@router.post("/ai/generate-form", response_model=FormDetailOut, status_code=status.HTTP_201_CREATED)
def handle_generate_form(payload: GenerateFormIn, db: Session = Depends(get_db)):
    form = generate_form_from_prompt(db, payload.prompt)
    return _to_form_detail(form)


@router.post("/forms/{form_id}/ai-insights")
def handle_form_insights(form_id: str, db: Session = Depends(get_db)):
    return generate_form_insights(db, form_id)
