"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowUp,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  Minimize2,
  MoreHorizontal,
  Plus,
  Sparkles,
  Undo2,
} from "lucide-react";
import { apiFetch } from "@/shared/lib/api";
import { useVoiceInput } from "@/shared/lib/useVoiceInput";
import type { FormDetail } from "@/shared/types/api";
import type { Question } from "@/shared/types/question";

interface CopilotTurn {
  id: string;
  prompt: string;
  summary?: string;
  stepsCompleted?: number;
  snapshot?: { title: string; questions: Question[] };
  error?: string;
}

interface AiCopilotSidebarProps {
  form: FormDetail;
  onFormUpdated: (next: FormDetail) => void;
  onCollapse: () => void;
}

const QUICK_INSTRUCTIONS = [
  "Make all questions required",
  "Add a Net Promoter Score question at the end",
  "Expand this form to 8 questions",
];

export function AiCopilotSidebar({
  form,
  onFormUpdated,
  onCollapse,
}: AiCopilotSidebarProps) {
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [turns, setTurns] = useState<CopilotTurn[]>([]);
  const [showQuick, setShowQuick] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const { listening, toggleListening } = useVoiceInput((text) => setInput(text));

  const handleSend = async (override?: string) => {
    const instruction = (override ?? input).trim();
    if (instruction.length < 2 || thinking) return;

    const snapshot = {
      title: form.title,
      questions: structuredClone(form.questions),
    };
    const turnId = `turn_${Date.now()}`;
    setTurns((prev) => [...prev, { id: turnId, prompt: instruction, snapshot }]);
    if (!override) setInput("");
    setShowQuick(false);
    setThinking(true);

    try {
      const res = await apiFetch<{
        form: FormDetail;
        summary: string;
        steps_completed: number;
      }>(`/forms/${form.id}/ai-edit`, {
        method: "POST",
        body: JSON.stringify({ instruction }),
      });

      onFormUpdated(res.form);
      setTurns((prev) =>
        prev.map((t) =>
          t.id === turnId
            ? {
                ...t,
                summary: res.summary,
                stepsCompleted: res.steps_completed,
              }
            : t
        )
      );
      toast.success("Form updated by Feelform AI");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "AI edit failed";
      setTurns((prev) =>
        prev.map((t) => (t.id === turnId ? { ...t, error: msg } : t))
      );
      toast.error(msg);
    } finally {
      setThinking(false);
    }
  };

  const handleUndo = async (turn: CopilotTurn) => {
    if (!turn.snapshot || restoringId) return;
    setRestoringId(turn.id);
    try {
      const restored = await apiFetch<FormDetail>(`/forms/${form.id}/ai-restore`, {
        method: "POST",
        body: JSON.stringify(turn.snapshot),
      });
      onFormUpdated(restored);
      setTurns((prev) =>
        prev.map((t) =>
          t.id === turn.id ? { ...t, summary: "Reverted this change.", snapshot: undefined } : t
        )
      );
      toast.success("Changes undone");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not undo");
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <aside className="flex w-[290px] shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 xl:w-[310px]">
      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-purple-300/80 bg-[var(--bg-surface)] shadow-xs">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
            <Sparkles className="h-3.5 w-3.5 text-purple-600" />
            <span>Feelform AI</span>
          </div>
          <div className="flex items-center gap-1 text-[var(--ink-muted)]">
            <button
              type="button"
              onClick={() => setTurns([])}
              title="Clear history"
              className="rounded p-1 hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onCollapse}
              title="Collapse AI sidebar"
              className="rounded p-1 hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              <Minimize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Chat History */}
        <div className="flex-1 space-y-3.5 overflow-y-auto p-3 text-xs">
          {turns.length === 0 && (
            <div className="space-y-2.5 pt-2">
              <p className="text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                Ask Feelform AI to edit this form live — add questions, rewrite copy, or adjust settings.
              </p>
              <div className="space-y-1.5">
                {QUICK_INSTRUCTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void handleSend(q)}
                    className="block w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-left text-[11px] text-[var(--ink-primary)] hover:border-purple-300"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {turns.map((turn) => (
            <div key={turn.id} className="space-y-2">
              <div className="rounded-xl bg-[var(--bg-subtle)] px-3 py-2 text-[11.5px] leading-relaxed text-[var(--ink-primary)]">
                {turn.prompt}
              </div>

              {!turn.summary && !turn.error && (
                <div className="flex items-center gap-2 px-1 text-[11px] font-medium text-purple-600">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Thinking...</span>
                </div>
              )}

              {turn.stepsCompleted && (
                <div className="flex items-center gap-1.5 px-1 text-[11px] font-semibold text-[var(--ink-secondary)]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-purple-600" />
                  <span>Completed {turn.stepsCompleted} steps</span>
                </div>
              )}

              {turn.summary && (
                <div className="rounded-xl border border-purple-200/80 bg-purple-50/70 p-3 text-[11.5px] leading-relaxed text-[#2a222b]">
                  <p>{turn.summary}</p>
                  {turn.snapshot && (
                    <div className="mt-2.5 flex justify-end">
                      <button
                        type="button"
                        disabled={restoringId === turn.id}
                        onClick={() => void handleUndo(turn)}
                        className="inline-flex items-center gap-1 rounded-md border border-purple-200 bg-white px-2 py-1 text-[11px] font-medium text-[#2a222b] hover:bg-purple-50"
                      >
                        <Undo2 className="h-3 w-3" />
                        {restoringId === turn.id ? "Undoing..." : "Undo"}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {turn.error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] text-red-700">
                  {turn.error}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom Prompt Box */}
        <div className="p-2.5">
          {showQuick && (
            <div className="mb-2 space-y-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-md">
              {QUICK_INSTRUCTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void handleSend(q)}
                  className="block w-full rounded-md px-2 py-1 text-left text-[11px] hover:bg-[var(--bg-subtle)]"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="rounded-xl border border-purple-300 bg-[var(--bg-surface)] p-2.5 shadow-[0_0_0_3px_rgba(168,85,247,0.08)]"
          >
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder={listening ? "Listening... speak now" : "Ask Feelform AI"}
              className="w-full resize-none bg-transparent text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
            />
            <div className="mt-1.5 flex items-center justify-between">
              <div className="flex items-center gap-1 text-[var(--ink-muted)]">
                <button
                  type="button"
                  onClick={toggleListening}
                  aria-label={listening ? "Stop listening" : "Speak with Fy"}
                  title={listening ? "Stop listening" : "Speak with Fy"}
                  className={`rounded p-1 transition-colors ${
                    listening
                      ? "animate-pulse bg-rose-500 text-white"
                      : "hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  {listening ? (
                    <MicOff className="h-3.5 w-3.5" />
                  ) : (
                    <Mic className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowQuick((v) => !v)}
                  title="Quick prompts"
                  className="rounded p-1 hover:bg-[var(--bg-subtle)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="submit"
                disabled={input.trim().length < 2 || thinking}
                aria-label="Send AI edit"
                className="flex h-6 w-6 items-center justify-center rounded-md bg-[#191919] text-white disabled:bg-[var(--bg-subtle)] disabled:text-[var(--ink-muted)]"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </aside>
  );
}
