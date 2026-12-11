"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import Link from "next/link";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { toast } from "sonner";
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Globe,
  Loader2,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { apiFetch } from "@/shared/lib/api";
import { newId } from "@/shared/lib/utils";
import type { FormDetail, PublicForm, PublishResult } from "@/shared/types/api";
import type { Question, QuestionType } from "@/shared/types/question";
import {
  QUESTION_TYPES,
  questionRegistry,
  type QuestionDefinition,
} from "@/question-types/registry";
import type { BuilderSettingsProps } from "@/question-types/BuilderSettings";
import { FormRunner } from "@/features/respondent/FormRunner";
import { QuestionListItem } from "./QuestionListItem";
import { useBuilderStore } from "./useBuilderStore";

export function BuilderShell({ formId }: { formId: string }) {
  const {
    form,
    selectedQuestionId,
    saveStatus,
    setForm,
    selectQuestion,
    setSaveStatus,
    updateFormMeta,
    addQuestionLocal,
    updateQuestionLocal,
    removeQuestionLocal,
    reorderQuestionsLocal,
  } = useBuilderStore();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [rightTab, setRightTab] = useState<"question" | "form">("question");

  const questionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const formTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiFetch<FormDetail>(`/forms/${formId}`)
      .then((data) => {
        if (!cancelled) {
          setForm(data);
          setLoading(false);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setLoadError(err.message);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
      if (questionTimerRef.current) clearTimeout(questionTimerRef.current);
      if (formTimerRef.current) clearTimeout(formTimerRef.current);
    };
  }, [formId, setForm]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const selectedQuestion =
    form?.questions.find((q) => q.id === selectedQuestionId) ?? null;

  const scheduleQuestionSave = (
    qid: string,
    patch: Partial<Pick<Question, "title" | "description" | "required" | "settings">>
  ) => {
    setSaveStatus("saving");
    if (questionTimerRef.current) clearTimeout(questionTimerRef.current);
    questionTimerRef.current = setTimeout(async () => {
      try {
        await apiFetch(`/forms/${formId}/questions/${qid}`, {
          method: "PATCH",
          body: JSON.stringify(patch),
        });
        setSaveStatus("saved");
      } catch (err) {
        setSaveStatus("error");
        toast.error(err instanceof Error ? err.message : "Failed to save question");
      }
    }, 650);
  };

  const scheduleFormSave = (patch: { title?: string; settings?: FormDetail["settings"] }) => {
    setSaveStatus("saving");
    if (formTimerRef.current) clearTimeout(formTimerRef.current);
    formTimerRef.current = setTimeout(async () => {
      try {
        await apiFetch(`/forms/${formId}`, {
          method: "PATCH",
          body: JSON.stringify(patch),
        });
        setSaveStatus("saved");
      } catch (err) {
        setSaveStatus("error");
        toast.error(err instanceof Error ? err.message : "Failed to save form");
      }
    }, 650);
  };

  const handleAddQuestion = async (type: QuestionType) => {
    setPickerOpen(false);
    const def = questionRegistry[type];
    const id = newId();
    const optimistic: Question = {
      id,
      type,
      title: def.defaultTitle,
      description: "",
      required: false,
      position: form?.questions.length ?? 0,
      settings: structuredClone(def.defaultSettings),
    } as Question;

    addQuestionLocal(optimistic);
    setSaveStatus("saving");
    try {
      const created = await apiFetch<Question>(`/forms/${formId}/questions`, {
        method: "POST",
        body: JSON.stringify({
          id,
          type,
          title: optimistic.title,
          description: optimistic.description,
          required: optimistic.required,
          settings: optimistic.settings,
        }),
      });
      updateQuestionLocal(id, created);
      setSaveStatus("saved");
    } catch (err) {
      removeQuestionLocal(id);
      setSaveStatus("error");
      toast.error(err instanceof Error ? err.message : "Could not add question");
    }
  };

  const handleDeleteQuestion = async (qid: string) => {
    if (!form) return;
    const prev = form.questions;
    removeQuestionLocal(qid);
    setSaveStatus("saving");
    try {
      await apiFetch(`/forms/${formId}/questions/${qid}`, { method: "DELETE" });
      setSaveStatus("saved");
    } catch (err) {
      updateFormMeta({ ...form, questions: prev } as Partial<FormDetail>);
      setSaveStatus("error");
      toast.error(err instanceof Error ? err.message : "Could not delete question");
    }
  };

  const handleDuplicateQuestion = async (qid: string) => {
    setSaveStatus("saving");
    try {
      await apiFetch<Question>(`/forms/${formId}/questions/${qid}/duplicate`, {
        method: "POST",
      });
      const refreshed = await apiFetch<FormDetail>(`/forms/${formId}`);
      setForm(refreshed);
      setSaveStatus("saved");
    } catch (err) {
      setSaveStatus("error");
      toast.error(err instanceof Error ? err.message : "Could not duplicate question");
    }
  };

  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    if (!form || !over || active.id === over.id) return;
    const prevIds = form.questions.map((q) => q.id);
    const from = prevIds.indexOf(String(active.id));
    const to = prevIds.indexOf(String(over.id));
    if (from === -1 || to === -1) return;

    const nextIds = arrayMove(prevIds, from, to);
    reorderQuestionsLocal(nextIds);
    setSaveStatus("saving");
    try {
      await apiFetch(`/forms/${formId}/questions/order`, {
        method: "PUT",
        body: JSON.stringify({ ordered_ids: nextIds }),
      });
      setSaveStatus("saved");
    } catch (err) {
      reorderQuestionsLocal(prevIds);
      setSaveStatus("error");
      toast.error(err instanceof Error ? err.message : "Could not save order");
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const res = await apiFetch<PublishResult>(`/forms/${formId}/publish`, {
        method: "POST",
      });
      updateFormMeta({ status: "published", slug: res.slug });
      setPublishModalOpen(true);
      toast.success("Form published!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cannot publish form");
    } finally {
      setPublishing(false);
    }
  };

  const handleUnpublish = async () => {
    setPublishing(true);
    try {
      await apiFetch(`/forms/${formId}/unpublish`, { method: "POST" });
      updateFormMeta({ status: "draft" });
      setPublishModalOpen(false);
      toast.success("Form unpublished");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not unpublish");
    } finally {
      setPublishing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--bg-canvas)]">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--ink-muted)]" />
      </div>
    );
  }

  if (loadError || !form) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] p-6 text-center">
        <p className="text-base font-medium text-red-600">
          {loadError || "Form not found"}
        </p>
        <Link href="/" className="mt-4 text-sm font-medium underline">
          Back to dashboard
        </Link>
      </div>
    );
  }

  const publicFormData: PublicForm = {
    slug: form.slug || "preview",
    title: form.title,
    theme: form.theme,
    settings: form.settings,
    questions: form.questions,
  };

  const publicUrl =
    typeof window !== "undefined" && form.slug
      ? `${window.location.origin}/f/${form.slug}`
      : "";

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[var(--bg-canvas)]">
      {/* Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-white px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/forms"
            className="rounded-md p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            title="Back to forms"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <input
            type="text"
            value={form.title}
            onChange={(e) => {
              const title = e.target.value;
              updateFormMeta({ title });
              if (title.trim()) scheduleFormSave({ title: title.trim() });
            }}
            aria-label="Form title"
            className="w-44 truncate rounded border border-transparent px-2 py-1 text-sm font-semibold hover:border-[var(--border-subtle)] focus:border-[#191919] focus:outline-none sm:w-64"
          />
        </div>

        {/* Center Tabs */}
        <nav className="hidden items-center gap-1 rounded-lg bg-[var(--bg-subtle)] p-1 sm:flex">
          <span className="rounded-md bg-white px-3 py-1 text-xs font-semibold shadow-sm">
            Create
          </span>
          <Link
            href={`/forms/${formId}/results`}
            className="rounded-md px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            Results
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-[var(--ink-muted)] md:inline">
            {saveStatus === "saving" && "Saving..."}
            {saveStatus === "saved" && "Saved"}
            {saveStatus === "error" && "Save error"}
          </span>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)]"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>
          {form.status === "published" ? (
            <button
              type="button"
              onClick={() => setPublishModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
            >
              <Globe className="h-3.5 w-3.5" />
              Published
            </button>
          ) : (
            <button
              type="button"
              disabled={publishing}
              onClick={() => void handlePublish()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#191919] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-black/85 disabled:opacity-50"
            >
              {publishing ? "Publishing..." : "Publish"}
            </button>
          )}
        </div>
      </header>

      {/* 3-Pane Builder */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Pane: Question List */}
        <aside className="flex w-56 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-white xl:w-64">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              Questions ({form.questions.length})
            </span>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1 rounded-md bg-[#191919] px-2.5 py-1 text-xs font-medium text-white hover:bg-black/85"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {form.questions.length === 0 ? (
              <p className="py-8 text-center text-xs text-[var(--ink-muted)]">
                No questions yet. Click &ldquo;Add&rdquo; to begin.
              </p>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={(e) => void handleDragEnd(e)}
              >
                <SortableContext
                  items={form.questions.map((q) => q.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <ul className="space-y-1">
                    {form.questions.map((q, idx) => (
                      <QuestionListItem
                        key={q.id}
                        question={q}
                        index={idx}
                        selected={q.id === selectedQuestionId}
                        onSelect={() => selectQuestion(q.id)}
                        onDuplicate={() => void handleDuplicateQuestion(q.id)}
                        onDelete={() => void handleDeleteQuestion(q.id)}
                      />
                    ))}
                  </ul>
                </SortableContext>
              </DndContext>
            )}
          </div>

          <div className="border-t border-[var(--border-subtle)] p-3">
            <div className="flex items-center justify-between rounded-lg bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--ink-secondary)]">
              <span className="flex items-center gap-1.5 font-medium">
                <Sparkles className="h-3.5 w-3.5" />
                Logic &amp; Webhooks
              </span>
              <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold">
                Soon
              </span>
            </div>
          </div>
        </aside>

        {/* Center Pane: Editor + Live Preview */}
        <main className="flex min-w-0 flex-1 flex-col overflow-y-auto p-4 sm:p-6">
          {selectedQuestion ? (
            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5">
              {/* Inline Question Title & Description Editor */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    {questionRegistry[selectedQuestion.type].label}
                  </span>
                </div>
                <input
                  type="text"
                  value={selectedQuestion.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    updateQuestionLocal(selectedQuestion.id, { title });
                    scheduleQuestionSave(selectedQuestion.id, { title });
                  }}
                  placeholder="Type your question here..."
                  className="w-full text-xl font-semibold text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
                />
                <input
                  type="text"
                  value={selectedQuestion.description || ""}
                  onChange={(e) => {
                    const description = e.target.value;
                    updateQuestionLocal(selectedQuestion.id, { description });
                    scheduleQuestionSave(selectedQuestion.id, { description });
                  }}
                  placeholder="Add an optional description or help text..."
                  className="mt-2 w-full text-sm text-[var(--ink-secondary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
                />
              </div>

              {/* Live Preview Canvas */}
              <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] shadow-sm">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-white px-4 py-2 text-xs text-[var(--ink-secondary)]">
                  <span className="font-medium">Live Preview</span>
                  <span>Interactive respondent view</span>
                </div>
                <div className="min-h-[380px] flex-1">
                  <FormRunner
                    form={publicFormData}
                    mode="preview"
                    selectedQuestionId={selectedQuestion.id}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <p className="text-sm text-[var(--ink-secondary)]">
                Select a question or add a new one to start editing.
              </p>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#191919] px-4 py-2 text-sm font-medium text-white"
              >
                <Plus className="h-4 w-4" />
                Add question
              </button>
            </div>
          )}
        </main>

        {/* Right Pane: Settings */}
        <aside className="hidden w-64 shrink-0 flex-col border-l border-[var(--border-subtle)] bg-white md:flex xl:w-72">
          <div className="flex border-b border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setRightTab("question")}
              className={`flex-1 py-3 text-xs font-semibold ${
                rightTab === "question"
                  ? "border-b-2 border-[#191919] text-[var(--ink-primary)]"
                  : "text-[var(--ink-secondary)]"
              }`}
            >
              Question
            </button>
            <button
              type="button"
              onClick={() => setRightTab("form")}
              className={`flex-1 py-3 text-xs font-semibold ${
                rightTab === "form"
                  ? "border-b-2 border-[#191919] text-[var(--ink-primary)]"
                  : "text-[var(--ink-secondary)]"
              }`}
            >
              Form &amp; Endings
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {rightTab === "question" ? (
              selectedQuestion ? (
                <div className="space-y-6">
                  <label className="flex items-center justify-between">
                    <span className="text-sm font-medium">Required</span>
                    <input
                      type="checkbox"
                      checked={selectedQuestion.required}
                      onChange={(e) => {
                        const required = e.target.checked;
                        updateQuestionLocal(selectedQuestion.id, { required });
                        scheduleQuestionSave(selectedQuestion.id, { required });
                      }}
                      className="h-4 w-4 accent-[var(--accent-primary)]"
                    />
                  </label>

                  <hr className="border-[var(--border-subtle)]" />

                  <div>
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                      Type settings
                    </h3>
                    {(() => {
                      const def = questionRegistry[selectedQuestion.type] as QuestionDefinition<Question>;
                      const SettingsComp = def.BuilderSettings as ComponentType<BuilderSettingsProps<Question>>;
                      return (
                        <SettingsComp
                          question={selectedQuestion}
                          onChange={(settings) => {
                            updateQuestionLocal(selectedQuestion.id, { settings });
                            scheduleQuestionSave(selectedQuestion.id, { settings });
                          }}
                        />
                      );
                    })()}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[var(--ink-muted)]">
                  No question selected.
                </p>
              )
            ) : (
              <div className="space-y-5">
                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                    Welcome screen
                  </h3>
                  <label className="flex items-center justify-between text-sm">
                    <span>Show welcome screen</span>
                    <input
                      type="checkbox"
                      checked={Boolean(form.settings?.welcome?.enabled)}
                      onChange={(e) => {
                        const nextSettings = {
                          ...form.settings,
                          welcome: {
                            enabled: e.target.checked,
                            title: form.settings?.welcome?.title || form.title,
                            description: form.settings?.welcome?.description || "",
                          },
                        };
                        updateFormMeta({ settings: nextSettings });
                        scheduleFormSave({ settings: nextSettings });
                      }}
                      className="h-4 w-4 accent-[var(--accent-primary)]"
                    />
                  </label>
                </div>

                <hr className="border-[var(--border-subtle)]" />

                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                    Thank-you screen
                  </h3>
                  <div>
                    <label className="mb-1 block text-xs text-[var(--ink-secondary)]">
                      Heading
                    </label>
                    <input
                      type="text"
                      value={form.settings?.thankYou?.title || ""}
                      onChange={(e) => {
                        const nextSettings = {
                          ...form.settings,
                          thankYou: {
                            title: e.target.value,
                            description: form.settings?.thankYou?.description || "",
                          },
                        };
                        updateFormMeta({ settings: nextSettings });
                        scheduleFormSave({ settings: nextSettings });
                      }}
                      placeholder="Thank you for your response!"
                      className="w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-[var(--ink-secondary)]">
                      Message
                    </label>
                    <textarea
                      rows={2}
                      value={form.settings?.thankYou?.description || ""}
                      onChange={(e) => {
                        const nextSettings = {
                          ...form.settings,
                          thankYou: {
                            title: form.settings?.thankYou?.title || "Thank you!",
                            description: e.target.value,
                          },
                        };
                        updateFormMeta({ settings: nextSettings });
                        scheduleFormSave({ settings: nextSettings });
                      }}
                      placeholder="Your submission has been recorded."
                      className="w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 text-sm"
                    />
                  </div>
                </div>

                <hr className="border-[var(--border-subtle)]" />

                <div className="rounded-lg border border-dashed border-[var(--border-subtle)] p-3 text-xs text-[var(--ink-secondary)]">
                  <div className="flex items-center justify-between font-semibold">
                    <span>Custom Themes &amp; Team Sharing</span>
                    <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">
                      Coming Soon
                    </span>
                  </div>
                  <p className="mt-1 text-[var(--ink-muted)]">
                    Brand colors, fonts, and workspace collaborators will be available here.
                  </p>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Question Type Picker Modal */}
      {pickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Add a question</h2>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {QUESTION_TYPES.map((qt) => {
                const Icon = qt.icon;
                return (
                  <button
                    key={qt.type}
                    type="button"
                    onClick={() => void handleAddQuestion(qt.type)}
                    className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] p-3 text-left transition-colors hover:border-[#191919] hover:bg-[var(--bg-subtle)]/50"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--bg-subtle)] text-[var(--ink-primary)]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-medium">{qt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black">
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/10 bg-[#141218] px-4 text-white">
            <span className="text-xs font-medium text-white/70">
              Preview Mode — Submissions are not saved
            </span>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-3 py-1 text-xs font-medium hover:bg-white/20"
            >
              <X className="h-3.5 w-3.5" />
              Close preview
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <FormRunner form={publicFormData} mode="preview" />
          </div>
        </div>
      )}

      {/* Publish / Share Dialog */}
      {publishModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-700">
                <Check className="h-5 w-5" />
                <h2 className="text-base font-semibold">Form is live</h2>
              </div>
              <button
                type="button"
                onClick={() => setPublishModalOpen(false)}
                className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              Anyone with this link can fill out your form without logging in.
            </p>
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2">
              <input
                readOnly
                value={publicUrl}
                className="w-full bg-transparent text-xs text-[var(--ink-primary)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(publicUrl);
                  toast.success("Link copied");
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#191919] px-2.5 py-1.5 text-xs font-medium text-white"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy
              </button>
            </div>
            <div className="mt-5 flex items-center justify-between">
              <button
                type="button"
                disabled={publishing}
                onClick={() => void handleUnpublish()}
                className="text-xs font-medium text-red-600 hover:underline"
              >
                Unpublish form
              </button>
              <Link
                href={`/f/${form.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)]"
              >
                Open public form
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
