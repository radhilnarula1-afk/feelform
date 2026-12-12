"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  FlaskConical,
  Loader2,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { API_BASE_URL, apiFetch } from "@/shared/lib/api";
import { ThemeToggle } from "@/shared/ui/ThemeToggle";
import type {
  FormDetail,
  FormStats,
  QuestionStats,
  ResponseDetail,
  ResponsesPage,
} from "@/shared/types/api";

function QuestionSummaryCard({ stat }: { stat: QuestionStats }) {
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[var(--ink-primary)]">
            {stat.title || "Untitled question"}
            {stat.deleted && (
              <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                deleted
              </span>
            )}
          </h3>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            {stat.answered} {stat.answered === 1 ? "answer" : "answers"}
          </p>
        </div>
      </div>

      <div className="mt-4">
        {(stat.type === "multiple_choice" || stat.type === "dropdown") &&
          stat.counts && (
            <div className="space-y-2.5">
              {stat.counts.map((c) => (
                <div key={c.choice_id} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span>{c.label}</span>
                    <span className="text-[var(--ink-secondary)]">
                      {c.count} ({Math.round(c.percent * 100)}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full bg-[#191919]"
                      style={{ width: `${Math.round(c.percent * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

        {(stat.type === "rating" || stat.type === "opinion_scale" || stat.type === "nps") && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                {stat.type === "rating" && (
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                )}
                <span className="text-2xl font-bold">
                  {stat.average !== null && stat.average !== undefined
                    ? stat.average
                    : "—"}
                </span>
                <span className="text-xs text-[var(--ink-secondary)]">average</span>
              </div>
              {stat.type === "nps" && stat.nps_score !== undefined && stat.nps_score !== null && (
                <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  NPS Score: {stat.nps_score}
                </div>
              )}
            </div>
            {stat.distribution && (
              <div className="space-y-1.5">
                {Object.entries(stat.distribution).map(([score, cnt]) => {
                  const pct = stat.answered ? Math.round((cnt / stat.answered) * 100) : 0;
                  return (
                    <div key={score} className="flex items-center gap-2 text-xs">
                      <span className="w-5 font-medium">{score}</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                        <div
                          className="h-full rounded-full bg-amber-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-[var(--ink-secondary)]">
                        {cnt}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {(stat.type === "yes_no" || stat.type === "legal") && (
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-[var(--bg-subtle)] p-3">
              <div className="text-xs text-[var(--ink-secondary)]">
                {stat.type === "legal" ? "Accepted" : "Yes"}
              </div>
              <div className="mt-1 text-xl font-bold">{stat.yes ?? 0}</div>
            </div>
            <div className="rounded-lg bg-[var(--bg-subtle)] p-3">
              <div className="text-xs text-[var(--ink-secondary)]">
                {stat.type === "legal" ? "Declined" : "No"}
              </div>
              <div className="mt-1 text-xl font-bold">{stat.no ?? 0}</div>
            </div>
          </div>
        )}

        {stat.type === "number" && (
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg bg-[var(--bg-subtle)] p-3">
              <div className="text-xs text-[var(--ink-secondary)]">Min</div>
              <div className="mt-1 text-lg font-bold">{stat.min ?? "—"}</div>
            </div>
            <div className="rounded-lg bg-[var(--bg-subtle)] p-3">
              <div className="text-xs text-[var(--ink-secondary)]">Avg</div>
              <div className="mt-1 text-lg font-bold">{stat.average ?? "—"}</div>
            </div>
            <div className="rounded-lg bg-[var(--bg-subtle)] p-3">
              <div className="text-xs text-[var(--ink-secondary)]">Max</div>
              <div className="mt-1 text-lg font-bold">{stat.max ?? "—"}</div>
            </div>
          </div>
        )}

        {(stat.type === "short_text" ||
          stat.type === "long_text" ||
          stat.type === "email" ||
          stat.type === "date" ||
          stat.type === "phone" ||
          stat.type === "website") && (
          <ul className="space-y-1.5">
            {stat.samples && stat.samples.length > 0 ? (
              stat.samples.map((s, i) => (
                <li
                  key={i}
                  className="rounded-md bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                >
                  {s}
                </li>
              ))
            ) : (
              <li className="text-xs text-[var(--ink-muted)]">No answers yet.</li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

export function ResultsView({ formId }: { formId: string }) {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"summary" | "responses">("summary");
  const [page, setPage] = useState(1);
  const [selectedResponseId, setSelectedResponseId] = useState<string | null>(null);
  const [insights, setInsights] = useState<{
    headline: string;
    highlights: string[];
    action_items: string[];
  } | null>(null);

  const insightsMutation = useMutation({
    mutationFn: () =>
      apiFetch<{
        headline: string;
        highlights: string[];
        action_items: string[];
      }>(`/forms/${formId}/ai-insights`, { method: "POST" }),
    onSuccess: (data) => setInsights(data),
    onError: (err: Error) => toast.error(err.message),
  });

  const { data: form } = useQuery({
    queryKey: ["form", formId],
    queryFn: () => apiFetch<FormDetail>(`/forms/${formId}`),
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["stats", formId],
    queryFn: () => apiFetch<FormStats>(`/forms/${formId}/stats`),
  });

  const { data: responsesPage, isLoading: respLoading } = useQuery({
    queryKey: ["responses", formId, page],
    queryFn: () =>
      apiFetch<ResponsesPage>(`/forms/${formId}/responses?page=${page}&page_size=20`),
  });

  const { data: detail, isLoading: detailLoading } = useQuery({
    queryKey: ["response-detail", formId, selectedResponseId],
    queryFn: () =>
      apiFetch<ResponseDetail>(`/forms/${formId}/responses/${selectedResponseId}`),
    enabled: Boolean(selectedResponseId),
  });

  const firstQuestion = form?.questions[0];

  return (
    <div className="dark-adapt-root min-h-screen bg-[var(--bg-canvas)]">
      {/* Header */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-white px-4">
        <div className="flex items-center gap-3">
          <Link
            href="/forms"
            className="rounded-md p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
            title="Back to forms"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <span className="truncate text-sm font-semibold">
            {form?.title || "Form Results"}
          </span>
        </div>

        <nav className="hidden items-center gap-1 rounded-lg bg-[var(--bg-subtle)] p-1 sm:flex">
          <Link
            href={`/forms/${formId}/edit`}
            className="rounded-md px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            Create
          </Link>
          <span className="rounded-md bg-white px-3 py-1 text-xs font-semibold shadow-sm">
            Results
          </span>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={async () => {
              try {
                await apiFetch(`/forms/${formId}/test-response`, { method: "POST" });
                await queryClient.invalidateQueries({ queryKey: ["stats", formId] });
                await queryClient.invalidateQueries({ queryKey: ["responses", formId] });
                toast.success("Test response generated");
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Failed to generate test response");
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)]"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            Generate test response
          </button>
          <a
            href={`${API_BASE_URL}/api/forms/${formId}/responses/export.csv`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Top Metrics */}
        {stats && (
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-4">
              <div className="text-xs font-medium text-[var(--ink-secondary)]">
                Views
              </div>
              <div className="mt-1 text-2xl font-bold">{stats.views ?? stats.total_responses}</div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-4">
              <div className="text-xs font-medium text-[var(--ink-secondary)]">
                Starts
              </div>
              <div className="mt-1 text-2xl font-bold">{stats.starts ?? stats.total_responses}</div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-4">
              <div className="text-xs font-medium text-[var(--ink-secondary)]">
                Submissions
              </div>
              <div className="mt-1 text-2xl font-bold">{stats.completed}</div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-4">
              <div className="text-xs font-medium text-[var(--ink-secondary)]">
                Completion rate
              </div>
              <div className="mt-1 text-2xl font-bold">
                {Math.round(stats.completion_rate * 100)}%
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-4">
              <div className="text-xs font-medium text-[var(--ink-secondary)]">
                Avg time
              </div>
              <div className="mt-1 text-2xl font-bold">
                {stats.avg_completion_seconds != null ? `${stats.avg_completion_seconds}s` : "—"}
              </div>
            </div>
          </div>
        )}

        {/* Sub-tabs */}
        <div className="mb-6 flex gap-6 border-b border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => setTab("summary")}
            className={`pb-3 text-sm font-semibold ${
              tab === "summary"
                ? "border-b-2 border-[#191919] text-[var(--ink-primary)]"
                : "text-[var(--ink-secondary)]"
            }`}
          >
            Summary
          </button>
          <button
            type="button"
            onClick={() => setTab("responses")}
            className={`pb-3 text-sm font-semibold ${
              tab === "responses"
                ? "border-b-2 border-[#191919] text-[var(--ink-primary)]"
                : "text-[var(--ink-secondary)]"
            }`}
          >
            Responses ({stats?.total_responses ?? 0})
          </button>
        </div>

        {tab === "summary" && (
          <>
            {/* AI Insights Card */}
            {stats && stats.total_responses > 0 && (
              <div className="mb-6 rounded-xl border border-purple-200 bg-gradient-to-br from-purple-50/80 to-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-purple-600" />
                    <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                      AI Response Insights (Groq)
                    </h2>
                  </div>
                  <button
                    type="button"
                    disabled={insightsMutation.isPending}
                    onClick={() => insightsMutation.mutate()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#191919] px-3 py-1.5 text-xs font-medium text-white hover:bg-black/85 disabled:opacity-50"
                  >
                    {insightsMutation.isPending ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Analyzing...
                      </>
                    ) : insights ? (
                      "Refresh insights"
                    ) : (
                      "Generate AI Summary"
                    )}
                  </button>
                </div>
                {insights && (
                  <div className="mt-4 space-y-3 text-sm">
                    <p className="font-medium text-[var(--ink-primary)]">
                      {insights.headline}
                    </p>
                    {insights.highlights.length > 0 && (
                      <ul className="list-disc space-y-1 pl-5 text-xs text-[var(--ink-secondary)]">
                        {insights.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    )}
                    {insights.action_items.length > 0 && (
                      <div className="pt-1">
                        <span className="text-xs font-semibold text-purple-800">
                          Recommended actions:
                        </span>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-[var(--ink-secondary)]">
                          {insights.action_items.map((a, i) => (
                            <li key={i}>{a}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {statsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-[var(--ink-muted)]" />
              </div>
            ) : stats && stats.questions.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {stats.questions.map((qs) => (
                  <QuestionSummaryCard key={qs.question_id} stat={qs} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-white py-12 text-center text-sm text-[var(--ink-secondary)]">
                No questions or responses yet.
              </div>
            )}
          </>
        )}

        {tab === "responses" && (
          <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white">
            {respLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-[var(--ink-muted)]" />
              </div>
            ) : responsesPage && responsesPage.items.length > 0 ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs uppercase text-[var(--ink-secondary)]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Submitted</th>
                        {firstQuestion && (
                          <th className="px-4 py-3 font-medium">
                            {firstQuestion.title}
                          </th>
                        )}
                        <th className="px-4 py-3 font-medium">Answers</th>
                        <th className="px-4 py-3 text-right font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {responsesPage.items.map((item) => (
                        <tr
                          key={item.id}
                          onClick={() => setSelectedResponseId(item.id)}
                          className="cursor-pointer hover:bg-[var(--bg-canvas)]"
                        >
                          <td className="whitespace-nowrap px-4 py-3 text-xs text-[var(--ink-secondary)]">
                            {item.submitted_at
                              ? new Date(item.submitted_at).toLocaleString()
                              : "—"}
                          </td>
                          {firstQuestion && (
                            <td className="max-w-xs truncate px-4 py-3 font-medium">
                              {item.preview[firstQuestion.id] || "—"}
                            </td>
                          )}
                          <td className="px-4 py-3 text-xs text-[var(--ink-secondary)]">
                            {item.answer_count}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedResponseId(item.id);
                              }}
                              className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-3 text-xs text-[var(--ink-secondary)]">
                  <span>
                    Page {responsesPage.page} of{" "}
                    {Math.max(1, Math.ceil(responsesPage.total / responsesPage.page_size))}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="rounded border border-[var(--border-subtle)] p-1 disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={page * responsesPage.page_size >= responsesPage.total}
                      onClick={() => setPage((p) => p + 1)}
                      className="rounded border border-[var(--border-subtle)] p-1 disabled:opacity-40"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="py-12 text-center text-sm text-[var(--ink-secondary)]">
                No responses submitted yet.
              </div>
            )}
          </div>
        )}
      </main>

      {/* Response Detail Slide-Over Drawer */}
      {selectedResponseId && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
              <div>
                <h2 className="text-base font-semibold">Response details</h2>
                {detail?.submitted_at && (
                  <p className="text-xs text-[var(--ink-secondary)]">
                    {new Date(detail.submitted_at).toLocaleString()}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedResponseId(null)}
                className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {detailLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-5 w-5 animate-spin text-[var(--ink-muted)]" />
                </div>
              ) : detail ? (
                <dl className="space-y-5">
                  {detail.answers.map((ans) => (
                    <div key={ans.question_id} className="space-y-1">
                      <dt className="text-xs font-medium text-[var(--ink-secondary)]">
                        {ans.question_title}
                        {ans.deleted && " (deleted)"}
                      </dt>
                      <dd className="text-sm font-medium text-[var(--ink-primary)]">
                        {ans.display_value || (
                          <span className="italic text-[var(--ink-muted)]">
                            Skipped
                          </span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
