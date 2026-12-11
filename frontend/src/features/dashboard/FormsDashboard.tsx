"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  BarChart3,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  MoreHorizontal,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { apiFetch } from "@/shared/lib/api";
import type { FormDetail, FormSummary, PublishResult } from "@/shared/types/api";

export function FormsDashboard() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [aiOpen, setAiOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [renameTarget, setRenameTarget] = useState<FormSummary | null>(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<FormSummary | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const { data: forms, isLoading, isError, refetch } = useQuery({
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
      setCreateOpen(false);
      setNewTitle("");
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
      setAiOpen(false);
      setAiPrompt("");
      toast.success("AI form generated!");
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

  const copyPublicLink = async (slug: string) => {
    const url = `${window.location.origin}/f/${slug}`;
    await navigator.clipboard.writeText(url);
    toast.success("Public link copied to clipboard");
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#191919] text-sm font-bold text-white">
              F
            </div>
            <span className="text-lg font-semibold tracking-tight">Feelform</span>
            <span className="hidden rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-secondary)] sm:inline-block">
              My Workspace
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAiOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-white px-3.5 py-2 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
            >
              <Sparkles className="h-4 w-4 text-purple-600" />
              Generate with AI
            </button>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#191919] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-black/85"
            >
              <Plus className="h-4 w-4" />
              Create form
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Your forms</h1>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Build conversational forms, share public links, and review responses.
            </p>
          </div>
        </div>

        {isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-white p-5"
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

        {!isLoading && !isError && forms && forms.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-white py-16 text-center">
            <FileText className="h-10 w-10 text-[var(--ink-muted)]" />
            <h2 className="mt-3 text-base font-semibold">No forms yet</h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Create your first conversational form to get started.
            </p>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#191919] px-4 py-2 text-sm font-medium text-white"
            >
              <Plus className="h-4 w-4" />
              Create form
            </button>
          </div>
        )}

        {!isLoading && !isError && forms && forms.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {forms.map((form) => (
              <div
                key={form.id}
                className="group relative flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-white p-5 transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/forms/${form.id}/edit`}
                      className="line-clamp-2 text-base font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-primary)]"
                    >
                      {form.title}
                    </Link>

                    <div className="relative">
                      <button
                        type="button"
                        aria-label={`Actions for ${form.title}`}
                        onClick={() =>
                          setOpenMenuId(openMenuId === form.id ? null : form.id)
                        }
                        className="rounded-md p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>

                      {openMenuId === form.id && (
                        <div
                          onMouseLeave={() => setOpenMenuId(null)}
                          className="absolute right-0 z-30 mt-1 w-44 rounded-lg border border-[var(--border-subtle)] bg-white py-1 shadow-lg"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              setRenameTarget(form);
                              setRenameTitle(form.title);
                            }}
                            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-[var(--bg-subtle)]"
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
                            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-[var(--bg-subtle)]"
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
                            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-[var(--bg-subtle)]"
                          >
                            <Globe className="h-3.5 w-3.5" />
                            {form.status === "published" ? "Unpublish" : "Publish"}
                          </button>
                          <hr className="my-1 border-[var(--border-subtle)]" />
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              setDeleteTarget(form);
                            }}
                            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        form.status === "published"
                          ? "bg-[#E6F4EA] text-[#137333]"
                          : "bg-[#F1F3F4] text-[#5F6368]"
                      }`}
                    >
                      {form.status === "published" ? "Published" : "Draft"}
                    </span>
                    <span className="text-xs text-[var(--ink-secondary)]">
                      {form.question_count} {form.question_count === 1 ? "question" : "questions"}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)]">·</span>
                    <span className="text-xs text-[var(--ink-secondary)]">
                      {form.response_count} {form.response_count === 1 ? "response" : "responses"}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/forms/${form.id}/edit`}
                      className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                    >
                      Edit
                    </Link>
                    <Link
                      href={`/forms/${form.id}/results`}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                    >
                      <BarChart3 className="h-3.5 w-3.5" />
                      Results
                    </Link>
                  </div>

                  {form.status === "published" && form.slug && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void copyPublicLink(form.slug!)}
                        title="Copy public link"
                        className="rounded-md p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <Link
                        href={`/f/${form.slug}`}
                        target="_blank"
                        title="Open public form"
                        className="rounded-md p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* AI Generate Form Modal */}
      {aiOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Generate form with AI"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (aiPrompt.trim().length < 5) return;
              aiGenerateMutation.mutate(aiPrompt.trim());
            }}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
              <h2 className="text-lg font-semibold">Generate form with Groq AI</h2>
            </div>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Describe what you want to ask and AI will build the questions for you.
            </p>
            <textarea
              autoFocus
              rows={3}
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g. Post-event feedback survey for a developer conference with rating, track dropdown, and open feedback"
              className="mt-4 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm focus:border-[#191919] focus:outline-none"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAiOpen(false)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={aiPrompt.trim().length < 5 || aiGenerateMutation.isPending}
                className="rounded-lg bg-[#191919] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {aiGenerateMutation.isPending ? "Generating..." : "Generate form"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Form Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create a new form"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTitle.trim()) return;
              createMutation.mutate(newTitle.trim());
            }}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <h2 className="text-lg font-semibold">Create a new form</h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Give your form a title. You can change it anytime.
            </p>
            <input
              autoFocus
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Customer Satisfaction Survey"
              className="mt-4 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm focus:border-[#191919] focus:outline-none"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!newTitle.trim() || createMutation.isPending}
                className="rounded-lg bg-[#191919] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {createMutation.isPending ? "Creating..." : "Create form"}
              </button>
            </div>
          </form>
        </div>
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
              className="mt-4 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm focus:border-[#191919] focus:outline-none"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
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
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              This permanently deletes the form, all its questions, and all collected responses.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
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
