import json
from datetime import datetime, timedelta, timezone

import httpx
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models import Answer, Form, Question, Response, generate_uuid


def _fetch_groq_feedback_samples() -> list[tuple[str, int, str, str | None, str | None]] | None:
    """Use Groq to generate realistic initial feedback responses on first seed, if configured."""
    if not settings.groq_api_key.strip():
        return None
    prompt = (
        "Generate 6 realistic, diverse product feedback responses as JSON: "
        '{"samples": [{"name": "Full Name", "rating": 4, '
        '"choice": "c_builder|c_runner|c_results|c_csv", '
        '"notes": "1 short sentence or null", "email": "email@example.com or null"}]}. '
        "Rating must be integer 1..5."
    )
    try:
        with httpx.Client(timeout=12.0) as client:
            res = client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {settings.groq_api_key.strip()}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": settings.groq_model,
                    "response_format": {"type": "json_object"},
                    "temperature": 0.7,
                    "messages": [{"role": "user", "content": prompt}],
                },
            )
        if res.status_code >= 400:
            return None
        content = res.json()["choices"][0]["message"]["content"]
        items = json.loads(content).get("samples", [])
        valid_choices = {"c_builder", "c_runner", "c_results", "c_csv"}
        out: list[tuple[str, int, str, str | None, str | None]] = []
        for row in items[:6]:
            if not isinstance(row, dict):
                continue
            name = str(row.get("name") or "").strip()
            rating = row.get("rating")
            choice = str(row.get("choice") or "c_runner")
            if not name or not isinstance(rating, int) or not (1 <= rating <= 5):
                continue
            if choice not in valid_choices:
                choice = "c_runner"
            notes = str(row["notes"]).strip() if row.get("notes") else None
            email = str(row["email"]).strip() if row.get("email") and "@" in str(row["email"]) else None
            out.append((name, rating, choice, notes, email))
        return out if len(out) >= 3 else None
    except Exception:
        return None


