"use client";

import { useEffect, useRef } from "react";
import { Check, Star } from "lucide-react";
import type {
  AnswerValue,
  DateSettings,
  DropdownSettings,
  EmailSettings,
  LegalSettings,
  LongTextSettings,
  MultipleChoiceSettings,
  NpsSettings,
  NumberSettings,
  OpinionScaleSettings,
  PhoneSettings,
  Question,
  RatingSettings,
  ShortTextSettings,
  StatementSettings,
  WebsiteSettings,
} from "@/shared/types/question";
import { cn } from "@/shared/lib/utils";

export interface RespondentInputProps<Q extends Question = Question> {
  question: Q;
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
  onSubmit: (overrideValue?: AnswerValue) => void;
  autoFocus?: boolean;
  showLetters?: boolean;
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function ShortTextInput({
  question,
  value,
  onChange,
  onSubmit,
  autoFocus,
}: RespondentInputProps<Extract<Question, { type: "short_text" }>>) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus, question.id]);

  const settings = question.settings as ShortTextSettings;
  return (
    <input
      ref={ref}
      type="text"
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.nativeEvent.isComposing) {
          e.preventDefault();
          onSubmit();
        }
      }}
      placeholder={settings.placeholder || "Type your answer here..."}
      maxLength={settings.maxLength}
      className="w-full border-b-2 border-[var(--resp-border)] bg-transparent pb-3 text-2xl text-[var(--resp-ink)] placeholder:text-[var(--resp-muted)]/60 focus:border-[var(--resp-ink)] focus:outline-none transition-colors"
    />
  );
}

export function LongTextInput({
  question,
  value,
  onChange,
  onSubmit,
  autoFocus,
}: RespondentInputProps<Extract<Question, { type: "long_text" }>>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus, question.id]);

  const settings = question.settings as LongTextSettings;
  return (
    <div className="space-y-2">
      <textarea
        ref={ref}
        rows={3}
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            onSubmit();
          }
        }}
        placeholder={settings.placeholder || "Type your answer here..."}
        maxLength={settings.maxLength}
        className="w-full resize-none border-b-2 border-[var(--resp-border)] bg-transparent pb-3 text-xl text-[var(--resp-ink)] placeholder:text-[var(--resp-muted)]/60 focus:border-[var(--resp-ink)] focus:outline-none transition-colors"
      />
      <p className="text-xs text-[var(--resp-muted)]">
        Shift + Enter to make a line break
      </p>
    </div>
  );
}

export function EmailInput({
  question,
  value,
  onChange,
  onSubmit,
  autoFocus,
}: RespondentInputProps<Extract<Question, { type: "email" }>>) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus, question.id]);

  const settings = question.settings as EmailSettings;
  return (
    <input
      ref={ref}
      type="email"
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.nativeEvent.isComposing) {
          e.preventDefault();
          onSubmit();
        }
      }}
      placeholder={settings.placeholder || "name@example.com"}
      className="w-full border-b-2 border-[var(--resp-border)] bg-transparent pb-3 text-2xl text-[var(--resp-ink)] placeholder:text-[var(--resp-muted)]/60 focus:border-[var(--resp-ink)] focus:outline-none transition-colors"
    />
  );
}

export function NumberInput({
  question,
  value,
  onChange,
  onSubmit,
  autoFocus,
}: RespondentInputProps<Extract<Question, { type: "number" }>>) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus, question.id]);

  const settings = question.settings as NumberSettings;
  return (
    <input
      ref={ref}
      type="number"
      step={settings.integerOnly ? "1" : "any"}
      min={settings.min ?? undefined}
      max={settings.max ?? undefined}
      value={value === null || value === undefined ? "" : String(value)}
      onChange={(e) => {
        const raw = e.target.value;
        onChange(raw === "" ? null : Number(raw));
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.nativeEvent.isComposing) {
          e.preventDefault();
          onSubmit();
        }
      }}
      placeholder={settings.placeholder || "Type a number..."}
      className="w-full border-b-2 border-[var(--resp-border)] bg-transparent pb-3 text-2xl text-[var(--resp-ink)] placeholder:text-[var(--resp-muted)]/60 focus:border-[var(--resp-ink)] focus:outline-none transition-colors"
    />
  );
}

