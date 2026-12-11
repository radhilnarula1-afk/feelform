import json
import re
from typing import Any

from sqlalchemy.orm import Session

from app.services.ai import _call_groq_json
from app.services.forms import list_forms

KB_CHUNKS: list[dict[str, str]] = [
    {
        "id": "overview",
        "title": "Feelform Overview & Routes",
        "content": (
            "Feelform is an original conversational form builder platform inspired by Typeform. "
            "Creators manage forms in the Workspace at /forms, edit questions in the Builder at /forms/[id]/edit, "
            "and review analytics at /forms/[id]/results. Respondents fill published forms at /f/[slug] without logging in."
        ),
    },
    {
        "id": "question-types",
        "title": "8 Supported Question Types",
        "content": (
            "Feelform supports 8 question types: Short text, Long text, Multiple choice (single or multi-select), "
            "Dropdown, Email, Number (with optional min, max, and integer-only constraints), Yes/No, and Rating "
            "(3 to 10 steps with star or number shapes). Every question supports a Required toggle and optional description."
        ),
    },
    {
        "id": "builder",
        "title": "Drag-and-Drop Builder & Live Preview",
        "content": (
            "The 3-pane Builder lets creators add questions, edit titles and descriptions inline, toggle Required, "
            "configure type-specific settings, duplicate or soft-delete questions, and reorder questions via drag-and-drop "
            "(@dnd-kit). Changes autosave with a live interactive preview and customizable Welcome and Thank-you screens."
        ),
    },
    {
        "id": "respondent",
        "title": "One-Question-at-a-Time Respondent Flow",
        "content": (
            "Published forms at /f/[slug] present one question at a time full-screen with smooth vertical Motion transitions, "
            "a top progress bar, keyboard navigation (Enter to advance, Shift+Enter for newline in long text, Up/Down steppers), "
            "and both client-side and server-side validation. Draft forms return 404 publicly."
        ),
    },
    {
        "id": "results",
        "title": "Results, Analytics & CSV Export",
        "content": (
            "The Results page (/forms/[id]/results) shows total responses, completion rate, per-question summaries "
            "(choice counts and percentages, rating averages and distributions, yes/no splits, numeric min/avg/max, text samples), "
            "a paginated responses table, an individual response drawer, formula-safe CSV export, and Groq AI Response Insights."
        ),
    },
    {
        "id": "placeholders",
        "title": "Coming Soon Features",
        "content": (
            "Logic jumps/conditional branching, webhooks/integrations, custom color themes, and team collaboration "
            "are currently marked as Coming Soon placeholders in Feelform."
        ),
    },
]

_STOPWORDS = {
    "the", "a", "an", "is", "are", "was", "were", "in", "on", "at", "to", "for",
    "of", "and", "or", "with", "how", "what", "does", "do", "can", "i", "you", "me",
}


def _tokenize(text: str) -> set[str]:
    words = set(re.findall(r"[a-z0-9]+", text.lower()))
    return words - _STOPWORDS


def retrieve_context(db: Session, query: str, top_k: int = 4) -> list[dict[str, str]]:
    q_tokens = _tokenize(query)
    scored: list[tuple[int, dict[str, str]]] = []
    for chunk in KB_CHUNKS:
        c_tokens = _tokenize(f"{chunk['title']} {chunk['content']}")
        score = len(q_tokens & c_tokens)
        scored.append((score, chunk))

    scored.sort(key=lambda item: item[0], reverse=True)
    selected = [c for s, c in scored[:top_k] if s > 0] or [c for _, c in scored[:3]]

    # Add live workspace summary from database
    forms = list_forms(db)
    live_summary = ", ".join(
        f"{f.title} ({f.status}, {f.question_count} questions, {f.response_count} responses"
        + (f", link /f/{f.slug}" if f.slug and f.status == "published" else "")
        + ")"
        for f in forms[:6]
    )
    selected.append(
        {
            "id": "live-forms",
            "title": "Current Forms in Database",
            "content": f"Forms currently in Feelform: {live_summary or 'None yet.'}",
        }
    )
    return selected


_RAG_SYSTEM_PROMPT = """You are the official Feelform AI Assistant on the Feelform homepage.
STRICT DOMAIN RULE:
- You MUST ONLY answer questions related to Feelform (its features, question types, form builder, drag-and-drop, publishing, public respondent flow, validation, results/analytics, CSV export, or the live forms in the Feelform database).
- If the user asks about ANYTHING unrelated to Feelform (general trivia, coding help, weather, math, recipes, other companies, personal advice, etc.), you MUST refuse politely and set "in_scope": false.
- Never invent features not present in the retrieved Feelform context.

Return ONLY a valid JSON object:
{
  "in_scope": true,
  "reply": "Clear, helpful 1-3 sentence answer grounded strictly in the provided context."
}
"""


def answer_feelform_question(db: Session, question: str) -> dict[str, Any]:
    chunks = retrieve_context(db, question)
    context_block = "\n\n".join(
        f"[{c['title']}]\n{c['content']}" for c in chunks
    )
    user_prompt = f"Retrieved Feelform Context:\n{context_block}\n\nUser Question: {question.strip()}"
    raw = _call_groq_json(_RAG_SYSTEM_PROMPT, user_prompt)
    in_scope = bool(raw.get("in_scope", True))
    reply = str(raw.get("reply") or "").strip()
    if not in_scope or not reply:
        reply = (
            "I'm the Feelform assistant, so I can only answer questions about Feelform—"
            "such as building forms, question types, publishing links, or viewing results."
        )
    return {
        "reply": reply,
        "in_scope": in_scope,
        "sources": [c["title"] for c in chunks],
    }
