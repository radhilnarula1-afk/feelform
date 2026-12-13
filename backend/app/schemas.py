from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

QuestionType = Literal[
    "short_text",
    "long_text",
    "multiple_choice",
    "dropdown",
    "email",
    "number",
    "yes_no",
    "rating",
    "opinion_scale",
    "nps",
    "statement",
    "date",
    "phone",
    "website",
    "legal",
    "file_upload",
]


def _validate_question_settings(q_type: QuestionType, settings: dict[str, Any]) -> dict[str, Any]:
    if q_type in ("multiple_choice", "dropdown"):
        choices = settings.get("choices")
        if not isinstance(choices, list) or len(choices) == 0:
            raise ValueError("Choice questions require at least one option")
        cleaned_choices = []
        seen_ids: set[str] = set()
        for idx, c in enumerate(choices):
            if not isinstance(c, dict):
                raise ValueError("Each choice must be an object")
            cid = str(c.get("id") or f"c{idx + 1}").strip()
            label = str(c.get("label") or "").strip()
            if not cid or cid in seen_ids:
                raise ValueError("Choice IDs must be unique and non-empty")
            if not label:
                raise ValueError("Choice labels cannot be empty")
            seen_ids.add(cid)
            cleaned_choices.append({"id": cid, "label": label})
        if q_type == "multiple_choice":
            return {
                "choices": cleaned_choices,
                "allowMultiple": bool(settings.get("allowMultiple", False)),
            }
        return {
            "choices": cleaned_choices,
            "placeholder": str(settings.get("placeholder") or "Select an option"),
        }

    if q_type == "rating":
        steps = settings.get("steps", 5)
        if isinstance(steps, bool) or not isinstance(steps, int) or not (3 <= steps <= 10):
            raise ValueError("Rating steps must be an integer between 3 and 10")
        shape = settings.get("shape", "star")
        if shape not in ("star", "number"):
            raise ValueError("Rating shape must be 'star' or 'number'")
        return {"steps": steps, "shape": shape}

    if q_type == "number":
        min_val = settings.get("min")
        max_val = settings.get("max")
        if min_val is not None and (isinstance(min_val, bool) or not isinstance(min_val, (int, float))):
            raise ValueError("min must be a number")
        if max_val is not None and (isinstance(max_val, bool) or not isinstance(max_val, (int, float))):
            raise ValueError("max must be a number")
        if min_val is not None and max_val is not None and min_val > max_val:
            raise ValueError("min cannot be greater than max")
        return {
            "min": min_val,
            "max": max_val,
            "integerOnly": bool(settings.get("integerOnly", False)),
            "placeholder": str(settings.get("placeholder") or "Type a number..."),
        }

    if q_type in ("short_text", "long_text"):
        max_len = settings.get("maxLength")
        if max_len is not None and (isinstance(max_len, bool) or not isinstance(max_len, int) or max_len < 1):
            raise ValueError("maxLength must be a positive integer")
        out: dict[str, Any] = {
            "placeholder": str(settings.get("placeholder") or "Type your answer here..."),
        }
        if max_len is not None:
            out["maxLength"] = max_len
        regex_pattern = settings.get("regexPattern")
        if isinstance(regex_pattern, str) and regex_pattern.strip():
            out["regexPattern"] = regex_pattern.strip()
            if isinstance(settings.get("regexMessage"), str) and settings["regexMessage"].strip():
                out["regexMessage"] = settings["regexMessage"].strip()
        return out

    if q_type == "email":
        return {"placeholder": str(settings.get("placeholder") or "name@example.com")}

    if q_type == "opinion_scale":
        steps = settings.get("steps", 10)
        if isinstance(steps, bool) or not isinstance(steps, int) or not (5 <= steps <= 11):
            raise ValueError("Opinion scale steps must be between 5 and 11")
        return {
            "steps": steps,
            "startAtZero": bool(settings.get("startAtZero", False)),
            "leftLabel": str(settings.get("leftLabel") or "Not likely"),
            "centerLabel": str(settings.get("centerLabel") or ""),
            "rightLabel": str(settings.get("rightLabel") or "Very likely"),
        }

    if q_type == "nps":
        return {
            "leftLabel": str(settings.get("leftLabel") or "Not at all likely"),
            "rightLabel": str(settings.get("rightLabel") or "Extremely likely"),
        }

    if q_type == "statement":
        return {
            "buttonText": str(settings.get("buttonText") or "Continue"),
        }

    if q_type == "date":
        return {"placeholder": str(settings.get("placeholder") or "YYYY-MM-DD")}

    if q_type == "phone":
        return {"placeholder": str(settings.get("placeholder") or "+1 (555) 000-0000")}

    if q_type == "website":
        return {"placeholder": str(settings.get("placeholder") or "https://example.com")}

    if q_type == "legal":
        return {
            "acceptLabel": str(settings.get("acceptLabel") or "I accept"),
            "declineLabel": str(settings.get("declineLabel") or "I don't accept"),
        }

    if q_type == "file_upload":
        return {
            "accept": str(settings.get("accept") or ".pdf,.txt,.csv,.png,.jpg,.jpeg"),
            "maxSizeMb": int(settings.get("maxSizeMb") or 4),
            "analyzeWithAi": bool(settings.get("analyzeWithAi", True)),
        }

    return {}


class FormCreateIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)

    @model_validator(mode="after")
    def strip_title(self):
        self.title = self.title.strip()
        if not self.title:
            raise ValueError("Title cannot be blank")
        return self


class FormUpdateIn(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    theme: dict[str, Any] | None = None
    settings: dict[str, Any] | None = None

    @model_validator(mode="after")
    def strip_title(self):
        if self.title is not None:
            self.title = self.title.strip()
            if not self.title:
                raise ValueError("Title cannot be blank")
        return self


class QuestionCreateIn(BaseModel):
    id: str | None = Field(default=None, max_length=36)
    type: QuestionType
    title: str = Field(default="Untitled question", max_length=500)
    description: str | None = Field(default=None, max_length=1000)
    required: bool = False
    settings: dict[str, Any] = Field(default_factory=dict)

    @model_validator(mode="after")
    def validate_settings(self):
        media_url = self.settings.get("mediaUrl") if isinstance(self.settings, dict) else None
        cleaned = _validate_question_settings(self.type, self.settings)
        if isinstance(media_url, str) and media_url.strip():
            cleaned["mediaUrl"] = media_url.strip()
        self.settings = cleaned
        return self


class QuestionUpdateIn(BaseModel):
    title: str | None = Field(default=None, max_length=500)
    description: str | None = Field(default=None, max_length=1000)
    required: bool | None = None
    settings: dict[str, Any] | None = None


class QuestionOrderIn(BaseModel):
    ordered_ids: list[str]


class QuestionOut(BaseModel):
    id: str
    type: QuestionType
    title: str
    description: str | None
    required: bool
    position: int
    settings: dict[str, Any]

    model_config = ConfigDict(from_attributes=True)


class FormSummaryOut(BaseModel):
    id: str
    title: str
    slug: str | None
    status: str
    question_count: int
    response_count: int
    created_at: datetime
    updated_at: datetime
    published_at: datetime | None


class FormDetailOut(BaseModel):
    id: str
    title: str
    slug: str | None
    status: str
    theme: dict[str, Any]
    settings: dict[str, Any]
    questions: list[QuestionOut]
    created_at: datetime
    updated_at: datetime
    published_at: datetime | None


class PublishOut(BaseModel):
    status: str
    slug: str
    public_url: str


class PublicFormOut(BaseModel):
    slug: str
    title: str
    theme: dict[str, Any]
    settings: dict[str, Any]
    questions: list[QuestionOut]


class SubmitResponseIn(BaseModel):
    answers: dict[str, Any]
    hidden_fields: dict[str, str] = Field(default_factory=dict)
    started_at: datetime | None = None
    visited_question_ids: list[str] | None = None
    model_config = ConfigDict(extra="forbid")


class SubmitResponseOut(BaseModel):
    id: str
    submitted_at: datetime


class PublicEventIn(BaseModel):
    event: Literal["view", "start"]


class WebhookTestIn(BaseModel):
    url: str = Field(min_length=8, max_length=500)
