import csv
import io
from collections import Counter
from typing import Any, Iterator

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.errors import AppError
from app.models import Answer, Form, Question, Response
from app.services.forms import get_form_or_404


def _format_answer_display(question: Question, value: Any) -> str:
    if value is None:
        return ""
    if question.type == "yes_no":
        return "Yes" if value is True else "No"
    if question.type == "legal":
        settings = question.settings or {}
        return str(settings.get("acceptLabel") or "Accepted") if value is True else str(settings.get("declineLabel") or "Declined")
    if question.type == "file_upload" and isinstance(value, dict):
        fname = str(value.get("fileName") or "Uploaded file")
        extracted = str(value.get("extractedText") or "").strip()
        return f"{fname} — {extracted}" if extracted else fname
    if question.type in ("multiple_choice", "dropdown"):
        choice_map = {
            c["id"]: c["label"]
            for c in (question.settings or {}).get("choices", [])
            if isinstance(c, dict)
        }
        if isinstance(value, list):
            return "; ".join(choice_map.get(v, f"{v} (removed)") for v in value)
        return choice_map.get(str(value), f"{value} (removed)")
    return str(value)


def _safe_csv_cell(val: str) -> str:
    if val and val[0] in ("=", "+", "-", "@"):
        return f"'{val}"
    return val


