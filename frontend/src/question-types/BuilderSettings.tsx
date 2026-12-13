"use client";

import { Plus, Trash2 } from "lucide-react";
import type {
  Choice,
  DropdownSettings,
  FileUploadSettings,
  LegalSettings,
  LongTextSettings,
  MultipleChoiceSettings,
  NpsSettings,
  NumberSettings,
  OpinionScaleSettings,
  Question,
  RatingSettings,
  ShortTextSettings,
  StatementSettings,
} from "@/shared/types/question";
import { newId } from "@/shared/lib/utils";

export interface BuilderSettingsProps<Q extends Question = Question> {
  question: Q;
  onChange: (settings: Q["settings"]) => void;
}

function ChoicesEditor({
  choices,
  onChange,
}: {
  choices: Choice[];
  onChange: (next: Choice[]) => void;
}) {
  const updateLabel = (id: string, label: string) => {
    onChange(choices.map((c) => (c.id === id ? { ...c, label } : c)));
  };

  const removeChoice = (id: string) => {
    if (choices.length <= 1) return;
    onChange(choices.filter((c) => c.id !== id));
  };

  const addChoice = () => {
    onChange([
      ...choices,
      { id: `c_${newId().slice(0, 6)}`, label: `Option ${choices.length + 1}` },
    ]);
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-[var(--ink-secondary)]">
        Options
      </label>
      <div className="space-y-2">
        {choices.map((choice, idx) => (
          <div key={choice.id} className="flex items-center gap-2">
            <input
              type="text"
              value={choice.label}
              onChange={(e) => updateLabel(choice.id, e.target.value)}
              placeholder={`Option ${idx + 1}`}
              className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-sm focus:border-[var(--ink-primary)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => removeChoice(choice.id)}
              disabled={choices.length <= 1}
              aria-label="Remove option"
              className="rounded p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-red-600 disabled:opacity-30"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={addChoice}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline"
      >
        <Plus className="h-3.5 w-3.5" />
        Add option
      </button>
    </div>
  );
}

export function PlaceholderSettings<
  Q extends Extract<Question, { type: "short_text" | "long_text" | "email" | "date" | "phone" | "website" }>,
>({ question, onChange }: BuilderSettingsProps<Q>) {
  const isText = question.type === "short_text" || question.type === "long_text";
  const textSettings = question.settings as ShortTextSettings | LongTextSettings;
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
          Placeholder text
        </label>
        <input
          type="text"
          value={question.settings.placeholder || ""}
          onChange={(e) =>
            onChange({ ...question.settings, placeholder: e.target.value } as Q["settings"])
          }
          placeholder="Type your answer here..."
          className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-sm focus:border-[var(--ink-primary)] focus:outline-none"
        />
      </div>
      {isText && (
        <>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
              Max characters
            </label>
            <input
              type="number"
              min={1}
              value={textSettings.maxLength ?? ""}
              onChange={(e) =>
                onChange({
                  ...question.settings,
                  maxLength: e.target.value === "" ? undefined : Math.max(1, Number(e.target.value)),
                } as Q["settings"])
              }
              placeholder="No limit"
              className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
              Regex validation (optional)
            </label>
            <input
              type="text"
              value={textSettings.regexPattern || ""}
              onChange={(e) =>
                onChange({
                  ...question.settings,
                  regexPattern: e.target.value || undefined,
                } as Q["settings"])
              }
              placeholder="e.g. ^[A-Z]{2}-\d{4}$"
              className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 font-mono text-xs"
            />
          </div>
        </>
      )}
    </div>
  );
}

export function MultipleChoiceBuilderSettings({
  question,
  onChange,
}: BuilderSettingsProps<Extract<Question, { type: "multiple_choice" }>>) {
  const settings = question.settings as MultipleChoiceSettings;
  return (
    <div className="space-y-4">
      <ChoicesEditor
        choices={settings.choices}
        onChange={(choices) => onChange({ ...settings, choices })}
      />
      <label className="flex items-center justify-between text-sm">
        <span className="text-[var(--ink-secondary)]">Multiple selection</span>
        <input
          type="checkbox"
          checked={Boolean(settings.allowMultiple)}
          onChange={(e) =>
            onChange({ ...settings, allowMultiple: e.target.checked })
          }
          className="h-4 w-4 accent-[var(--accent-primary)]"
        />
      </label>
    </div>
  );
}

export function DropdownBuilderSettings({
  question,
  onChange,
}: BuilderSettingsProps<Extract<Question, { type: "dropdown" }>>) {
  const settings = question.settings as DropdownSettings;
  return (
    <ChoicesEditor
      choices={settings.choices}
      onChange={(choices) => onChange({ ...settings, choices })}
    />
  );
}

export function NumberBuilderSettings({
  question,
  onChange,
}: BuilderSettingsProps<Extract<Question, { type: "number" }>>) {
  const settings = question.settings as NumberSettings;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
            Min
          </label>
          <input
            type="number"
            value={settings.min ?? ""}
            onChange={(e) =>
              onChange({
                ...settings,
                min: e.target.value === "" ? null : Number(e.target.value),
              })
            }
            placeholder="None"
            className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
            Max
          </label>
          <input
            type="number"
            value={settings.max ?? ""}
            onChange={(e) =>
              onChange({
                ...settings,
                max: e.target.value === "" ? null : Number(e.target.value),
              })
            }
            placeholder="None"
            className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-sm"
          />
        </div>
      </div>
      <label className="flex items-center justify-between text-sm">
        <span className="text-[var(--ink-secondary)]">Whole numbers only</span>
        <input
          type="checkbox"
          checked={Boolean(settings.integerOnly)}
          onChange={(e) =>
            onChange({ ...settings, integerOnly: e.target.checked })
          }
          className="h-4 w-4 accent-[var(--accent-primary)]"
        />
      </label>
    </div>
  );
}

export function RatingBuilderSettings({
  question,
  onChange,
}: BuilderSettingsProps<Extract<Question, { type: "rating" }>>) {
  const settings = question.settings as RatingSettings;
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
          Steps ({settings.steps || 5})
        </label>
        <input
          type="range"
          min={3}
          max={10}
          value={settings.steps || 5}
          onChange={(e) =>
            onChange({ ...settings, steps: Number(e.target.value) })
          }
          className="w-full accent-[var(--accent-primary)]"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
          Shape
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(["star", "number"] as const).map((shape) => (
            <button
              key={shape}
              type="button"
              onClick={() => onChange({ ...settings, shape })}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium capitalize ${
                settings.shape === shape
                  ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]"
                  : "border-[var(--border-subtle)] bg-white text-[var(--ink-secondary)]"
              }`}
            >
              {shape}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function OpinionScaleBuilderSettings({
  question,
  onChange,
}: BuilderSettingsProps<Extract<Question, { type: "opinion_scale" }>>) {
  const settings = question.settings as OpinionScaleSettings;
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
          Steps ({settings.steps || 10})
        </label>
        <input
          type="range"
          min={5}
          max={11}
          value={settings.steps || 10}
          onChange={(e) => onChange({ ...settings, steps: Number(e.target.value) })}
          className="w-full accent-[var(--accent-primary)]"
        />
      </div>
      <label className="flex items-center justify-between text-sm">
        <span className="text-[var(--ink-secondary)]">Start scale at 0</span>
        <input
          type="checkbox"
          checked={Boolean(settings.startAtZero)}
          onChange={(e) => onChange({ ...settings, startAtZero: e.target.checked })}
          className="h-4 w-4 accent-[var(--accent-primary)]"
        />
      </label>
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
          Left label
        </label>
        <input
          type="text"
          value={settings.leftLabel || ""}
          onChange={(e) => onChange({ ...settings, leftLabel: e.target.value })}
          className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
          Center label
        </label>
        <input
          type="text"
          value={settings.centerLabel || ""}
          onChange={(e) => onChange({ ...settings, centerLabel: e.target.value })}
          className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
          Right label
        </label>
        <input
          type="text"
          value={settings.rightLabel || ""}
          onChange={(e) => onChange({ ...settings, rightLabel: e.target.value })}
          className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-sm"
        />
      </div>
    </div>
  );
}

export function NpsBuilderSettings({
  question,
  onChange,
}: BuilderSettingsProps<Extract<Question, { type: "nps" }>>) {
  const settings = question.settings as NpsSettings;
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
          Left label (0)
        </label>
        <input
          type="text"
          value={settings.leftLabel || ""}
          onChange={(e) => onChange({ ...settings, leftLabel: e.target.value })}
          className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
          Right label (10)
        </label>
        <input
          type="text"
          value={settings.rightLabel || ""}
          onChange={(e) => onChange({ ...settings, rightLabel: e.target.value })}
          className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-sm"
        />
      </div>
    </div>
  );
}

export function StatementBuilderSettings({
  question,
  onChange,
}: BuilderSettingsProps<Extract<Question, { type: "statement" }>>) {
  const settings = question.settings as StatementSettings;
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
        Button label
      </label>
      <input
        type="text"
        value={settings.buttonText || "Continue"}
        onChange={(e) => onChange({ ...settings, buttonText: e.target.value })}
        className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-sm"
      />
    </div>
  );
}

export function LegalBuilderSettings({
  question,
  onChange,
}: BuilderSettingsProps<Extract<Question, { type: "legal" }>>) {
  const settings = question.settings as LegalSettings;
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
          Accept label
        </label>
        <input
          type="text"
          value={settings.acceptLabel || "I accept"}
          onChange={(e) => onChange({ ...settings, acceptLabel: e.target.value })}
          className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
          Decline label
        </label>
        <input
          type="text"
          value={settings.declineLabel || "I don't accept"}
          onChange={(e) => onChange({ ...settings, declineLabel: e.target.value })}
          className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-sm"
        />
      </div>
    </div>
  );
}

export function FileUploadBuilderSettings({
  question,
  onChange,
}: BuilderSettingsProps<Extract<Question, { type: "file_upload" }>>) {
  const settings = question.settings as FileUploadSettings;
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
          Accepted file extensions
        </label>
        <input
          type="text"
          value={settings.accept || ".pdf,.txt,.csv,.png,.jpg,.jpeg"}
          onChange={(e) => onChange({ ...settings, accept: e.target.value })}
          className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
          Max file size (MB)
        </label>
        <input
          type="number"
          min={1}
          max={10}
          value={settings.maxSizeMb ?? 4}
          onChange={(e) =>
            onChange({
              ...settings,
              maxSizeMb: Math.max(1, Math.min(10, Number(e.target.value) || 4)),
            })
          }
          className="w-full rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-sm"
        />
      </div>
      <label className="flex cursor-pointer items-center justify-between gap-2 pt-1 text-xs font-medium text-[var(--ink-primary)]">
        <span>Extract &amp; summarize with Groq AI</span>
        <input
          type="checkbox"
          checked={settings.analyzeWithAi !== false}
          onChange={(e) =>
            onChange({ ...settings, analyzeWithAi: e.target.checked })
          }
          className="h-4 w-4 accent-[#191919]"
        />
      </label>
    </div>
  );
}

export function EmptyBuilderSettings() {
  return (
    <p className="text-xs text-[var(--ink-muted)]">
      No additional settings for this question type.
    </p>
  );
}