export function MultipleChoiceInput({
  question,
  value,
  onChange,
  onSubmit,
  showLetters = true,
}: RespondentInputProps<Extract<Question, { type: "multiple_choice" }>>) {
  const settings = question.settings as MultipleChoiceSettings;
  const allowMultiple = settings.allowMultiple;
  const selectedIds = allowMultiple
    ? Array.isArray(value)
      ? value
      : []
    : typeof value === "string"
      ? [value]
      : [];

  const toggleChoice = (id: string) => {
    if (allowMultiple) {
      const next = selectedIds.includes(id)
        ? selectedIds.filter((item) => item !== id)
        : [...selectedIds, id];
      onChange(next);
    } else {
      onChange(id);
      setTimeout(() => onSubmit(id), 160);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      const upper = e.key.toUpperCase();
      const idx = LETTERS.indexOf(upper);
      if (idx >= 0 && idx < settings.choices.length) {
        e.preventDefault();
        toggleChoice(settings.choices[idx].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="space-y-2.5">
      {allowMultiple && (
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--resp-muted)]">
          Choose as many as you like
        </p>
      )}
      <div className="grid gap-2.5 sm:max-w-lg">
        {settings.choices.map((choice, idx) => {
          const isSelected = selectedIds.includes(choice.id);
          const letter = LETTERS[idx] || String(idx + 1);
          return (
            <button
              key={choice.id}
              type="button"
              onClick={() => toggleChoice(choice.id)}
              className={cn(
                "group flex items-center justify-between rounded-lg border px-4 py-3 text-left transition-all",
                isSelected
                  ? "border-[var(--resp-ink)] bg-[var(--resp-surface-selected)] text-[var(--resp-ink)]"
                  : "border-[var(--resp-border)] bg-[var(--resp-surface)] text-[var(--resp-ink)]/90 hover:bg-[var(--resp-surface-hover)]"
              )}
            >
              <span className="flex items-center gap-3">
                {showLetters && (
                  <span
                    className={cn(
                      "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border text-xs font-semibold",
                      isSelected
                        ? "border-[var(--resp-ink)] bg-[var(--resp-ink)] text-[var(--resp-btn-ink)]"
                        : "border-[var(--resp-border)] bg-transparent text-[var(--resp-ink)]"
                    )}
                  >
                    {letter}
                  </span>
                )}
                <span className="text-base font-medium">{choice.label}</span>
              </span>
              {isSelected && <Check className="h-4 w-4 shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DropdownInput({
  question,
  value,
  onChange,
}: RespondentInputProps<Extract<Question, { type: "dropdown" }>>) {
  const settings = question.settings as DropdownSettings;
  return (
    <select
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value || null)}
      className="w-full max-w-md rounded-lg border border-[var(--resp-border)] bg-[#2a2533] px-4 py-3.5 text-lg text-[var(--resp-ink)] focus:border-[var(--resp-ink)] focus:outline-none"
    >
      <option value="">{settings.placeholder || "Select an option..."}</option>
      {settings.choices.map((choice) => (
        <option key={choice.id} value={choice.id}>
          {choice.label}
        </option>
      ))}
    </select>
  );
}

export function YesNoInput({
  value,
  onChange,
  onSubmit,
  showLetters = true,
}: RespondentInputProps<Extract<Question, { type: "yes_no" }>>) {
  const pick = (val: boolean) => {
    onChange(val);
    setTimeout(() => onSubmit(val), 160);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === "y") {
        e.preventDefault();
        pick(true);
      } else if (k === "n") {
        e.preventDefault();
        pick(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="flex flex-wrap gap-3">
      {[
        { label: "Yes", keycap: "Y", val: true },
        { label: "No", keycap: "N", val: false },
      ].map((opt) => {
        const isSelected = value === opt.val;
        return (
          <button
            key={opt.label}
            type="button"
            onClick={() => pick(opt.val)}
            className={cn(
              "flex min-w-[140px] items-center justify-between gap-4 rounded-lg border px-4 py-3 text-base font-medium transition-all",
              isSelected
                ? "border-[var(--resp-ink)] bg-[var(--resp-surface-selected)] text-[var(--resp-ink)]"
                : "border-[var(--resp-border)] bg-[var(--resp-surface)] text-[var(--resp-ink)]/90 hover:bg-[var(--resp-surface-hover)]"
            )}
          >
            <span className="flex items-center gap-3">
              {showLetters && (
                <span
                  className={cn(
                    "inline-flex h-6 w-6 items-center justify-center rounded border text-xs font-semibold",
                    isSelected
                      ? "border-[var(--resp-ink)] bg-[var(--resp-ink)] text-[var(--resp-btn-ink)]"
                      : "border-[var(--resp-border)]"
                  )}
                >
                  {opt.keycap}
                </span>
              )}
              {opt.label}
            </span>
            {isSelected && <Check className="h-4 w-4" />}
          </button>
        );
      })}
    </div>
  );
}

export function RatingInput({
  question,
  value,
  onChange,
  onSubmit,
}: RespondentInputProps<Extract<Question, { type: "rating" }>>) {
  const settings = question.settings as RatingSettings;
  const steps = settings.steps || 5;
  const shape = settings.shape || "star";
  const current = typeof value === "number" ? value : 0;

  const pick = (rating: number) => {
    onChange(rating);
    setTimeout(() => onSubmit(rating), 180);
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {Array.from({ length: steps }, (_, i) => i + 1).map((num) => {
        const active = shape === "star" ? num <= current : num === current;
        return (
          <button
            key={num}
            type="button"
            onClick={() => pick(num)}
            aria-label={`Rate ${num} out of ${steps}`}
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-lg border text-base font-semibold transition-all",
              active
                ? "border-[var(--resp-ink)] bg-[var(--resp-surface-selected)] text-[var(--resp-ink)]"
                : "border-[var(--resp-border)] bg-[var(--resp-surface)] text-[var(--resp-muted)] hover:bg-[var(--resp-surface-hover)] hover:text-[var(--resp-ink)]"
            )}
          >
            {shape === "star" ? (
              <Star className={cn("h-5 w-5", active && "fill-current")} />
            ) : (
              num
            )}
          </button>
        );
      })}
    </div>
  );
}

export function OpinionScaleInput({
  question,
  value,
  onChange,
  onSubmit,
}: RespondentInputProps<Extract<Question, { type: "opinion_scale" }>>) {
  const settings = question.settings as OpinionScaleSettings;
  const steps = settings.steps || 10;
  const start = settings.startAtZero ? 0 : 1;
  const nums = Array.from({ length: steps }, (_, i) => start + i);

  const pick = (num: number) => {
    onChange(num);
    setTimeout(() => onSubmit(num), 160);
  };

  return (
    <div className="space-y-2.5 max-w-xl">
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
        {nums.map((num) => {
          const active = value === num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => pick(num)}
              className={cn(
                "flex h-12 items-center justify-center rounded-lg border text-sm font-semibold transition-all",
                active
                  ? "border-[var(--resp-ink)] bg-[var(--resp-surface-selected)] text-[var(--resp-ink)]"
                  : "border-[var(--resp-border)] bg-[var(--resp-surface)] text-[var(--resp-muted)] hover:bg-[var(--resp-surface-hover)] hover:text-[var(--resp-ink)]"
              )}
            >
              {num}
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between text-xs text-[var(--resp-muted)]">
        <span>{settings.leftLabel || ""}</span>
        <span>{settings.centerLabel || ""}</span>
        <span>{settings.rightLabel || ""}</span>
      </div>
    </div>
  );
}

export function NpsInput({
  question,
  value,
  onChange,
  onSubmit,
}: RespondentInputProps<Extract<Question, { type: "nps" }>>) {
  const settings = question.settings as NpsSettings;
  const nums = Array.from({ length: 11 }, (_, i) => i);

  const pick = (num: number) => {
    onChange(num);
    setTimeout(() => onSubmit(num), 160);
  };

  return (
    <div className="space-y-2.5 max-w-xl">
      <div className="grid grid-cols-6 sm:grid-cols-11 gap-1.5">
        {nums.map((num) => {
          const active = value === num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => pick(num)}
              className={cn(
                "flex h-12 items-center justify-center rounded-lg border text-sm font-semibold transition-all",
                active
                  ? "border-[var(--resp-ink)] bg-[var(--resp-surface-selected)] text-[var(--resp-ink)]"
                  : "border-[var(--resp-border)] bg-[var(--resp-surface)] text-[var(--resp-muted)] hover:bg-[var(--resp-surface-hover)] hover:text-[var(--resp-ink)]"
              )}
            >
              {num}
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between text-xs text-[var(--resp-muted)]">
        <span>{settings.leftLabel || "Not at all likely"}</span>
        <span>{settings.rightLabel || "Extremely likely"}</span>
      </div>
    </div>
  );
}

export function StatementInput({
  question,
  onSubmit,
}: RespondentInputProps<Extract<Question, { type: "statement" }>>) {
  const settings = question.settings as StatementSettings;
  return (
    <p className="text-sm text-[var(--resp-muted)]">
      Press <span className="font-semibold text-[var(--resp-ink)]">{settings.buttonText || "Continue"}</span> or{" "}
      <kbd className="rounded border border-[var(--resp-border)] px-1.5 py-0.5 text-xs">Enter ↵</kbd>
    </p>
  );
}

export function DateInput({
  question,
  value,
  onChange,
  onSubmit,
  autoFocus,
}: RespondentInputProps<Extract<Question, { type: "date" }>>) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus, question.id]);
  const settings = question.settings as DateSettings;
  return (
    <input
      ref={ref}
      type="date"
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.nativeEvent.isComposing) {
          e.preventDefault();
          onSubmit();
        }
      }}
      placeholder={settings.placeholder || "YYYY-MM-DD"}
      className="w-full max-w-xs border-b-2 border-[var(--resp-border)] bg-transparent pb-3 text-2xl text-[var(--resp-ink)] focus:border-[var(--resp-ink)] focus:outline-none transition-colors"
    />
  );
}

export function PhoneInput({
  question,
  value,
  onChange,
  onSubmit,
  autoFocus,
}: RespondentInputProps<Extract<Question, { type: "phone" }>>) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus, question.id]);
  const settings = question.settings as PhoneSettings;
  return (
    <input
      ref={ref}
      type="tel"
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.nativeEvent.isComposing) {
          e.preventDefault();
          onSubmit();
        }
      }}
      placeholder={settings.placeholder || "+1 (555) 000-0000"}
      className="w-full border-b-2 border-[var(--resp-border)] bg-transparent pb-3 text-2xl text-[var(--resp-ink)] placeholder:text-[var(--resp-muted)]/60 focus:border-[var(--resp-ink)] focus:outline-none transition-colors"
    />
  );
}

