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
  ArrowRight,
  Check,
  Eye,
  GitBranch,
  Globe,
  Lightbulb,
  Loader2,
  Monitor,
  Palette,
  Play,
  Plus,
  RotateCcw,
  Send,
  Settings2,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { apiFetch } from "@/shared/lib/api";
import { newId } from "@/shared/lib/utils";
import { AccountMenu } from "@/shared/ui/AccountMenu";
import { ThemeToggle } from "@/shared/ui/ThemeToggle";
import type { FormDetail, FormTheme, PublicForm, PublishResult } from "@/shared/types/api";
import type { Question, QuestionType } from "@/shared/types/question";
import {
  QUESTION_TYPES,
  questionRegistry,
  type QuestionDefinition,
} from "@/question-types/registry";
import type { BuilderSettingsProps } from "@/question-types/BuilderSettings";
import { FormRunner } from "@/features/respondent/FormRunner";
import { AiCopilotSidebar } from "./AiCopilotSidebar";
import { MediaGalleryModal } from "./MediaGalleryModal";
import {
  ConnectWebhooksModal,
  DesignModal,
  FormSettingsModal,
  LogicModal,
  ShareEmbedModal,
} from "./BuilderModals";
import { ConnectView } from "./ConnectView";
import { QuestionListItem } from "./QuestionListItem";
import { ShareView } from "./ShareView";
import { WorkflowView } from "./WorkflowView";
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
  const [pickerTab, setPickerTab] = useState<"elements" | "import">("elements");
  const [pickerSearch, setPickerSearch] = useState("");
  const [importText, setImportText] = useState("");
  const [importing, setImporting] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [logicOpen, setLogicOpen] = useState(false);
  const [designOpen, setDesignOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [aiSidebarOpen, setAiSidebarOpen] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [rightTab, setRightTab] = useState<"question" | "form">("question");
  const [workspaceView, setWorkspaceView] = useState<"content" | "workflow" | "connect" | "share">("content");

  const questionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const formTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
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

  const scheduleFormSave = (patch: {
    title?: string;
    theme?: FormTheme;
    settings?: FormDetail["settings"];
  }) => {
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

  const handleBulkImport = async () => {
    const lines = importText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    setImporting(true);
    try {
      for (const line of lines.slice(0, 15)) {
        const qType: QuestionType = line.toLowerCase().includes("email")
          ? "email"
          : line.toLowerCase().includes("rate")
            ? "rating"
            : "short_text";
        const def = questionRegistry[qType];
        const created = await apiFetch<Question>(`/forms/${formId}/questions`, {
          method: "POST",
          body: JSON.stringify({
            id: newId(),
            type: qType,
            title: line,
            description: "",
            required: false,
            settings: structuredClone(def.defaultSettings),
          }),
        });
        addQuestionLocal(created);
      }
      setImportText("");
      setPickerOpen(false);
      toast.success(`Imported ${Math.min(lines.length, 15)} questions`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to import questions");
    } finally {
      setImporting(false);
    }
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
    <div className="dark-adapt-root flex h-screen flex-col overflow-hidden bg-[var(--bg-canvas)]">
      {/* Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-white px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/forms"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            title="Back to forms"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Forms</span>
          </Link>
          <span className="text-xs text-[var(--ink-muted)]">&gt;</span>
          <input
            type="text"
            value={form.title}
            onChange={(e) => {
              const title = e.target.value;
              updateFormMeta({ title });
              if (title.trim()) scheduleFormSave({ title: title.trim() });
            }}
            aria-label="Form title"
            className="w-36 truncate rounded border border-transparent px-2 py-1 text-sm font-semibold hover:border-[var(--border-subtle)] focus:border-[#191919] focus:outline-none sm:w-52"
          />
        </div>

        {/* Center Tabs */}
        <nav className="hidden items-center gap-1 rounded-lg bg-[var(--bg-subtle)] p-1 md:flex">
          <button
            type="button"
            onClick={() => setWorkspaceView("content")}
            className={`rounded-md px-3 py-1 text-xs transition-colors ${
              workspaceView === "content"
                ? "bg-white font-semibold text-[#191919] shadow-sm"
                : "font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Content
          </button>
          <button
            type="button"
            onClick={() => setWorkspaceView("workflow")}
            className={`rounded-md px-3 py-1 text-xs transition-colors ${
              workspaceView === "workflow"
                ? "bg-white font-semibold text-[#191919] shadow-sm"
                : "font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Workflow
          </button>
          <button
            type="button"
            onClick={() => setDesignOpen(true)}
            className="rounded-md px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            Design
          </button>
          <button
            type="button"
            onClick={() => setWorkspaceView("connect")}
            className={`rounded-md px-3 py-1 text-xs transition-colors ${
              workspaceView === "connect"
                ? "bg-white font-semibold text-[#191919] shadow-sm"
                : "font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Connect
          </button>
          <button
            type="button"
            onClick={() => setWorkspaceView("share")}
            className={`rounded-md px-3 py-1 text-xs transition-colors ${
              workspaceView === "share"
                ? "bg-white font-semibold text-[#191919] shadow-sm"
                : "font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Share
          </button>
          <Link
            href={`/forms/${formId}/results`}
            className="rounded-md px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            Results
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <span className="hidden text-xs text-[var(--ink-muted)] md:inline">
            {saveStatus === "saving" && "Saving..."}
            {saveStatus === "saved" && "Saved"}
            {saveStatus === "error" && "Save error"}
          </span>
          <button
            type="button"
            onClick={() => setWorkspaceView("share")}
            className="hidden items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)] sm:inline-flex"
          >
            <Send className="h-3.5 w-3.5" />
            Share
          </button>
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
          <AccountMenu showViewPlans={false} showHelp={false} />
        </div>
      </header>

      {/* Main Workspace: Workflow Canvas or 4-Pane Content Builder */}
      {workspaceView === "workflow" ? (
        <WorkflowView
          form={form}
          onFormUpdated={(updated) => setForm(updated)}
          onOpenLogicModal={() => setLogicOpen(true)}
          onOpenPreview={() => {
            setPreviewKey((k) => k + 1);
            setPreviewOpen(true);
          }}
          onOpenConnect={() => setWorkspaceView("connect")}
          onOpenSettings={() => setSettingsOpen(true)}
          onUpdateSettings={(nextSettings) => {
            updateFormMeta({ settings: nextSettings });
            scheduleFormSave({ settings: nextSettings });
          }}
        />
      ) : workspaceView === "connect" ? (
        <ConnectView
          form={form}
          onUpdateSettings={(nextSettings) => {
            updateFormMeta({ settings: nextSettings });
            scheduleFormSave({ settings: nextSettings });
          }}
        />
      ) : workspaceView === "share" ? (
        <ShareView
          form={form}
          publicUrl={publicUrl}
          publishing={publishing}
          onPublish={() => void handlePublish()}
          onFormUpdated={(updated) => setForm(updated)}
        />
      ) : (
      <div className="flex flex-1 overflow-hidden">
        {/* Pane 1: Live Feelform AI Copilot Sidebar */}
        {aiSidebarOpen && (
          <AiCopilotSidebar
            form={form}
            onFormUpdated={(updated) => setForm(updated)}
            onCollapse={() => setAiSidebarOpen(false)}
          />
        )}

        {/* Pane 2: Mode + Pages + Endings */}
        <aside className="flex w-56 shrink-0 flex-col gap-2.5 overflow-y-auto border-r border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 xl:w-64">
          {/* Universal Mode Card */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-xs font-medium text-[var(--ink-primary)]">
            <select
              aria-label="Form mode"
              className="w-full bg-transparent text-xs font-semibold focus:outline-none"
              defaultValue="universal"
            >
              <option value="universal">Universal mode</option>
              <option value="lead">Lead qualification mode</option>
              <option value="quiz">Knowledge quiz mode</option>
            </select>
          </div>

          {/* Pages Card */}
          <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3.5 py-2.5">
              <span className="text-xs font-semibold text-[var(--ink-primary)]">
                Pages ({form.questions.length})
              </span>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-1 rounded-md bg-[#262627] px-2 py-1 text-[11px] font-medium text-white hover:bg-[#191919]"
              >
                <Plus className="h-3 w-3" />
                Add
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5">
              {form.questions.length === 0 ? (
                <p className="py-6 text-center text-xs text-[var(--ink-muted)]">
                  No questions yet.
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
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-[var(--border-subtle)] py-1.5 text-[11px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
              >
                <Plus className="h-3 w-3" />
                Add content
              </button>
            </div>

            <div className="border-t border-[var(--border-subtle)] p-2.5">
              <button
                type="button"
                onClick={() => setLogicOpen(true)}
                className="flex w-full items-center justify-between rounded-lg bg-[var(--bg-subtle)] px-2.5 py-2 text-left text-[11px] font-medium text-[var(--ink-primary)] hover:opacity-85"
              >
                <span className="flex items-center gap-1.5">
                  <Lightbulb className="h-3.5 w-3.5 text-purple-600" />
                  Personalize with branching
                </span>
                <ArrowRight className="h-3 w-3 text-[var(--ink-muted)]" />
              </button>
            </div>
          </div>

          {/* Endings Card */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--ink-primary)]">
                Endings
              </span>
              <button
                type="button"
                onClick={() => setRightTab("form")}
                title="Edit ending"
                className="rounded p-0.5 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setRightTab("form")}
              className="mt-2 flex w-full items-center gap-2 rounded-lg bg-[var(--bg-subtle)] px-2.5 py-2 text-left text-[11px] text-[var(--ink-primary)] hover:opacity-85"
            >
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-white text-[10px] font-bold">
                A
              </span>
              <span className="truncate">
                {form.settings?.thankYou?.title || "Thank you for your response!"}
              </span>
            </button>
          </div>
        </aside>

        {/* Pane 3: Center Toolbar + Editor + Live Preview */}
        <main className="flex min-w-0 flex-1 flex-col overflow-y-auto p-3 sm:p-5">
          {/* Typeform Content Toolbar */}
          <div className="mx-auto mb-4 flex w-full max-w-3xl flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 shadow-2xs">
            <div className="flex items-center gap-1.5">
              {!aiSidebarOpen && (
                <button
                  type="button"
                  onClick={() => setAiSidebarOpen(true)}
                  className="inline-flex items-center gap-1 rounded-lg border border-purple-200 bg-purple-50 px-2.5 py-1.5 text-xs font-semibold text-purple-700 hover:bg-purple-100"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Feelform AI
                </button>
              )}
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#262627] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#191919]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add content
              </button>
              <button
                type="button"
                onClick={() => setDesignOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
              >
                <Palette className="h-3.5 w-3.5" />
                Design
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setPreviewDevice((d) => (d === "desktop" ? "mobile" : "desktop"))
                }
                title="Toggle Desktop / Mobile preview"
                className="rounded-lg p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
              >
                {previewDevice === "mobile" ? (
                  <Smartphone className="h-4 w-4" />
                ) : (
                  <Monitor className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                title="Fullscreen preview"
                className="rounded-lg p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
              >
                <Play className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                title="Form settings"
                className="rounded-lg p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
              >
                <Settings2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {selectedQuestion ? (
            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5">
              {/* Inline Question Title & Description Editor */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    {questionRegistry[selectedQuestion.type].label}
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)]">
                    Tip: type <code>@q1</code> to recall earlier answers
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
              <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#141218] shadow-sm">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-white px-4 py-2 text-xs text-[var(--ink-secondary)]">
                  <span className="font-medium">Live Preview</span>
                  <div className="flex items-center gap-1 rounded-md bg-[var(--bg-subtle)] p-0.5">
                    <button
                      type="button"
                      onClick={() => setPreviewDevice("desktop")}
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] ${
                        previewDevice === "desktop" ? "bg-white font-semibold text-[#191919] shadow-xs" : ""
                      }`}
                    >
                      <Monitor className="h-3 w-3" />
                      Desktop
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewDevice("mobile")}
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] ${
                        previewDevice === "mobile" ? "bg-white font-semibold text-[#191919] shadow-xs" : ""
                      }`}
                    >
                      <Smartphone className="h-3 w-3" />
                      Mobile
                    </button>
                  </div>
                </div>
                <div className="flex min-h-[380px] flex-1 justify-center overflow-y-auto">
                  <div className={previewDevice === "mobile" ? "my-3 w-[390px] overflow-hidden rounded-2xl border border-white/15 shadow-2xl" : "w-full"}>
                    <FormRunner
                      form={publicFormData}
                      mode="preview"
                      selectedQuestionId={selectedQuestion.id}
                    />
                  </div>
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
                <div className="space-y-5">
                  {/* Question Format Toggle (Text / Video) */}
                  <div>
                    <div className="mb-2 text-xs font-semibold text-[var(--ink-secondary)]">
                      Question
                    </div>
                    <div className="grid grid-cols-2 rounded-lg bg-[var(--bg-subtle)] p-1 text-xs font-medium">
                      <span className="rounded-md bg-white py-1.5 text-center font-semibold shadow-2xs">
                        Text
                      </span>
                      <span className="py-1.5 text-center text-[var(--ink-muted)]">
                        Video
                      </span>
                    </div>
                  </div>

                  {/* Answer Type */}
                  <div>
                    <div className="mb-1.5 text-xs font-semibold text-[var(--ink-secondary)]">
                      Answer
                    </div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium">
                      {questionRegistry[selectedQuestion.type].label}
                    </div>
                  </div>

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

                  <hr className="border-[var(--border-subtle)]" />

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setMediaOpen(true)}
                      className="flex w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
                    >
                      <span>Image or video</span>
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    {selectedQuestion.settings?.mediaUrl && (
                      <div className="relative overflow-hidden rounded-lg border border-[var(--border-subtle)]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={selectedQuestion.settings.mediaUrl}
                          alt="Attached media"
                          className="h-24 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const nextSettings = {
                              ...selectedQuestion.settings,
                              mediaUrl: undefined,
                            };
                            updateQuestionLocal(selectedQuestion.id, { settings: nextSettings });
                            scheduleQuestionSave(selectedQuestion.id, { settings: nextSettings });
                          }}
                          className="absolute right-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white hover:bg-black"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setLogicOpen(true)}
                    className="flex w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
                  >
                    <span className="flex items-center gap-1.5">
                      <GitBranch className="h-3.5 w-3.5" />
                      Logic
                    </span>
                    <Plus className="h-3.5 w-3.5" />
                  </button>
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
                  <div>
                    <label className="mb-1 block text-xs text-[var(--ink-secondary)]">
                      Redirect URL (optional)
                    </label>
                    <input
                      type="url"
                      value={form.settings?.thankYou?.redirectUrl || ""}
                      onChange={(e) => {
                        const nextSettings = {
                          ...form.settings,
                          thankYou: {
                            title: form.settings?.thankYou?.title || "Thank you!",
                            description: form.settings?.thankYou?.description || "",
                            redirectUrl: e.target.value,
                          },
                        };
                        updateFormMeta({ settings: nextSettings });
                        scheduleFormSave({ settings: nextSettings });
                      }}
                      placeholder="https://your-site.com/thanks"
                      className="w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 text-sm"
                    />
                  </div>
                </div>

                <hr className="border-[var(--border-subtle)]" />

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setDesignOpen(true)}
                    className="flex w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] px-3 py-2.5 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
                  >
                    <span className="flex items-center gap-2">
                      <Palette className="h-4 w-4 text-[var(--accent-primary)]" />
                      Design &amp; Themes
                    </span>
                    <span className="text-[var(--ink-muted)]">Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(true)}
                    className="flex w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] px-3 py-2.5 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
                  >
                    <span className="flex items-center gap-2">
                      <Settings2 className="h-4 w-4 text-[var(--accent-primary)]" />
                      Display &amp; Access Settings
                    </span>
                    <span className="text-[var(--ink-muted)]">Edit</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
      )}

      {/* Question Type Picker & Bulk Import Modal */}
      {pickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPickerTab("elements")}
                  className={`rounded-md px-3 py-1 text-xs font-semibold ${
                    pickerTab === "elements" ? "bg-[#191919] text-white" : "bg-[var(--bg-subtle)] text-[var(--ink-secondary)]"
                  }`}
                >
                  Add form elements
                </button>
                <button
                  type="button"
                  onClick={() => setPickerTab("import")}
                  className={`rounded-md px-3 py-1 text-xs font-semibold ${
                    pickerTab === "import" ? "bg-[#191919] text-white" : "bg-[var(--bg-subtle)] text-[var(--ink-secondary)]"
                  }`}
                >
                  Import questions
                </button>
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {pickerTab === "elements" ? (
              <div className="mt-4 flex flex-1 flex-col overflow-hidden">
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="Search form elements (e.g. NPS, date, phone, legal)..."
                  className="mb-3 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm focus:border-[#191919] focus:outline-none"
                />
                <div className="grid flex-1 grid-cols-2 gap-2.5 overflow-y-auto sm:grid-cols-3">
                  {QUESTION_TYPES.filter((qt) =>
                    qt.label.toLowerCase().includes(pickerSearch.trim().toLowerCase())
                  ).map((qt) => {
                    const Icon = qt.icon;
                    return (
                      <button
                        key={qt.type}
                        type="button"
                        onClick={() => void handleAddQuestion(qt.type)}
                        className="flex items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] p-2.5 text-left transition-colors hover:border-[#191919] hover:bg-[var(--bg-subtle)]/50"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--bg-subtle)] text-[var(--ink-primary)]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-medium">{qt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <p className="text-xs text-[var(--ink-secondary)]">
                  Paste one question per line to bulk-import them into your form.
                </p>
                <textarea
                  rows={6}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder={"What is your full name?\nWhat is your email address?\nHow would you rate your experience?"}
                  className="w-full rounded-lg border border-[var(--border-subtle)] p-3 text-sm focus:border-[#191919] focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={importing || !importText.trim()}
                    onClick={() => void handleBulkImport()}
                    className="rounded-lg bg-[#191919] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {importing ? "Importing..." : "Import questions"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fullscreen Preview Modal (Typeform Floating Pill Toolbar) */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#141218]">
          {/* Floating Centered Pill Toolbar */}
          <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
            <div className="pointer-events-auto inline-flex items-center gap-1 rounded-2xl border border-black/10 bg-white/95 px-2 py-1.5 text-[#191919] shadow-xl backdrop-blur-md">
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setPreviewOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl text-[#4c4c4c] hover:bg-[#f2f2f2] hover:text-[#191919]"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="mx-1 h-5 w-px bg-[#e5e4df]" />

              <div className="flex items-center gap-0.5 rounded-xl bg-[#f2f2f2] p-0.5">
                <button
                  type="button"
                  aria-label="Desktop preview"
                  onClick={() => setPreviewDevice("desktop")}
                  className={`flex h-7 w-8 items-center justify-center rounded-lg transition-colors ${
                    previewDevice === "desktop"
                      ? "bg-white text-[#191919] shadow-xs"
                      : "text-[#6f6f6f] hover:text-[#191919]"
                  }`}
                >
                  <Monitor className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Mobile preview"
                  onClick={() => setPreviewDevice("mobile")}
                  className={`flex h-7 w-8 items-center justify-center rounded-lg transition-colors ${
                    previewDevice === "mobile"
                      ? "bg-white text-[#191919] shadow-xs"
                      : "text-[#6f6f6f] hover:text-[#191919]"
                  }`}
                >
                  <Smartphone className="h-4 w-4" />
                </button>
              </div>

              <span className="mx-1 h-5 w-px bg-[#e5e4df]" />

              <button
                type="button"
                aria-label="Restart preview"
                title="Restart preview"
                onClick={() => setPreviewKey((k) => k + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-xl text-[#4c4c4c] hover:bg-[#f2f2f2] hover:text-[#191919]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {previewDevice === "desktop" ? (
            <div className="h-full w-full flex-1 overflow-y-auto">
              <div className="h-full w-full">
                <FormRunner key={previewKey} form={publicFormData} mode="preview" />
              </div>
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center overflow-hidden bg-[#f8f8f8] px-4 pt-16 pb-4">
              {/* Clean Minimal iPhone Outline Frame (fits screen cleanly) */}
              <div className="relative flex h-[calc(100dvh-96px)] max-h-[760px] aspect-[390/810] flex-col rounded-[48px] border-[1.5px] border-[#191919]/80 bg-white p-[5px] shadow-[0_24px_70px_rgba(0,0,0,0.12)]">
                {/* Side Hardware Buttons */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute -left-[3.5px] top-[15%] h-[4%] w-[2.5px] rounded-l border border-[#191919]/75 bg-white"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute -left-[3.5px] top-[22%] h-[7.5%] w-[2.5px] rounded-l border border-[#191919]/75 bg-white"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute -left-[3.5px] top-[31.5%] h-[7.5%] w-[2.5px] rounded-l border border-[#191919]/75 bg-white"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-[3.5px] top-[25%] h-[10.5%] w-[2.5px] rounded-r border border-[#191919]/75 bg-white"
                />

                {/* Inner Black Bezel + Screen */}
                <div className="relative flex flex-1 flex-col overflow-hidden rounded-[42px] border-[3.5px] border-[#191919] bg-[var(--resp-bg)]">
                  {/* Dynamic Island */}
                  <div className="pointer-events-none absolute inset-x-0 top-2.5 z-30 flex justify-center">
                    <span className="h-[18px] w-[78px] rounded-full bg-[#111113]" />
                  </div>

                  {/* Screen Content */}
                  <div className="h-full w-full flex-1 overflow-y-auto pt-6">
                    <FormRunner key={previewKey} form={publicFormData} mode="preview" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Publish / Share & Embed Dialog */}
      {publishModalOpen && (
        <ShareEmbedModal
          form={form}
          publicUrl={publicUrl}
          publishing={publishing}
          onUnpublish={() => void handleUnpublish()}
          onClose={() => setPublishModalOpen(false)}
        />
      )}

      {logicOpen && (
        <LogicModal
          form={form}
          onClose={() => setLogicOpen(false)}
          onUpdateSettings={(nextSettings) => {
            updateFormMeta({ settings: nextSettings });
            scheduleFormSave({ settings: nextSettings });
          }}
        />
      )}

      {designOpen && (
        <DesignModal
          form={form}
          onClose={() => setDesignOpen(false)}
          onUpdateTheme={(nextTheme) => {
            updateFormMeta({ theme: nextTheme });
            scheduleFormSave({ theme: nextTheme });
          }}
        />
      )}

      {connectOpen && (
        <ConnectWebhooksModal
          form={form}
          onClose={() => setConnectOpen(false)}
          onUpdateSettings={(nextSettings) => {
            updateFormMeta({ settings: nextSettings });
            scheduleFormSave({ settings: nextSettings });
          }}
        />
      )}

      {settingsOpen && (
        <FormSettingsModal
          form={form}
          onClose={() => setSettingsOpen(false)}
          onUpdateSettings={(nextSettings) => {
            updateFormMeta({ settings: nextSettings });
            scheduleFormSave({ settings: nextSettings });
          }}
        />
      )}

      {mediaOpen && selectedQuestion && (
        <MediaGalleryModal
          form={form}
          question={selectedQuestion}
          onClose={() => setMediaOpen(false)}
          onSelectMedia={(mediaUrl) => {
            const nextSettings = {
              ...selectedQuestion.settings,
              mediaUrl,
            };
            updateQuestionLocal(selectedQuestion.id, { settings: nextSettings });
            scheduleQuestionSave(selectedQuestion.id, { settings: nextSettings });
          }}
        />
      )}
    </div>
  );
}
