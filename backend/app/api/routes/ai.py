from fastapi import APIRouter, Depends, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.api.routes.forms import _to_form_detail
from app.db.session import get_db
from app.schemas import FormDetailOut
from app.services.ai import (
    apply_ai_edit_to_form,
    extract_file_with_groq,
    generate_form_from_prompt,
    generate_form_insights,
    generate_image_with_cloudflare,
    restore_form_snapshot,
    transcribe_audio_with_groq,
)
from app.services.rag import answer_feelform_question

router = APIRouter(tags=["ai"])


class GenerateFormIn(BaseModel):
    prompt: str = Field(min_length=5, max_length=1000)


class AssistantQueryIn(BaseModel):
    question: str = Field(min_length=2, max_length=500)


class AiEditIn(BaseModel):
    instruction: str = Field(min_length=2, max_length=1500)


class RestoreSnapshotIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    questions: list[dict]


class GenerateImageIn(BaseModel):
    prompt: str = Field(min_length=3, max_length=600)


class TranscribeAudioIn(BaseModel):
    audio_base64: str = Field(min_length=16)
    mime_type: str = Field(default="audio/webm", max_length=80)


class ExtractFileIn(BaseModel):
    file_name: str = Field(min_length=1, max_length=255)
    mime_type: str = Field(default="application/octet-stream", max_length=120)
    file_base64: str = Field(min_length=4)


@router.post("/ai/generate-form", response_model=FormDetailOut, status_code=status.HTTP_201_CREATED)
def handle_generate_form(payload: GenerateFormIn, db: Session = Depends(get_db)):
    form = generate_form_from_prompt(db, payload.prompt)
    return _to_form_detail(form)


@router.post("/ai/assistant")
def handle_assistant_query(payload: AssistantQueryIn, db: Session = Depends(get_db)):
    return answer_feelform_question(db, payload.question)


@router.post("/forms/{form_id}/ai-insights")
def handle_form_insights(form_id: str, db: Session = Depends(get_db)):
    return generate_form_insights(db, form_id)


@router.post("/forms/{form_id}/ai-edit")
def handle_form_ai_edit(form_id: str, payload: AiEditIn, db: Session = Depends(get_db)):
    result = apply_ai_edit_to_form(db, form_id, payload.instruction)
    return {
        "form": _to_form_detail(result["form"]),
        "summary": result["summary"],
        "steps_completed": result["steps_completed"],
    }


@router.post("/forms/{form_id}/ai-restore", response_model=FormDetailOut)
def handle_form_ai_restore(
    form_id: str, payload: RestoreSnapshotIn, db: Session = Depends(get_db)
):
    form = restore_form_snapshot(db, form_id, payload.title, payload.questions)
    return _to_form_detail(form)


@router.post("/ai/generate-image")
def handle_generate_image(payload: GenerateImageIn):
    return generate_image_with_cloudflare(payload.prompt)


@router.post("/ai/transcribe")
def handle_transcribe_audio(payload: TranscribeAudioIn):
    return transcribe_audio_with_groq(payload.audio_base64, payload.mime_type)


@router.post("/ai/extract-file")
def handle_extract_file(payload: ExtractFileIn):
    return extract_file_with_groq(
        payload.file_name, payload.mime_type, payload.file_base64
    )