export function WebsiteInput({
  question,
  value,
  onChange,
  onSubmit,
  autoFocus,
}: RespondentInputProps<Extract<Question, { type: "website" }>>) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus, question.id]);
  const settings = question.settings as WebsiteSettings;
  return (
    <input
      ref={ref}
      type="url"
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.nativeEvent.isComposing) {
          e.preventDefault();
          onSubmit();
        }
      }}
      placeholder={settings.placeholder || "https://example.com"}
      className="w-full border-b-2 border-[var(--resp-border)] bg-transparent pb-3 text-2xl text-[var(--resp-ink)] placeholder:text-[var(--resp-muted)]/60 focus:border-[var(--resp-ink)] focus:outline-none transition-colors"
    />
  );
}

export function LegalInput({
  question,
  value,
  onChange,
  onSubmit,
  showLetters = true,
}: RespondentInputProps<Extract<Question, { type: "legal" }>>) {
  const settings = question.settings as LegalSettings;
  const pick = (val: boolean) => {
    onChange(val);
    setTimeout(() => onSubmit(val), 160);
  };
  return (
    <div className="flex flex-wrap gap-3">
      {[
        { label: settings.acceptLabel || "I accept", keycap: "A", val: true },
        { label: settings.declineLabel || "I don't accept", keycap: "B", val: false },
      ].map((opt) => {
        const isSelected = value === opt.val;
        return (
          <button
            key={opt.keycap}
            type="button"
            onClick={() => pick(opt.val)}
            className={cn(
              "flex min-w-[160px] items-center justify-between gap-4 rounded-lg border px-4 py-3 text-base font-medium transition-all",
              isSelected
                ? "border-[var(--resp-ink)] bg-[var(--resp-surface-selected)] text-[var(--resp-ink)]"
                : "border-[var(--resp-border)] bg-[var(--resp-surface)] text-[var(--resp-ink)]/90 hover:bg-[var(--resp-surface-hover)]"
            )}
          >
            <span className="flex items-center gap-3">
              {showLetters && (
                <span
                  className={cn(
                    "inline-flex h-6 w-6 items-center justify-center rounded border text-xs font-semibold",
                    isSelected
                      ? "border-[var(--resp-ink)] bg-[var(--resp-ink)] text-[var(--resp-btn-ink)]"
                      : "border-[var(--resp-border)]"
                  )}
                >
                  {opt.keycap}
                </span>
              )}
              {opt.label}
            </span>
            {isSelected && <Check className="h-4 w-4" />}
          </button>
        );
      })}
    </div>
  );
}
