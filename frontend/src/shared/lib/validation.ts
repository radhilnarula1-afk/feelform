import { z } from "zod";
import type { AnswerValue, Question } from "@/shared/types/question";

const emailSchema = z.string().trim().email("Enter a valid email address");

export function validateAnswer(question: Question, raw: AnswerValue): string | null {
  const isEmpty =
    raw === null ||
    raw === undefined ||
    (typeof raw === "string" && raw.trim() === "") ||
    (Array.isArray(raw) && raw.length === 0);

  if (isEmpty) {
    return question.required ? "This question is required" : null;
  }

  switch (question.type) {
    case "short_text":
    case "long_text": {
      if (typeof raw !== "string") return "Enter text";
      const maxLen =
        question.settings.maxLength ?? (question.type === "short_text" ? 255 : 5000);
      if (raw.trim().length > maxLen) {
        return `Must be at most ${maxLen} characters`;
      }
      return null;
    }

    case "email": {
      if (typeof raw !== "string") return "Enter a valid email address";
      const parsed = emailSchema.safeParse(raw);
      return parsed.success ? null : "Enter a valid email address";
    }

    case "number": {
      if (typeof raw === "boolean") return "Enter a valid number";
      const num = typeof raw === "string" ? Number(raw.trim()) : Number(raw);
      if (!Number.isFinite(num)) return "Enter a valid number";
      if (question.settings.integerOnly && !Number.isInteger(num)) {
        return "Enter a whole number";
      }
      if (question.settings.min != null && num < question.settings.min) {
        return `Must be at least ${question.settings.min}`;
      }
      if (question.settings.max != null && num > question.settings.max) {
        return `Must be at most ${question.settings.max}`;
      }
      return null;
    }

    case "yes_no": {
      return typeof raw === "boolean" ? null : "Select Yes or No";
    }

    case "rating": {
      const steps = question.settings.steps ?? 5;
      if (typeof raw !== "number" || !Number.isInteger(raw) || raw < 1 || raw > steps) {
        return `Pick a rating between 1 and ${steps}`;
      }
      return null;
    }

    case "dropdown": {
      const validIds = new Set(question.settings.choices.map((c) => c.id));
      return typeof raw === "string" && validIds.has(raw)
        ? null
        : "Select a valid option";
    }

    case "multiple_choice": {
      const validIds = new Set(question.settings.choices.map((c) => c.id));
      if (question.settings.allowMultiple) {
        if (!Array.isArray(raw) || raw.some((id) => !validIds.has(id))) {
          return "Select valid options";
        }
        return null;
      }
      return typeof raw === "string" && validIds.has(raw)
        ? null
        : "Select a valid option";
    }
  }
}
