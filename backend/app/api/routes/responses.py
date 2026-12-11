from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.services.stats import (
    compute_stats,
    get_response_detail,
    list_responses,
    stream_responses_csv,
)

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
