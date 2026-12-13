"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowUp,
  BarChart3,
  Blocks,
  ChevronDown,
  ChevronRight,
  Copy,
  Diamond,
  ExternalLink,
  FileText,
  Folder,
  Globe,
  HelpCircle,
  LayoutGrid,
  List,
  Loader2,
  Mic,
  MicOff,
  MoreHorizontal,
  Palette,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { apiFetch } from "@/shared/lib/api";
import { useVoiceInput } from "@/shared/lib/useVoiceInput";
import { AccountMenu } from "@/shared/ui/AccountMenu";
import { ThemeToggle } from "@/shared/ui/ThemeToggle";
import type { FormDetail, FormSummary, PublishResult } from "@/shared/types/api";
import { CreateFormStudio } from "./CreateFormStudio";
import {
  AutomationsTab,
  ContactsTab,
  InsightsTab,
  PagesTab,
} from "./WorkspaceTabs";

type WorkspaceTab = "forms" | "contacts" | "automations" | "insights" | "pages" | "research";

export function FormsDashboard() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>("forms");
  const [createStudioOpen, setCreateStudioOpen] = useState(false);
  const [createStudioPrompt, setCreateStudioPrompt] = useState("");
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [privateOpen, setPrivateOpen] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchBarOpen, setSearchBarOpen] = useState(false);
  const [sortBy, setSortBy] = useState<"created" | "updated" | "alpha">("created");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  const [renameTarget, setRenameTarget] = useState<FormSummary | null>(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<FormSummary | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [askAiInput, setAskAiInput] = useState("");
  const [askAiAnswer, setAskAiAnswer] = useState<string | null>(null);
  const [askAiLoading, setAskAiLoading] = useState(false);
  const { listening: askAiListening, toggleListening: toggleAskAiVoice } =
    useVoiceInput((text) => setAskAiInput(text));
  const [fyNudgeVisible, setFyNudgeVisible] = useState(false);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.sessionStorage.getItem("feelform_fy_nudge_dismissed") === "1"
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      setFyNudgeVisible(true);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  const dismissFyNudge = () => {
    setFyNudgeVisible(false);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("feelform_fy_nudge_dismissed", "1");
    }
  };

  const { data: forms = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["forms"],
    queryFn: () => apiFetch<FormSummary[]>("/forms"),
  });

  const createMutation = useMutation({
    mutationFn: (title: string) =>
      apiFetch<FormDetail>("/forms", {
        method: "POST",
        body: JSON.stringify({ title }),
      }),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ["forms"] });
      setCreateStudioOpen(false);
      toast.success("Form created");
      router.push(`/forms/${created.id}/edit`);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const aiGenerateMutation = useMutation({
    mutationFn: (prompt: string) =>
      apiFetch<FormDetail>("/ai/generate-form", {
        method: "POST",
        body: JSON.stringify({ prompt }),
      }),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ["forms"] });
      setCreateStudioOpen(false);
      setCreateStudioPrompt("");
      toast.success("AI form generated");
      router.push(`/forms/${created.id}/edit`);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const renameMutation = useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      apiFetch<FormDetail>(`/forms/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ title }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["forms"] });
      setRenameTarget(null);
      toast.success("Form renamed");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch<FormDetail>(`/forms/${id}/duplicate`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["forms"] });
      toast.success("Form duplicated");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch<void>(`/forms/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["forms"] });
      setDeleteTarget(null);
      toast.success("Form deleted");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const publishMutation = useMutation({
    mutationFn: async ({
      id,
      publish,
    }: {
      id: string;
      publish: boolean;
    }): Promise<PublishResult | FormDetail> =>
      publish
        ? apiFetch<PublishResult>(`/forms/${id}/publish`, { method: "POST" })
        : apiFetch<FormDetail>(`/forms/${id}/unpublish`, { method: "POST" }),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["forms"] });
      toast.success(vars.publish ? "Form published" : "Form unpublished");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const filteredForms = useMemo(() => {
    return forms
      .filter((f) =>
        f.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
      .sort((a, b) => {
        if (sortBy === "alpha") return a.title.localeCompare(b.title);
        if (sortBy === "updated") {
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        }
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [forms, searchQuery, sortBy]);

  const totalResponses = useMemo(
    () => forms.reduce((acc, f) => acc + f.response_count, 0),
    [forms]
  );

  const copyPublicLink = async (slug: string) => {
    const url = `${window.location.origin}/f/${slug}`;
    await navigator.clipboard.writeText(url);
    toast.success("Public link copied to clipboard");
  };

  const handleAskAi = async () => {
    const q = askAiInput.trim();
    if (q.length < 2 || askAiLoading) return;
    setAskAiLoading(true);
    try {
      const res = await apiFetch<{ answer: string }>("/ai/assistant", {
        method: "POST",
        body: JSON.stringify({ question: q }),
      });
      setAskAiAnswer(res.answer);
      setAskAiInput("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI assistant unavailable");
    } finally {
      setAskAiLoading(false);
    }
  };

  const openAiCreate = (presetPrompt = "") => {
    setCreateStudioPrompt(presetPrompt);
    setCreateStudioOpen(true);
  };

  return (
    <div className="dark-adapt-root flex min-h-screen flex-col bg-[#fafafa] text-[#191919]">
      {/* Typeform-style 2-row Top Banner */}
      <header className="sticky top-0 z-30 border-b border-[#e8e8e8] bg-white">
        {/* Row 1: Org menu & Global Actions (56px) */}
        <div className="flex h-14 items-center justify-between px-4">
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2.5 rounded-lg px-1.5 hover:bg-[var(--bg-subtle)]"
          >
            <span className="inline-flex h-8 w-2.5 rounded-full bg-[#191919] dark:bg-white" />
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2f6f5e] text-xs font-bold text-white">
              F
            </span>
            <span className="text-sm font-semibold text-[var(--ink-primary)]">Feelform</span>
            <ChevronDown className="h-4 w-4 text-[var(--ink-secondary)]" />
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("automations")}
              className="hidden h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium text-[#3f3f3f] hover:bg-[#f2f2f2] sm:inline-flex"
            >
              <Blocks className="h-3.5 w-3.5" />
              Integrations
            </button>
            <button
              type="button"
              onClick={() => {
                if (forms[0]) {
                  router.push(`/forms/${forms[0].id}/edit`);
                } else {
                  openAiCreate();
                }
              }}
              className="hidden h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium text-[#3f3f3f] hover:bg-[#f2f2f2] sm:inline-flex"
            >
              <Palette className="h-3.5 w-3.5" />
              Brand kit
            </button>
            <ThemeToggle />
            <AccountMenu onViewPlans={() => setActiveTab("insights")} />
          </div>
        </div>

        {/* Row 2: Workspace Navigation Tabs */}
        <div className="flex h-12 items-center gap-1 overflow-x-auto px-4">
          {(
            [
              { id: "forms", label: "Forms", badge: false },
              { id: "contacts", label: "Contacts", badge: false },
              { id: "automations", label: "Automations", badge: false },
              { id: "insights", label: "Insights", badge: true },
              { id: "pages", label: "Pages", badge: false },
            ] as const
          ).map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`relative inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#f2f2f2] font-semibold text-[#191919]"
                    : "text-[#4c4c4c] hover:bg-[#f5f5f5] hover:text-[#191919]"
                }`}
              >
                {t.label}
                {t.badge && <Diamond className="h-3 w-3 fill-emerald-600 text-emerald-600" />}
                {active && (
                  <span className="absolute -bottom-2 left-2 right-2 h-0.5 rounded-full bg-[#191919]" />
                )}
              </button>
            );
          })}

          <div className="mx-2 h-5 w-px bg-[#e8e8e8]" />

          <button
            type="button"
            onClick={() =>
              openAiCreate("AI-moderated user research study on onboarding friction")
            }
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-3 text-xs font-medium text-[#4c4c4c] hover:bg-[#f5f5f5] hover:text-[#191919]"
          >
            <Sparkles className="h-3.5 w-3.5 text-purple-600" />
            Research Flow
          </button>
        </div>
      </header>

      {/* Body: Left Sidebar (256px) + Main Workspace */}
      <div className="flex flex-1">
        {/* Left Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#e8e8e8] bg-white p-4 md:flex">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => openAiCreate()}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#262627] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#191919]"
            >
              <Plus className="h-4 w-4" />
              Create form
            </button>

            <div className="border-y border-[#e8e8e8] py-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("forms");
                  setSearchBarOpen((v) => !v);
                  setTimeout(() => searchInputRef.current?.focus(), 50);
                }}
                className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-xs font-medium text-[#3f3f3f] hover:bg-[#f5f5f5]"
              >
                <Search className="h-4 w-4 text-[#6f6f6f]" />
                Search
              </button>
            </div>

            {/* Workspaces Folder List */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3f3f3f]">
                  <Folder className="h-3.5 w-3.5" />
                  Workspaces
                </span>
                <button
                  type="button"
                  onClick={() => openAiCreate()}
                  title="New form in workspace"
                  className="rounded p-1 text-[#6f6f6f] hover:bg-[#f2f2f2]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setPrivateOpen((v) => !v)}
                className="flex w-full items-center justify-between px-1 py-1 text-[11px] font-medium text-[#6f6f6f]"
              >
                <span>Private</span>
                {privateOpen ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" />
                )}
              </button>

              {privateOpen && (
                <button
                  type="button"
                  onClick={() => setActiveTab("forms")}
                  className="flex h-9 w-full items-center justify-between rounded-lg bg-[#f2f2f2] px-3 text-xs font-semibold text-[#191919]"
                >
                  <span>My workspace</span>
                  <span className="text-[11px] font-medium text-[#6f6f6f]">
                    {forms.length}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Bottom Quota + Ask Feelform AI Bar */}
          <div className="space-y-4 pt-4">
            <div className="border-t border-[#e8e8e8] pt-3">
              <div className="flex items-center justify-between text-[11px] text-[#4c4c4c]">
                <span>Responses collected</span>
                <span className="font-semibold text-[#191919]">
                  {totalResponses} / 100
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#eeeeee]">
                <div
                  className="h-full rounded-full bg-[#2f6f5e]"
                  style={{ width: `${Math.min(100, totalResponses)}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("insights")}
                className="mt-2.5 inline-flex h-7 items-center rounded-md border border-[#e2e2e4] bg-white px-2.5 text-[11px] font-medium text-[#3f3f3f] hover:bg-[#f5f5f5]"
              >
                Increase response limit
              </button>
            </div>

            {/* Subtle 3s Fy Reminder Bubble (when no active AI answer) */}
            {fyNudgeVisible && !askAiAnswer && (
              <div className="relative rounded-xl border border-purple-200/90 bg-white p-3 text-xs shadow-md transition-all dark:border-purple-500/30 dark:bg-[#1e1b24]">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-purple-700 dark:text-purple-300">
                    <Sparkles className="h-3 w-3" />
                    Hi, I&apos;m Fy — how can I help?
                  </span>
                  <button
                    type="button"
                    aria-label="Dismiss reminder"
                    onClick={dismissFyNudge}
                    className="rounded p-0.5 text-[#6f6f6f] hover:bg-[#f2f2f2] dark:text-white/60 dark:hover:bg-white/10"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
                <p className="text-[11px] leading-relaxed text-[#52525b] dark:text-[#d4d4d8]">
                  Ask or speak to generate a form, add logic jumps, or create AI images.
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      dismissFyNudge();
                      setCreateStudioOpen(true);
                    }}
                    className="rounded-md bg-purple-50 px-2 py-1 text-[10px] font-semibold text-purple-700 hover:bg-purple-100 dark:bg-purple-500/20 dark:text-purple-200"
                  >
                    Create with AI
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      dismissFyNudge();
                      void toggleAskAiVoice();
                    }}
                    className="rounded-md bg-[#f4f4f5] px-2 py-1 text-[10px] font-medium text-[#3f3f46] hover:bg-[#e4e4e7] dark:bg-white/10 dark:text-white/85"
                  >
                    Speak with Fy
                  </button>
                </div>
                <span className="absolute -bottom-1.5 left-5 h-3 w-3 rotate-45 border-r border-b border-purple-200/90 bg-white dark:border-purple-500/30 dark:bg-[#1e1b24]" />
              </div>
            )}

            {/* Ask Feelform AI Response Popover */}
            {askAiAnswer && (
              <div className="rounded-xl border border-purple-200 bg-white p-3 text-xs shadow-lg">
                <div className="mb-1 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-semibold text-purple-700">
                    <Sparkles className="h-3 w-3" />
                    Feelform AI
                  </span>
                  <button
                    type="button"
                    onClick={() => setAskAiAnswer(null)}
                    className="rounded p-0.5 text-[#6f6f6f] hover:bg-[#f2f2f2]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
                <p className="leading-relaxed text-[#3f3f3f]">{askAiAnswer}</p>
              </div>
            )}

            {/* Pinned Bottom-Left Ask Feelform AI Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleAskAi();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-purple-300 bg-white px-2.5 py-2 shadow-[0_0_0_3px_rgba(168,85,247,0.1)]"
            >
              <button
                type="button"
                onClick={toggleAskAiVoice}
                aria-label={askAiListening ? "Stop listening" : "Speak with Fy"}
                title={askAiListening ? "Stop listening" : "Speak with Fy"}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors ${
                  askAiListening
                    ? "animate-pulse bg-rose-500 text-white"
                    : "text-[#6f6f6f] hover:bg-[#f2f2f2]"
                }`}
              >
                {askAiListening ? (
                  <MicOff className="h-3.5 w-3.5" />
                ) : (
                  <Mic className="h-3.5 w-3.5" />
                )}
              </button>
              <span className="h-4 w-px bg-[#e8e8e8]" />
              <input
                type="text"
                value={askAiInput}
                onChange={(e) => setAskAiInput(e.target.value)}
                placeholder={askAiListening ? "Listening... speak now" : "Ask Feelform AI"}
                className="min-w-0 flex-1 bg-transparent text-xs text-[#191919] placeholder:text-[#847e85] focus:outline-none"
              />
              <button
                type="submit"
                disabled={askAiInput.trim().length < 2 || askAiLoading}
                aria-label="Ask Feelform AI"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#191919] text-white disabled:bg-[#e5e5e5] disabled:text-[#a3a3a3]"
              >
                {askAiLoading ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <ArrowUp className="h-3 w-3" />
                )}
              </button>
            </form>
          </div>
        </aside>

        {/* Main Workspace Area */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8">
          <div className="mx-auto max-w-[1084px]">
            {activeTab === "contacts" && <ContactsTab forms={forms} />}
            {activeTab === "automations" && <AutomationsTab forms={forms} />}
            {activeTab === "insights" && <InsightsTab forms={forms} />}
            {activeTab === "pages" && <PagesTab forms={forms} />}

            {activeTab === "forms" && (
              <div className="space-y-5">
                {/* Workspace Header Row */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <h1 className="text-2xl font-semibold tracking-tight text-[#191919]">
                      My workspace
                    </h1>
                    <button
                      type="button"
                      onClick={() => openAiCreate()}
                      className="inline-flex h-8 items-center gap-1 rounded-md bg-[#262627] px-3 text-xs font-semibold text-white md:hidden"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Create form
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(searchBarOpen || searchQuery) && (
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#847e85]" />
                        <input
                          ref={searchInputRef}
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search forms..."
                          className="h-8 w-44 rounded-lg border border-[#e2e2e4] bg-white pl-8 pr-3 text-xs focus:border-[#191919] focus:outline-none"
                        />
                      </div>
                    )}

                    <select
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(e.target.value as "created" | "updated" | "alpha")
                      }
                      aria-label="Sort forms"
                      className="h-8 rounded-lg border border-[#e2e2e4] bg-white px-2.5 text-xs font-medium text-[#3f3f3f]"
                    >
                      <option value="created">Date created</option>
                      <option value="updated">Last updated</option>
                      <option value="alpha">Alphabetical</option>
                    </select>

                    <div
                      role="radiogroup"
                      aria-label="View mode"
                      className="flex h-8 items-center rounded-lg border border-[#e2e2e4] bg-white p-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => setViewMode("list")}
                        className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium ${
                          viewMode === "list"
                            ? "bg-[#f2f2f2] text-[#191919]"
                            : "text-[#6f6f6f]"
                        }`}
                      >
                        <List className="h-3.5 w-3.5" />
                        List
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode("grid")}
                        className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium ${
                          viewMode === "grid"
                            ? "bg-[#f2f2f2] text-[#191919]"
                            : "text-[#6f6f6f]"
                        }`}
                      >
                        <LayoutGrid className="h-3.5 w-3.5" />
                        Grid
                      </button>
                    </div>
                  </div>
                </div>

                {/* Dismissible AI Suggestion Banner */}
                {!bannerDismissed && (
                  <div className="relative flex items-start gap-3.5 rounded-xl border border-[#e8e8e8] bg-white p-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <div className="flex-1 pr-6">
                      <p className="text-xs font-medium text-[#191919]">
                        Build faster with Feelform AI — describe your survey, quiz, or lead form and let AI generate every question for you.
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          openAiCreate(
                            "Customer feedback & NPS survey with conditional follow-up"
                          )
                        }
                        className="mt-2.5 inline-flex h-7 items-center rounded-md border border-[#e2e2e4] bg-white px-3 text-xs font-semibold text-[#191919] hover:bg-[#f5f5f5]"
                      >
                        Create form
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBannerDismissed(true)}
                      aria-label="Dismiss AI suggestion"
                      className="absolute right-3 top-3 rounded p-1 text-[#6f6f6f] hover:bg-[#f2f2f2]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {isLoading && (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-14 animate-pulse rounded-xl border border-[#e8e8e8] bg-white"
                      />
                    ))}
                  </div>
                )}

                {isError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                    <p className="text-sm font-medium text-red-800">
                      Could not load forms. Make sure the backend server is running.
                    </p>
                    <button
                      type="button"
                      onClick={() => void refetch()}
                      className="mt-3 rounded-md bg-red-700 px-3 py-1.5 text-xs font-medium text-white"
                    >
                      Retry
                    </button>
                  </div>
                )}

                {!isLoading && !isError && filteredForms.length === 0 && (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#e2e2e4] bg-white py-14 text-center">
                    <FileText className="h-9 w-9 text-[#a3a3a3]" />
                    <h2 className="mt-3 text-sm font-semibold">No forms found</h2>
                    <p className="mt-1 text-xs text-[#6f6f6f]">
                      Create a new form with AI or start from scratch.
                    </p>
                    <button
                      type="button"
                      onClick={() => openAiCreate()}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#262627] px-4 py-2 text-xs font-semibold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Create form
                    </button>
                  </div>
                )}

                {/* List View (Typeform Exact Table Layout) */}
                {!isLoading && !isError && filteredForms.length > 0 && viewMode === "list" && (
                  <div className="space-y-1.5">
                    {/* Table Column Headers */}
                    <div className="hidden grid-cols-12 items-center gap-3 px-3 py-1.5 text-[11px] font-medium text-[#6f6f6f] md:grid">
                      <div className="col-span-4" />
                      <div className="col-span-1 text-center">Contacts</div>
                      <div className="col-span-2 text-center">Responses</div>
                      <div className="col-span-2 text-center">Completed</div>
                      <div className="col-span-1 text-center">Updated</div>
                      <div className="col-span-1 text-center">Integrations</div>
                      <div className="col-span-1" />
                    </div>

                    {filteredForms.map((form) => (
                      <div
                        key={form.id}
                        className="relative grid grid-cols-1 items-center gap-3 rounded-xl border border-[#e8e8e8] bg-white px-3 py-2.5 transition-shadow hover:shadow-xs md:grid-cols-12"
                      >
                        {/* Title & Icon */}
                        <div className="flex min-w-0 items-center gap-3 md:col-span-4">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2f6f5e]/15 text-[#2f6f5e]">
                            <FileText className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <Link
                              href={`/forms/${form.id}/edit`}
                              className="block truncate text-sm font-medium text-[#191919] hover:underline"
                            >
                              {form.title}
                            </Link>
                            <span
                              className={`text-[10px] font-semibold uppercase ${
                                form.status === "published"
                                  ? "text-emerald-700"
                                  : "text-[#847e85]"
                              }`}
                            >
                              {form.status} · {form.question_count} q
                            </span>
                          </div>
                        </div>

                        <div className="hidden text-center text-xs text-[#6f6f6f] md:col-span-1 md:block">
                          -
                        </div>
                        <div className="hidden text-center text-xs font-medium text-[#191919] md:col-span-2 md:block">
                          {form.response_count || "-"}
                        </div>
                        <div className="hidden text-center text-xs font-medium text-[#191919] md:col-span-2 md:block">
                          {form.response_count || "-"}
                        </div>
                        <div className="hidden text-center text-xs text-[#6f6f6f] md:col-span-1 md:block">
                          {new Date(form.updated_at).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </div>
                        <div className="hidden justify-center md:col-span-1 md:flex">
                          <Link
                            href={`/forms/${form.id}/edit`}
                            title="Add integrations"
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e2e2e4] text-[#4c4c4c] hover:bg-[#f5f5f5]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </Link>
                        </div>

                        {/* Row Menu */}
                        <div className="relative flex justify-end md:col-span-1">
                          <button
                            type="button"
                            aria-label={`Actions for ${form.title}`}
                            onClick={() =>
                              setOpenMenuId(openMenuId === form.id ? null : form.id)
                            }
                            className="rounded-md p-1.5 text-[#6f6f6f] hover:bg-[#f2f2f2] hover:text-[#191919]"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>

                          {openMenuId === form.id && (
                            <div
                              onMouseLeave={() => setOpenMenuId(null)}
                              className="absolute right-0 top-8 z-20 w-44 rounded-lg border border-[#e8e8e8] bg-white py-1 shadow-lg"
                            >
                              {form.status === "published" && form.slug && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    void copyPublicLink(form.slug!);
                                  }}
                                  className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs hover:bg-[#f5f5f5]"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                  Copy link
                                </button>
                              )}
                              <Link
                                href={`/forms/${form.id}/edit`}
                                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs hover:bg-[#f5f5f5]"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Content
                              </Link>
                              <Link
                                href={`/forms/${form.id}/results`}
                                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs hover:bg-[#f5f5f5]"
                              >
                                <BarChart3 className="h-3.5 w-3.5" />
                                Results
                              </Link>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setRenameTarget(form);
                                  setRenameTitle(form.title);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs hover:bg-[#f5f5f5]"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Rename
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  duplicateMutation.mutate(form.id);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs hover:bg-[#f5f5f5]"
                              >
                                <Copy className="h-3.5 w-3.5" />
                                Duplicate
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  publishMutation.mutate({
                                    id: form.id,
                                    publish: form.status !== "published",
                                  });
                                }}
                                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs hover:bg-[#f5f5f5]"
                              >
                                <Globe className="h-3.5 w-3.5" />
                                {form.status === "published" ? "Unpublish" : "Publish"}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setDeleteTarget(form);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Grid View */}
                {!isLoading && !isError && filteredForms.length > 0 && viewMode === "grid" && (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredForms.map((form) => (
                      <div
                        key={form.id}
                        className="flex flex-col justify-between rounded-xl border border-[#e8e8e8] bg-white p-5 transition-shadow hover:shadow-md"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/forms/${form.id}/edit`}
                              className="line-clamp-2 text-base font-semibold text-[#191919] hover:underline"
                            >
                              {form.title}
                            </Link>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                form.status === "published"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-[#f2f2f2] text-[#6f6f6f]"
                              }`}
                            >
                              {form.status}
                            </span>
                          </div>
                          <p className="mt-2 text-xs text-[#6f6f6f]">
                            {form.question_count} {form.question_count === 1 ? "question" : "questions"} · {form.response_count} {form.response_count === 1 ? "response" : "responses"}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-[#e8e8e8] pt-3">
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/forms/${form.id}/edit`}
                              className="rounded-md bg-[#f2f2f2] px-2.5 py-1 text-xs font-medium hover:bg-[#e8e8e8]"
                            >
                              Edit
                            </Link>
                            <Link
                              href={`/forms/${form.id}/results`}
                              className="rounded-md px-2.5 py-1 text-xs font-medium text-[#4c4c4c] hover:bg-[#f5f5f5]"
                            >
                              Results
                            </Link>
                          </div>
                          {form.status === "published" && form.slug && (
                            <Link
                              href={`/f/${form.slug}`}
                              target="_blank"
                              className="rounded-md p-1.5 text-[#4c4c4c] hover:bg-[#f2f2f2]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Full-Page Typeform AI "What would you like to create?" Studio */}
      {createStudioOpen && (
        <CreateFormStudio
          initialPrompt={createStudioPrompt}
          onBack={() => setCreateStudioOpen(false)}
          onGenerateAI={(prompt) => aiGenerateMutation.mutate(prompt)}
          onCreateScratch={(title) => createMutation.mutate(title)}
          isGenerating={aiGenerateMutation.isPending}
          isCreatingScratch={createMutation.isPending}
        />
      )}

      {/* Rename Modal */}
      {renameTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!renameTitle.trim()) return;
              renameMutation.mutate({
                id: renameTarget.id,
                title: renameTitle.trim(),
              });
            }}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <h2 className="text-lg font-semibold">Rename form</h2>
            <input
              autoFocus
              type="text"
              value={renameTitle}
              onChange={(e) => setRenameTitle(e.target.value)}
              className="mt-4 w-full rounded-lg border border-[#e2e2e4] px-3 py-2 text-sm focus:border-[#191919] focus:outline-none"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-[#6f6f6f] hover:bg-[#f2f2f2]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!renameTitle.trim() || renameMutation.isPending}
                className="rounded-lg bg-[#191919] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold">Delete &ldquo;{deleteTarget.title}&rdquo;?</h2>
            <p className="mt-2 text-sm text-[#6f6f6f]">
              This permanently deletes the form, all its questions, and all collected responses.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-[#6f6f6f] hover:bg-[#f2f2f2]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deleteTarget.id)}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
