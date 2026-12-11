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
        return out

    if q_type == "email":
        return {"placeholder": str(settings.get("placeholder") or "name@example.com")}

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
        self.settings = _validate_question_settings(self.type, self.settings)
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
    model_config = ConfigDict(extra="forbid")


class SubmitResponseOut(BaseModel):
    id: str
    submitted_at: datetime