def list_responses(db: Session, form_id: str, page: int, page_size: int) -> dict[str, Any]:
    form = get_form_or_404(db, form_id)
    total = db.scalar(
        select(func.count(Response.id)).where(Response.form_id == form.id)
    ) or 0

    rows = db.scalars(
        select(Response)
        .options(selectinload(Response.answers))
        .where(Response.form_id == form.id)
        .order_by(Response.submitted_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    q_map = {q.id: q for q in form.questions}
    items = []
    for resp in rows:
        preview: dict[str, str] = {}
        for ans in resp.answers:
            q = q_map.get(ans.question_id)
            if q:
                preview[q.id] = _format_answer_display(q, ans.value)
        items.append(
            {
                "id": resp.id,
                "status": resp.status,
                "started_at": resp.started_at,
                "submitted_at": resp.submitted_at,
                "answer_count": len(resp.answers),
                "preview": preview,
            }
        )

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
    }


def get_response_detail(db: Session, form_id: str, response_id: str) -> dict[str, Any]:
    form = get_form_or_404(db, form_id)
    resp = db.scalar(
        select(Response)
        .options(selectinload(Response.answers))
        .where(Response.id == response_id, Response.form_id == form.id)
    )
    if not resp:
        raise AppError("NOT_FOUND", "Response not found", status_code=404)

    q_map = {q.id: q for q in form.questions}
    ans_map = {a.question_id: a.value for a in resp.answers}

    ordered_questions = sorted(form.questions, key=lambda q: (q.deleted_at is not None, q.position))
    answers_out = []
    for q in ordered_questions:
        if q.deleted_at is not None and q.id not in ans_map:
            continue
        raw_val = ans_map.get(q.id)
        answers_out.append(
            {
                "question_id": q.id,
                "question_title": q.title,
                "question_type": q.type,
                "deleted": q.deleted_at is not None,
                "value": raw_val,
                "display_value": _format_answer_display(q, raw_val),
            }
        )

    return {
        "id": resp.id,
        "form_id": resp.form_id,
        "status": resp.status,
        "started_at": resp.started_at,
        "submitted_at": resp.submitted_at,
        "answers": answers_out,
    }


def compute_stats(db: Session, form_id: str) -> dict[str, Any]:
    form = get_form_or_404(db, form_id)
    total_responses = db.scalar(
        select(func.count(Response.id)).where(Response.form_id == form.id)
    ) or 0
    completed = db.scalar(
        select(func.count(Response.id)).where(
            Response.form_id == form.id, Response.status == "completed"
        )
    ) or 0

    all_answers = db.scalars(
        select(Answer)
        .join(Response, Answer.response_id == Response.id)
        .where(Response.form_id == form.id)
    ).all()

    by_question: dict[str, list[Any]] = {}
    for ans in all_answers:
        by_question.setdefault(ans.question_id, []).append(ans.value)

    ordered_questions = sorted(form.questions, key=lambda q: (q.deleted_at is not None, q.position))
    question_stats = []

    for q in ordered_questions:
        vals = by_question.get(q.id, [])
        if q.deleted_at is not None and not vals:
            continue

        base: dict[str, Any] = {
            "question_id": q.id,
            "title": q.title,
            "type": q.type,
            "deleted": q.deleted_at is not None,
            "answered": len(vals),
        }

        if q.type in ("multiple_choice", "dropdown"):
            choices = (q.settings or {}).get("choices", [])
            counts_counter: Counter[str] = Counter()
            for v in vals:
                if isinstance(v, list):
                    for item in v:
                        counts_counter[str(item)] += 1
                elif v is not None:
                    counts_counter[str(v)] += 1

            denom = len(vals) or 1
            counts_list = [
                {
                    "choice_id": c["id"],
                    "label": c["label"],
                    "count": counts_counter.get(c["id"], 0),
                    "percent": round(counts_counter.get(c["id"], 0) / denom, 3) if vals else 0.0,
                }
                for c in choices
                if isinstance(c, dict)
            ]
            known_ids = {c["id"] for c in choices if isinstance(c, dict)}
            for cid, cnt in counts_counter.items():
                if cid not in known_ids:
                    counts_list.append(
                        {
                            "choice_id": cid,
                            "label": "(removed option)",
                            "count": cnt,
                            "percent": round(cnt / denom, 3) if vals else 0.0,
                        }
                    )
            base["counts"] = counts_list

        elif q.type == "rating":
            steps = (q.settings or {}).get("steps", 5)
            dist = {str(i): 0 for i in range(1, steps + 1)}
            nums = [v for v in vals if isinstance(v, int) and not isinstance(v, bool)]
            for n in nums:
                key = str(n)
                dist[key] = dist.get(key, 0) + 1
            base["average"] = round(sum(nums) / len(nums), 2) if nums else None
            base["distribution"] = dist

        elif q.type == "opinion_scale":
            steps = (q.settings or {}).get("steps", 10)
            start = 0 if (q.settings or {}).get("startAtZero") else 1
            dist = {str(i): 0 for i in range(start, start + steps)}
            nums = [v for v in vals if isinstance(v, int) and not isinstance(v, bool)]
            for n in nums:
                key = str(n)
                dist[key] = dist.get(key, 0) + 1
            base["average"] = round(sum(nums) / len(nums), 2) if nums else None
            base["distribution"] = dist

        elif q.type == "nps":
            dist = {str(i): 0 for i in range(0, 11)}
            nums = [v for v in vals if isinstance(v, int) and not isinstance(v, bool)]
            for n in nums:
                key = str(n)
                dist[key] = dist.get(key, 0) + 1
            base["average"] = round(sum(nums) / len(nums), 2) if nums else None
            base["distribution"] = dist
            if nums:
                promoters = sum(1 for n in nums if n >= 9)
                detractors = sum(1 for n in nums if n <= 6)
                base["nps_score"] = round(((promoters - detractors) / len(nums)) * 100)
            else:
                base["nps_score"] = None

        elif q.type in ("yes_no", "legal"):
            yes_cnt = sum(1 for v in vals if v is True)
            no_cnt = sum(1 for v in vals if v is False)
            base["yes"] = yes_cnt
            base["no"] = no_cnt

        elif q.type == "number":
            nums = [v for v in vals if isinstance(v, (int, float)) and not isinstance(v, bool)]
            base["min"] = min(nums) if nums else None
            base["max"] = max(nums) if nums else None
            base["average"] = round(sum(nums) / len(nums), 2) if nums else None

        elif q.type == "file_upload":
            samples = [
                _format_answer_display(q, v)
                for v in vals
                if isinstance(v, dict) and v.get("fileName")
            ][:5]
            base["samples"] = samples

        else:
            samples = [str(v) for v in vals if v is not None][:5]
            base["samples"] = samples

        question_stats.append(base)

    analytics = (form.settings or {}).get("analytics") or {}
    views = int(analytics.get("views", 0) or 0)
    starts = int(analytics.get("starts", 0) or 0)

    durations = []
    resp_rows = db.scalars(
        select(Response).where(Response.form_id == form.id, Response.submitted_at.is_not(None))
    ).all()
    for r in resp_rows:
        if r.started_at and r.submitted_at:
            diff = (r.submitted_at - r.started_at).total_seconds()
            if 0 <= diff <= 3600:
                durations.append(diff)
    avg_seconds = round(sum(durations) / len(durations), 1) if durations else None

    return {
        "total_responses": total_responses,
        "completed": completed,
        "completion_rate": round(completed / total_responses, 3) if total_responses else 0.0,
        "views": max(views, total_responses),
        "starts": max(starts, total_responses),
        "avg_completion_seconds": avg_seconds,
        "questions": question_stats,
    }


def stream_responses_csv(db: Session, form_id: str) -> Iterator[str]:
    form = get_form_or_404(db, form_id)
    questions = sorted(form.questions, key=lambda q: (q.deleted_at is not None, q.position))
    rows = db.scalars(
        select(Response)
        .options(selectinload(Response.answers))
        .where(Response.form_id == form.id)
        .order_by(Response.submitted_at.desc())
    ).all()

    buf = io.StringIO()
    writer = csv.writer(buf)

    headers = ["Response ID", "Submitted At"] + [
        _safe_csv_cell(f"{q.title} (deleted)" if q.deleted_at is not None else q.title)
        for q in questions
    ]
    writer.writerow(headers)
    yield buf.getvalue()
    buf.seek(0)
    buf.truncate(0)

    for resp in rows:
        ans_map = {a.question_id: a.value for a in resp.answers}
        row = [
            resp.id,
            resp.submitted_at.isoformat() if resp.submitted_at else "",
        ]
        for q in questions:
            display = _format_answer_display(q, ans_map.get(q.id))
            row.append(_safe_csv_cell(display))
        writer.writerow(row)
        yield buf.getvalue()
        buf.seek(0)
        buf.truncate(0)
