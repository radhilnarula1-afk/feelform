"use client";

import { useEffect, useMemo, useReducer, useRef, type ComponentType } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Loader2,
  RotateCcw,
} from "lucide-react";
import type { PublicForm } from "@/shared/types/api";
import type { AnswerValue, Question } from "@/shared/types/question";
import { ApiError, apiFetch } from "@/shared/lib/api";
import { resolveNextStep, resolveRecallText } from "@/shared/lib/logic";
import { getThemeCssVars } from "@/shared/lib/themes";
import { validateAnswer } from "@/shared/lib/validation";
import { questionRegistry, type QuestionDefinition } from "@/question-types/registry";
import type { RespondentInputProps } from "@/question-types/RespondentInputs";
import {
  createInitialRunnerState,
  formRunnerReducer,
} from "./formRunnerReducer";

interface FormRunnerProps {
  form: PublicForm;
  mode?: "live" | "preview";
  selectedQuestionId?: string | null;
}

export function FormRunner({
  form,
  mode = "live",
  selectedQuestionId,
}: FormRunnerProps) {
  const hasWelcome = Boolean(form.settings?.welcome?.enabled);
  const [state, dispatch] = useReducer(
    formRunnerReducer,
    hasWelcome,
    createInitialRunnerState
  );
  const reduceMotion = useReducedMotion();
  const startedAtRef = useRef<string | null>(null);
  const trackedStartRef = useRef<boolean>(false);

  useEffect(() => {
    startedAtRef.current = new Date().toISOString();
  }, []);

  const questions = form.questions;
  const currentQuestion = questions[state.index];
  const display = form.settings?.display;
  const showProgressBar = display?.showProgressBar ?? true;
  const showQuestionNumber = display?.showQuestionNumber ?? true;
  const showLetters = display?.showLetters ?? true;
  const showNavigationArrows = display?.showNavigationArrows ?? true;
  const showRequiredAsterisk = display?.showRequiredAsterisk ?? true;

  const hiddenFields = useMemo(() => {
    if (mode !== "live" || typeof window === "undefined") return {};
    const params = new URLSearchParams(window.location.search);
    const out: Record<string, string> = {};
    const allowed = new Set(form.settings?.hiddenFields || []);
    params.forEach((v, k) => {
      if (allowed.has(k) || k.startsWith("utm_")) {
        out[k] = v;
      }
    });
    return out;
  }, [mode, form.settings?.hiddenFields]);

  const themeVars = useMemo(() => getThemeCssVars(form.theme), [form.theme]);

  useEffect(() => {
    if (mode !== "live" || !form.slug) return;
    apiFetch(`/public/forms/${form.slug}/events`, {
      method: "POST",
      body: JSON.stringify({ event: "view" }),
    }).catch(() => {});
  }, [mode, form.slug]);

  useEffect(() => {
    if (mode !== "live" || !form.slug || trackedStartRef.current) return;
    if (state.status === "question" && Object.keys(state.answers).length > 0) {
      trackedStartRef.current = true;
      apiFetch(`/public/forms/${form.slug}/events`, {
        method: "POST",
        body: JSON.stringify({ event: "start" }),
      }).catch(() => {});
    }
  }, [mode, form.slug, state.status, state.answers]);

  // In preview mode, sync active question when creator clicks a question in the builder
  useEffect(() => {
    if (mode === "preview" && selectedQuestionId) {
      const idx = questions.findIndex((q) => q.id === selectedQuestionId);
      if (idx !== -1 && (state.status === "welcome" || state.index !== idx)) {
        dispatch({ type: "GO_TO", index: idx });
      }
    }
  }, [mode, selectedQuestionId, questions, state.status, state.index]);

  const handleAdvanceOrSubmit = async (overrideValue?: AnswerValue) => {
    if (!currentQuestion || state.status === "submitting") return;

    const currentVal =
      overrideValue !== undefined
        ? overrideValue
        : (state.answers[currentQuestion.id] ?? null);
    const nextAnswers =
      overrideValue !== undefined
        ? { ...state.answers, [currentQuestion.id]: overrideValue }
        : state.answers;

    const err = validateAnswer(currentQuestion, currentVal);
    if (err) {
      dispatch({ type: "SET_ERROR", message: err });
      return;
    }

    const nextStep = resolveNextStep(
      state.index,
      questions,
      nextAnswers,
      form.settings?.logic || []
    );

    if (nextStep.type === "question") {
      dispatch({ type: "NEXT", questions, targetIndex: nextStep.index });
      return;
    }

    if (mode === "preview") {
      dispatch({ type: "SUBMIT_OK" });
      return;
    }

    const visitedIds = Array.from(
      new Set([
        ...state.history.map((i) => questions[i]?.id).filter(Boolean),
        currentQuestion.id,
      ])
    ) as string[];

    dispatch({ type: "SUBMIT_START" });
    try {
      await apiFetch(`/public/forms/${form.slug}/responses`, {
        method: "POST",
        body: JSON.stringify({
          answers: nextAnswers,
          hidden_fields: hiddenFields,
          started_at: startedAtRef.current,
          visited_question_ids: visitedIds,
        }),
      });
      dispatch({ type: "SUBMIT_OK" });
    } catch (error) {
      if (error instanceof ApiError) {
        const firstFieldId = Object.keys(error.fields)[0];
        const fieldIdx = firstFieldId
          ? questions.findIndex((q) => q.id === firstFieldId)
          : -1;
        dispatch({
          type: "SUBMIT_FAIL",
          message:
            fieldIdx >= 0 ? error.fields[firstFieldId] : error.message,
          fieldIndex: fieldIdx >= 0 ? fieldIdx : undefined,
        });
      } else {
        dispatch({
          type: "SUBMIT_FAIL",
          message: "Network error submitting your response. Please try again.",
        });
      }
    }
  };

  const progress =
    questions.length === 0
      ? 0
      : state.status === "done"
        ? 100
        : Math.round(((state.index + 1) / questions.length) * 100);

  const slideVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      y: reduceMotion ? 0 : dir * 28,
    }),
    center: {
      opacity: 1,
      y: 0,
    },
    exit: (dir: number) => ({
      opacity: 0,
      y: reduceMotion ? 0 : dir * -28,
    }),
  };

  if (questions.length === 0) {
    return (
      <div className="flex h-full min-h-[420px] flex-col items-center justify-center bg-[var(--resp-bg)] px-6 text-center text-[var(--resp-ink)]">
        <p className="text-lg font-medium text-[var(--resp-muted)]">
          Add a question to see the live preview
        </p>
      </div>
    );
  }

  return (
    <div
      className="relative flex min-h-full w-full flex-col justify-between overflow-hidden bg-[var(--resp-bg)] text-[var(--resp-ink)]"
      style={{ ...themeVars, minHeight: mode === "live" ? "100dvh" : "100%" }}
      onKeyDown={(e) => {
        const tag = (e.target as HTMLElement)?.tagName;
        if (state.status === "welcome" && e.key === "Enter") {
          e.preventDefault();
          dispatch({ type: "START" });
          return;
        }
        if (
          state.status === "question" &&
          tag !== "INPUT" &&
          tag !== "TEXTAREA" &&
          tag !== "SELECT"
        ) {
          if (e.key === "ArrowUp") {
            e.preventDefault();
            dispatch({ type: "PREV" });
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            void handleAdvanceOrSubmit();
          }
        }
      }}
    >
      {/* Ambient top-left purple glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-purple-600/20 blur-3xl"
      />

      {/* Top progress bar */}
      {showProgressBar ? (
        <div
          role="progressbar"
          aria-label="Form progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="relative z-10 h-1 w-full bg-[var(--resp-surface)]"
        >
          <motion.div
            className="h-full bg-[var(--resp-btn-bg)]"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: reduceMotion ? 0.01 : 0.25, ease: "easeOut" }}
          />
        </div>
      ) : (
        <div className="h-1" />
      )}

      {/* Main centered content */}
      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-12 sm:px-10">
        <AnimatePresence mode="wait" custom={state.direction} initial={false}>
          {state.status === "welcome" && (
            <motion.div
              key="welcome"
              custom={state.direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: reduceMotion ? 0.01 : 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                {resolveRecallText(
                  form.settings?.welcome?.title || form.title,
                  questions,
                  state.answers,
                  hiddenFields
                )}
              </h1>
              {form.settings?.welcome?.description && (
                <p className="text-lg text-[var(--resp-muted)]">
                  {resolveRecallText(
                    form.settings.welcome.description,
                    questions,
                    state.answers,
                    hiddenFields
                  )}
                </p>
              )}
              <div className="flex items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => dispatch({ type: "START" })}
                  style={{
                    backgroundColor: "var(--resp-btn-bg)",
                    color: "var(--resp-btn-ink)",
                    borderRadius: "var(--resp-radius)",
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 text-base font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  Start
                  <ArrowRight className="h-4 w-4" />
                </button>
                <span className="text-xs text-[var(--resp-muted)]">
                  press <strong className="text-[var(--resp-ink)]">Enter ↵</strong>
                </span>
              </div>
            </motion.div>
          )}

          {(state.status === "question" || state.status === "submitting") &&
            currentQuestion && (
              <motion.div
                key={currentQuestion.id}
                custom={state.direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  duration: reduceMotion ? 0.01 : 0.32,
                  ease: [0.22, 1, 0.36, 1],
                }}
                role="group"
                aria-labelledby={`q-title-${currentQuestion.id}`}
                className="space-y-6"
              >
                <div className="space-y-2">
                  {(showQuestionNumber || (currentQuestion.required && showRequiredAsterisk)) && (
                    <div className="flex items-center gap-2 text-sm font-medium text-[var(--resp-muted)]">
                      {showQuestionNumber && (
                        <span className="inline-flex items-center gap-1 text-[var(--resp-ink)]">
                          {state.index + 1}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      )}
                      {currentQuestion.required && showRequiredAsterisk && (
                        <span className="text-rose-400" title="Required">
                          *
                        </span>
                      )}
                    </div>
                  )}
                  <h2
                    id={`q-title-${currentQuestion.id}`}
                    className="text-2xl font-medium leading-snug tracking-tight sm:text-3xl"
                  >
                    {resolveRecallText(
                      currentQuestion.title || "Untitled question",
                      questions,
                      state.answers,
                      hiddenFields
                    )}
                  </h2>
                  {currentQuestion.description && (
                    <p className="text-base text-[var(--resp-muted)]">
                      {resolveRecallText(
                        currentQuestion.description,
                        questions,
                        state.answers,
                        hiddenFields
                      )}
                    </p>
                  )}
                </div>

                {currentQuestion.settings?.mediaUrl && (
                  <div className="overflow-hidden rounded-2xl border border-[var(--resp-border)] bg-black/15">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentQuestion.settings.mediaUrl}
                      alt={currentQuestion.title || "Question media"}
                      className="max-h-64 w-full object-cover"
                    />
                  </div>
                )}

                <div>
                  {(() => {
                    const def = questionRegistry[currentQuestion.type] as QuestionDefinition<Question>;
                    const InputComponent = def.Respondent as ComponentType<RespondentInputProps<Question>>;
                    return (
                      <InputComponent
                        question={currentQuestion}
                        value={state.answers[currentQuestion.id] ?? null}
                        onChange={(value: AnswerValue) =>
                          dispatch({
                            type: "SET_ANSWER",
                            questionId: currentQuestion.id,
                            value,
                          })
                        }
                        onSubmit={(overrideVal?: AnswerValue) =>
                          void handleAdvanceOrSubmit(overrideVal)
                        }
                        autoFocus={mode === "live"}
                        showLetters={showLetters}
                      />
                    );
                  })()}
                </div>

                {(state.error || state.submitError) && (
                  <div
                    role="alert"
                    aria-live="polite"
                    className="inline-flex items-center gap-2 rounded-md bg-rose-500/15 px-3 py-2 text-sm font-medium text-rose-300"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{state.error || state.submitError}</span>
                  </div>
                )}

                <div className="flex items-center gap-4 pt-2">
                  <button
                    type="button"
                    disabled={state.status === "submitting"}
                    onClick={() => void handleAdvanceOrSubmit()}
                    style={{
                      backgroundColor: "var(--resp-btn-bg)",
                      color: "var(--resp-btn-ink)",
                      borderRadius: "var(--resp-radius)",
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-60"
                  >
                    {state.status === "submitting" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : currentQuestion.type === "statement" ? (
                      <>
                        {currentQuestion.settings.buttonText || "Continue"}
                        <ArrowRight className="h-4 w-4" />
                      </>
                    ) : state.index === questions.length - 1 ? (
                      <>
                        Submit
                        <Check className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        OK
                        <Check className="h-4 w-4" />
                      </>
                    )}
                  </button>
                  {currentQuestion.type !== "long_text" && (
                    <span className="hidden text-xs text-[var(--resp-muted)] sm:inline">
                      press <strong className="text-[var(--resp-ink)]">Enter ↵</strong>
                    </span>
                  )}
                </div>
              </motion.div>
            )}

          {state.status === "done" && (
            <motion.div
              key="done"
              custom={state.direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: reduceMotion ? 0.01 : 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5 text-center sm:text-left"
            >
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                <Check className="h-6 w-6" />
              </div>
              <h2 className="text-3xl font-semibold tracking-tight">
                {resolveRecallText(
                  form.settings?.thankYou?.title || "Thank you for your response!",
                  questions,
                  state.answers,
                  hiddenFields
                )}
              </h2>
              <p className="text-lg text-[var(--resp-muted)]">
                {resolveRecallText(
                  form.settings?.thankYou?.description || "Your submission has been recorded.",
                  questions,
                  state.answers,
                  hiddenFields
                )}
              </p>
              {form.settings?.thankYou?.redirectUrl && mode === "live" && (
                <a
                  href={form.settings.thankYou.redirectUrl}
                  style={{
                    backgroundColor: "var(--resp-btn-bg)",
                    color: "var(--resp-btn-ink)",
                    borderRadius: "var(--resp-radius)",
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
                >
                  {form.settings.thankYou.buttonText || "Continue"}
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
              {mode === "preview" && (
                <button
                  type="button"
                  onClick={() => dispatch({ type: "RESET", hasWelcome })}
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--resp-border)] px-4 py-2 text-sm font-medium text-[var(--resp-ink)] hover:bg-white/10"
                >
                  <RotateCcw className="h-4 w-4" />
                  Restart preview
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom bar with stepper arrows */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4">
        <span className="text-xs font-medium text-[var(--resp-muted)]">
          Powered by <span className="text-[var(--resp-ink)]">Feelform</span>
        </span>
        {state.status === "question" && showNavigationArrows && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => dispatch({ type: "PREV" })}
              disabled={state.history.length === 0 && state.index === 0}
              aria-label="Previous question"
              className="rounded-l-md border border-[var(--resp-border)] bg-[var(--resp-surface)] p-2 text-[var(--resp-ink)] hover:bg-[var(--resp-surface-hover)] disabled:opacity-35"
            >
              <ChevronUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => void handleAdvanceOrSubmit()}
              aria-label="Next question"
              className="rounded-r-md border border-[var(--resp-border)] bg-[var(--resp-surface)] p-2 text-[var(--resp-ink)] hover:bg-[var(--resp-surface-hover)]"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
