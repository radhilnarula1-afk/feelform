import type { LogicRule } from "@/shared/types/api";
import type { Answers, Question } from "@/shared/types/question";

function formatAnswerForRecall(question: Question | undefined, val: unknown): string {
  if (val === null || val === undefined || val === "") return "";
  if (typeof val === "boolean") return val ? "Yes" : "No";
  if (question && (question.type === "multiple_choice" || question.type === "dropdown")) {
    const map = new Map(question.settings.choices.map((c) => [c.id, c.label]));
    if (Array.isArray(val)) {
      return val.map((id) => map.get(String(id)) || String(id)).join(", ");
    }
    return map.get(String(val)) || String(val);
  }
  return String(val);
}

/**
 * Replaces @q1, @q2, or @hidden_field_name tokens in question titles/descriptions
 * with the respondent's earlier answers or URL hidden field values.
 */
export function resolveRecallText(
  text: string | null | undefined,
  questions: Question[],
  answers: Answers,
  hiddenFields: Record<string, string> = {}
): string {
  if (!text) return "";
  return text.replace(/@([a-zA-Z0-9_-]+)/g, (match, token: string) => {
    if (token in hiddenFields && hiddenFields[token]) {
      return hiddenFields[token];
    }
    const qIndexMatch = /^q(\d+)$/i.exec(token);
    if (qIndexMatch) {
      const idx = Number(qIndexMatch[1]) - 1;
      const q = questions[idx];
      if (q) {
        const formatted = formatAnswerForRecall(q, answers[q.id]);
        return formatted || match;
      }
    }
    const byId = questions.find((q) => q.id === token);
    if (byId) {
      const formatted = formatAnswerForRecall(byId, answers[byId.id]);
      return formatted || match;
    }
    return match;
  });
}

function matchesRule(
  rule: LogicRule,
  question: Question,
  rawVal: unknown
): boolean {
  if (rule.operator === "is_answered") {
    if (rawVal === null || rawVal === undefined) return false;
    if (typeof rawVal === "string") return rawVal.trim().length > 0;
    if (Array.isArray(rawVal)) return rawVal.length > 0;
    return true;
  }

  if (rawVal === null || rawVal === undefined) return false;

  const targetVal = rule.value.trim().toLowerCase();
  const display = formatAnswerForRecall(question, rawVal).trim().toLowerCase();
  const rawStr = Array.isArray(rawVal)
    ? rawVal.map((v) => String(v).toLowerCase())
    : [String(rawVal).trim().toLowerCase()];

  switch (rule.operator) {
    case "equals":
      return display === targetVal || rawStr.includes(targetVal);
    case "not_equals":
      return display !== targetVal && !rawStr.includes(targetVal);
    case "contains":
      return display.includes(targetVal);
    case "gt": {
      const n = Number(rawVal);
      const t = Number(rule.value);
      return Number.isFinite(n) && Number.isFinite(t) && n > t;
    }
    case "lt": {
      const n = Number(rawVal);
      const t = Number(rule.value);
      return Number.isFinite(n) && Number.isFinite(t) && n < t;
    }
    default:
      return false;
  }
}

/**
 * Evaluates logic rules for the current question and returns either:
 * - { type: "question", index: number }
 * - { type: "thank_you" }
 */
export function resolveNextStep(
  currentIndex: number,
  questions: Question[],
  answers: Answers,
  rules: LogicRule[] = []
): { type: "question"; index: number } | { type: "thank_you" } {
  const currentQ = questions[currentIndex];
  if (currentQ && rules.length > 0) {
    const matchingRules = rules.filter((r) => r.sourceQuestionId === currentQ.id);
    for (const rule of matchingRules) {
      if (matchesRule(rule, currentQ, answers[currentQ.id])) {
        if (rule.target === "__thank_you__") {
          return { type: "thank_you" };
        }
        const targetIdx = questions.findIndex((q) => q.id === rule.target);
        if (targetIdx !== -1 && targetIdx !== currentIndex) {
          return { type: "question", index: targetIdx };
        }
      }
    }
  }

  if (currentIndex + 1 >= questions.length) {
    return { type: "thank_you" };
  }
  return { type: "question", index: currentIndex + 1 };
}