def seed_if_empty(db: Session) -> bool:
    """Seed realistic demo forms and responses if the database has no forms."""
    existing = db.scalar(select(func.count(Form.id))) or 0
    if existing > 0:
        return False

    now = datetime.now(timezone.utc)

    # 1. Published: Product Feedback (all 8 question types represented across seeded forms)
    f1 = Form(
        id=generate_uuid(),
        title="Product Feedback",
        slug="product-feedback-demo",
        status="published",
        theme={"preset": "plum"},
        settings={
            "welcome": {
                "enabled": True,
                "title": "We'd love your feedback",
                "description": "Takes less than 60 seconds and helps us build a better product.",
            },
            "thankYou": {
                "title": "Thank you for sharing!",
                "description": "Your feedback goes straight to our product team.",
            },
        },
        created_at=now - timedelta(days=10),
        updated_at=now - timedelta(days=1),
        published_at=now - timedelta(days=9),
    )
    db.add(f1)
    db.flush()

    q1_name = Question(
        id=generate_uuid(),
        form_id=f1.id,
        type="short_text",
        title="First, what's your name?",
        description="We like to know who we're chatting with.",
        required=True,
        position=0,
        settings={"placeholder": "Type your name..."},
    )
    q1_rating = Question(
        id=generate_uuid(),
        form_id=f1.id,
        type="rating",
        title="How satisfied are you with Feelform overall?",
        description="1 = Needs work, 5 = Love it",
        required=True,
        position=1,
        settings={"steps": 5, "shape": "star"},
    )
    q1_choice = Question(
        id=generate_uuid(),
        form_id=f1.id,
        type="multiple_choice",
        title="Which feature do you use most?",
        required=True,
        position=2,
        settings={
            "choices": [
                {"id": "c_builder", "label": "Drag-and-drop Builder"},
                {"id": "c_runner", "label": "One-at-a-time Respondent Flow"},
                {"id": "c_results", "label": "Results & Analytics"},
                {"id": "c_csv", "label": "CSV Export"},
            ],
            "allowMultiple": False,
        },
    )
    q1_notes = Question(
        id=generate_uuid(),
        form_id=f1.id,
        type="long_text",
        title="What's one thing we should improve next?",
        description="Optional, but we read every single note.",
        required=False,
        position=3,
        settings={"placeholder": "Share your thoughts..."},
    )
    q1_email = Question(
        id=generate_uuid(),
        form_id=f1.id,
        type="email",
        title="Where can we reach you for follow-up?",
        required=False,
        position=4,
        settings={"placeholder": "name@example.com"},
    )
    db.add_all([q1_name, q1_rating, q1_choice, q1_notes, q1_email])
    db.flush()

    feedback_samples = _fetch_groq_feedback_samples() or [
        ("Aarav Mehta", 5, "c_runner", "Keyboard navigation feels super snappy!", "aarav@example.com"),
        ("Priya Sharma", 4, "c_builder", "Would love custom color themes soon.", "priya@example.com"),
        ("Liam Chen", 5, "c_runner", None, None),
        ("Sofia Alvarez", 4, "c_results", "The summary bars are clean and easy to read.", "sofia@example.com"),
        ("Noah Patel", 3, "c_builder", "Adding a welcome screen toggle helped a lot.", "noah@example.com"),
        ("Maya Lin", 5, "c_csv", "CSV export worked cleanly in Excel.", None),
    ]
    for idx, (name, rating, choice, notes, email) in enumerate(feedback_samples):
        ts = now - timedelta(days=6 - idx, hours=idx * 2)
        resp = Response(
            id=generate_uuid(),
            form_id=f1.id,
            status="completed",
            started_at=ts - timedelta(seconds=45),
            submitted_at=ts,
        )
        db.add(resp)
        db.flush()
        db.add_all(
            [
                Answer(id=generate_uuid(), response_id=resp.id, question_id=q1_name.id, value=name),
                Answer(id=generate_uuid(), response_id=resp.id, question_id=q1_rating.id, value=rating),
                Answer(id=generate_uuid(), response_id=resp.id, question_id=q1_choice.id, value=choice),
            ]
        )
        if notes:
            db.add(Answer(id=generate_uuid(), response_id=resp.id, question_id=q1_notes.id, value=notes))
        if email:
            db.add(Answer(id=generate_uuid(), response_id=resp.id, question_id=q1_email.id, value=email))

    # 2. Published: Event Registration
    f2 = Form(
        id=generate_uuid(),
        title="Event Registration",
        slug="event-registration-demo",
        status="published",
        theme={"preset": "plum"},
        settings={
            "welcome": {"enabled": False, "title": "", "description": ""},
            "thankYou": {
                "title": "You're registered!",
                "description": "We've saved your seat and will email event details shortly.",
            },
        },
        created_at=now - timedelta(days=5),
        updated_at=now - timedelta(hours=12),
        published_at=now - timedelta(days=4),
    )
    db.add(f2)
    db.flush()

    q2_name = Question(
        id=generate_uuid(),
        form_id=f2.id,
        type="short_text",
        title="Full name",
        required=True,
        position=0,
        settings={"placeholder": "Jane Doe"},
    )
    q2_email = Question(
        id=generate_uuid(),
        form_id=f2.id,
        type="email",
        title="Work or student email",
        required=True,
        position=1,
        settings={"placeholder": "jane@company.com"},
    )
    q2_track = Question(
        id=generate_uuid(),
        form_id=f2.id,
        type="dropdown",
        title="Which workshop track are you joining?",
        required=True,
        position=2,
        settings={
            "choices": [
                {"id": "t_ai", "label": "AI & Agents"},
                {"id": "t_web", "label": "Full-Stack Web"},
                {"id": "t_design", "label": "Product Design"},
            ],
            "placeholder": "Select a track",
        },
    )
    q2_diet = Question(
        id=generate_uuid(),
        form_id=f2.id,
        type="yes_no",
        title="Will you be joining us for lunch?",
        required=True,
        position=3,
        settings={},
    )
    q2_guests = Question(
        id=generate_uuid(),
        form_id=f2.id,
        type="number",
        title="How many teammates are coming with you?",
        description="Enter 0 if attending solo.",
        required=True,
        position=4,
        settings={"min": 0, "max": 10, "integerOnly": True, "placeholder": "0"},
    )
    db.add_all([q2_name, q2_email, q2_track, q2_diet, q2_guests])
    db.flush()

    rsvp_samples = [
        ("Rohan Verma", "rohan@example.com", "t_ai", True, 2),
        ("Elena Rostova", "elena@example.com", "t_web", True, 0),
        ("Marcus Reed", "marcus@example.com", "t_design", False, 1),
    ]
    for idx, (name, email, track, lunch, guests) in enumerate(rsvp_samples):
        ts = now - timedelta(days=2 - idx)
        resp = Response(
            id=generate_uuid(),
            form_id=f2.id,
            status="completed",
            started_at=ts - timedelta(seconds=30),
            submitted_at=ts,
        )
        db.add(resp)
        db.flush()
        db.add_all(
            [
                Answer(id=generate_uuid(), response_id=resp.id, question_id=q2_name.id, value=name),
                Answer(id=generate_uuid(), response_id=resp.id, question_id=q2_email.id, value=email),
                Answer(id=generate_uuid(), response_id=resp.id, question_id=q2_track.id, value=track),
                Answer(id=generate_uuid(), response_id=resp.id, question_id=q2_diet.id, value=lunch),
                Answer(id=generate_uuid(), response_id=resp.id, question_id=q2_guests.id, value=guests),
            ]
        )

    # 3. Draft: Quick Customer Pulse
    f3 = Form(
        id=generate_uuid(),
        title="Onboarding Check-in (Draft)",
        slug=None,
        status="draft",
        theme={"preset": "plum"},
        settings={
            "welcome": {"enabled": False, "title": "", "description": ""},
            "thankYou": {
                "title": "Thanks!",
                "description": "We appreciate your time.",
            },
        },
        created_at=now - timedelta(hours=6),
        updated_at=now - timedelta(hours=2),
        published_at=None,
    )
    db.add(f3)
    db.flush()
    db.add(
        Question(
            id=generate_uuid(),
            form_id=f3.id,
            type="yes_no",
            title="Did you find what you needed today?",
            required=True,
            position=0,
            settings={},
        )
    )

    db.commit()
    return True
