import { z } from "zod";
import type { AnswerValue, Question } from "@/shared/types/question";

const emailSchema = z.string().trim().email("Enter a valid email address");

export function validateAnswer(question: Question, raw: AnswerValue): string | null {
  if (question.type === "statement") return null;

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
      if (question.settings.regexPattern) {
        try {
          const re = new RegExp(question.settings.regexPattern);
          if (!re.test(raw.trim())) {
            return question.settings.regexMessage || "Does not match required format";
          }
        } catch {
          // Ignore invalid regex in builder draft
        }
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

    case "opinion_scale": {
      const steps = question.settings.steps ?? 10;
      const start = question.settings.startAtZero ? 0 : 1;
      const end = start + steps - 1;
      if (typeof raw !== "number" || !Number.isInteger(raw) || raw < start || raw > end) {
        return `Pick a value between ${start} and ${end}`;
      }
      return null;
    }

    case "nps": {
      if (typeof raw !== "number" || !Number.isInteger(raw) || raw < 0 || raw > 10) {
        return "Pick a score between 0 and 10";
      }
      return null;
    }

    case "date": {
      if (typeof raw !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
        return "Enter a valid date (YYYY-MM-DD)";
      }
      return null;
    }

    case "phone": {
      if (typeof raw !== "string") return "Enter a valid phone number";
      const digits = raw.replace(/\D/g, "");
      if (digits.length < 7 || digits.length > 15) {
        return "Enter a valid phone number (7-15 digits)";
      }
      return null;
    }

    case "website": {
      if (typeof raw !== "string" || !/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(raw.trim())) {
        return "Enter a valid URL starting with http:// or https://";
      }
      return null;
    }

    case "legal": {
      if (typeof raw !== "boolean") return "Please select an option";
      if (question.required && raw !== true) {
        return "You must accept to continue";
      }
      return null;
    }

    case "file_upload": {
      if (
        !raw ||
        typeof raw !== "object" ||
        Array.isArray(raw) ||
        !("fileName" in raw) ||
        !raw.fileName
      ) {
        return "Please upload a file";
      }
      return null;
    }
  }
}
