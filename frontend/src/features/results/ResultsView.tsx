"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowDown,
  BarChart3,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  FlaskConical,
  Gem,
  Hash,
  LayoutGrid,
  List,
  Loader2,
  Monitor,
  Quote,
  Search,
  Sparkles,
  Star,
  Tag,
  X,
} from "lucide-react";
import { API_BASE_URL, apiFetch } from "@/shared/lib/api";
import { AccountMenu } from "@/shared/ui/AccountMenu";
import { FyLogo } from "@/shared/ui/FyLogo";
import { ThemeToggle } from "@/shared/ui/ThemeToggle";
import type {
  FormDetail,
  FormStats,
  QuestionStats,
  ResponseDetail,
  ResponsesPage,
} from "@/shared/types/api";

type ResultsTab = "insights" | "performance" | "summary" | "responses";

function formatDurationMMSS(seconds?: number | null) {
  if (seconds == null || !Number.isFinite(seconds)) return "00:00";
  const s = Math.max(0, Math.round(seconds));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function getQuestionBadgeColor(type: string) {
  switch (type) {
    case "multiple_choice":
    case "dropdown":
      return "bg-[#ede9fe] text-[#6d28d9]";
    case "rating":
    case "opinion_scale":
    case "nps":
      return "bg-[#fef3c7] text-[#b45309]";
    default:
      return "bg-[#dbeafe] text-[#1d4ed8]";
  }
}

function TypeformQuestionSummaryCard({
  stat,
  index,
  totalResponses,
  displayMode,
}: {
  stat: QuestionStats;
  index: number;
  totalResponses: number;
  displayMode: "count" | "percent";
}) {
  const [search, setSearch] = useState("");
  const [chartType, setChartType] = useState<"bar" | "list">("bar");

  const isChoice = stat.type === "multiple_choice" || stat.type === "dropdown";
  const isScale =
    stat.type === "rating" || stat.type === "opinion_scale" || stat.type === "nps";
  const isText =
    stat.type === "short_text" ||
    stat.type === "long_text" ||
    stat.type === "email" ||
    stat.type === "date" ||
    stat.type === "phone" ||
    stat.type === "website" ||
    stat.type === "file_upload";

  const filteredSamples = (stat.samples || []).filter((s) =>
    !search.trim() ? true : s.toLowerCase().includes(search.trim().toLowerCase())
  );

  const maxChoiceCount = Math.max(
    1,
    ...(stat.counts || []).map((c) => c.count)
  );

  return (
    <div className="rounded-xl border border-[#e5e5e7] bg-white p-6 shadow-2xs dark:border-white/10 dark:bg-[#1e1b24]">
      {/* Question Header */}
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 inline-flex shrink-0 items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold ${getQuestionBadgeColor(
            stat.type
          )}`}
        >
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-[#191919] dark:text-white">
            {stat.title || "Untitled question"}
            {stat.deleted && (
              <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                deleted
              </span>
            )}
          </h3>
          <p className="mt-0.5 text-xs text-[#6f6f6f] dark:text-[#a1a1aa]">
            {stat.answered} out of {totalResponses}{" "}
            {totalResponses === 1 ? "person" : "people"} answered this question.
          </p>
        </div>
      </div>

      {/* Text-like Question Quote Cards + Search */}
      {isText && (
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-64">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#847e85]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search responses"
                className="w-full rounded-lg border border-[#e5e5e7] bg-white py-1.5 pr-3 pl-8 text-xs text-[#191919] placeholder:text-[#847e85] focus:border-[#191919] focus:outline-none dark:border-white/15 dark:bg-[#141218] dark:text-white"
              />
            </div>
            <span className="text-xs text-[#6f6f6f] dark:text-[#a1a1aa]">
              {filteredSamples.length}{" "}
              {filteredSamples.length === 1 ? "result" : "results"}
            </span>
          </div>

          {filteredSamples.length > 0 ? (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {filteredSamples.map((sample, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-[#e5e5e7] bg-[#fafafa] p-3.5 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <Quote className="h-3.5 w-3.5 text-[#a1a1aa]" />
                  <p className="mt-1.5 text-xs font-medium text-[#191919] dark:text-white">
                    {sample}
                  </p>
                  <p className="mt-2 text-[11px] text-[#847e85]">
                    Submitted response
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#847e85]">No matching answers yet.</p>
          )}
        </div>
      )}

      {/* Multiple Choice / Dropdown: Vertical Purple Bar Chart or Horizontal List */}
      {isChoice && stat.counts && (
        <div className="mt-5 border-t border-[#f0f0f2] pt-4 dark:border-white/10">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="inline-flex rounded-lg bg-[#f4f4f5] p-0.5 dark:bg-white/10">
              <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-[#191919] shadow-2xs dark:bg-[#141218] dark:text-white">
                Overview
              </span>
              <button
                type="button"
                onClick={() => toast.info("Response trends over time are coming soon!")}
                className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium text-[#6f6f6f] hover:text-[#191919] dark:text-[#a1a1aa]"
              >
                <Tag className="h-3 w-3" />
                Trends
              </button>
            </div>

            <div className="inline-flex items-center rounded-lg border border-[#e5e5e7] p-0.5 dark:border-white/15">
              <button
                type="button"
                title="List view"
                onClick={() => setChartType("list")}
                className={`rounded-md p-1.5 ${
                  chartType === "list"
                    ? "bg-[#f2f2f2] text-[#191919] dark:bg-white/15 dark:text-white"
                    : "text-[#6f6f6f]"
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Bar chart"
                onClick={() => setChartType("bar")}
                className={`rounded-md p-1.5 ${
                  chartType === "bar"
                    ? "bg-[#f2f2f2] text-[#191919] dark:bg-white/15 dark:text-white"
                    : "text-[#6f6f6f]"
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {chartType === "bar" ? (
            <div className="pt-4">
              <div className="flex h-44 items-end gap-4 border-b border-[#e5e5e7] px-2 pb-1 dark:border-white/15">
                {stat.counts.map((c) => {
                  const pct = Math.round(c.percent * 100);
                  const barHeight = Math.max(
                    4,
                    Math.round((c.count / maxChoiceCount) * 140)
                  );
                  return (
                    <div
                      key={c.choice_id}
                      className="flex flex-1 flex-col items-center justify-end gap-1"
                    >
                      <span className="text-[11px] font-semibold text-[#6d28d9] dark:text-purple-300">
                        {displayMode === "percent" ? `${pct}%` : c.count}
                      </span>
                      <div
                        className="w-full max-w-[96px] rounded-t-md bg-[#a855f7] transition-all"
                        style={{
                          height: `${c.count === 0 ? 3 : barHeight}px`,
                          opacity: c.count === 0 ? 0.35 : 1,
                        }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex gap-4 px-2">
                {stat.counts.map((c) => (
                  <div
                    key={c.choice_id}
                    className="flex-1 truncate text-center text-[11px] text-[#52525b] dark:text-[#a1a1aa]"
                    title={c.label}
                  >
                    {c.label}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {stat.counts.map((c) => {
                const pct = Math.round(c.percent * 100);
                return (
                  <div key={c.choice_id} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span>{c.label}</span>
                      <span className="text-[#6f6f6f] dark:text-[#a1a1aa]">
                        {displayMode === "percent"
                          ? `${pct}%`
                          : `${c.count} (${pct}%)`}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#f2f2f2] dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#a855f7]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Rating / Opinion Scale / NPS */}
      {isScale && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              {stat.type === "rating" && (
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
              )}
              <span className="text-2xl font-bold text-[#191919] dark:text-white">
                {stat.average !== null && stat.average !== undefined
                  ? stat.average
                  : "—"}
              </span>
              <span className="text-xs text-[#6f6f6f] dark:text-[#a1a1aa]">
                average
              </span>
            </div>
            {stat.type === "nps" &&
              stat.nps_score !== undefined &&
              stat.nps_score !== null && (
                <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                  NPS Score: {stat.nps_score}
                </div>
              )}
          </div>
          {stat.distribution && (
            <div className="space-y-1.5">
              {Object.entries(stat.distribution).map(([score, cnt]) => {
                const pct = stat.answered
                  ? Math.round((cnt / stat.answered) * 100)
                  : 0;
                return (
                  <div key={score} className="flex items-center gap-2 text-xs">
                    <span className="w-6 font-medium">{score}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#f2f2f2] dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#a855f7]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-[#6f6f6f] dark:text-[#a1a1aa]">
                      {displayMode === "percent" ? `${pct}%` : cnt}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Yes/No or Legal */}
      {(stat.type === "yes_no" || stat.type === "legal") && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-[#fafafa] p-3 dark:bg-white/5">
            <div className="text-xs text-[#6f6f6f] dark:text-[#a1a1aa]">
              {stat.type === "legal" ? "Accepted" : "Yes"}
            </div>
            <div className="mt-1 text-xl font-bold text-[#191919] dark:text-white">
              {stat.yes ?? 0}
            </div>
          </div>
          <div className="rounded-lg bg-[#fafafa] p-3 dark:bg-white/5">
            <div className="text-xs text-[#6f6f6f] dark:text-[#a1a1aa]">
              {stat.type === "legal" ? "Declined" : "No"}
            </div>
            <div className="mt-1 text-xl font-bold text-[#191919] dark:text-white">
              {stat.no ?? 0}
            </div>
          </div>
        </div>
      )}

      {/* Number */}
      {stat.type === "number" && (
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-lg bg-[#fafafa] p-3 dark:bg-white/5">
            <div className="text-xs text-[#6f6f6f]">Min</div>
            <div className="mt-1 text-lg font-bold">{stat.min ?? "—"}</div>
          </div>
          <div className="rounded-lg bg-[#fafafa] p-3 dark:bg-white/5">
            <div className="text-xs text-[#6f6f6f]">Avg</div>
            <div className="mt-1 text-lg font-bold">{stat.average ?? "—"}</div>
          </div>
          <div className="rounded-lg bg-[#fafafa] p-3 dark:bg-white/5">
            <div className="text-xs text-[#6f6f6f]">Max</div>
            <div className="mt-1 text-lg font-bold">{stat.max ?? "—"}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ResultsView({ formId }: { formId: string }) {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<ResultsTab>("performance");
  const [displayMode, setDisplayMode] = useState<"count" | "percent">("count");
  const [page, setPage] = useState(1);
  const [selectedResponseId, setSelectedResponseId] = useState<string | null>(
    null
  );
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
      apiFetch<ResponsesPage>(
        `/forms/${formId}/responses?page=${page}&page_size=20`
      ),
  });

  const { data: detail, isLoading: detailLoading } = useQuery({
    queryKey: ["response-detail", formId, selectedResponseId],
    queryFn: () =>
      apiFetch<ResponseDetail>(
        `/forms/${formId}/responses/${selectedResponseId}`
      ),
    enabled: Boolean(selectedResponseId),
  });

  const firstQuestion = form?.questions[0];

  return (
    <div className="dark-adapt-root min-h-screen bg-[#fafafa] dark:bg-[#111015]">
      {/* Top Header (matches Typeform's Forms > Title | Content Workflow Connect Share Results) */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-white px-4 dark:bg-[#191720]">
        <div className="flex min-w-0 items-center gap-2 text-xs">
          <Link
            href="/forms"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium text-[#4c4c4c] hover:bg-[#f2f2f2] dark:text-white/80 dark:hover:bg-white/10"
          >
            <FyLogo className="h-4 w-4 text-[#191919] dark:text-white" />
            <span>Forms</span>
          </Link>
          <span className="text-[#a1a1aa]">&gt;</span>
          <span className="truncate text-sm font-semibold text-[#191919] dark:text-white">
            {form?.title || "Form Results"}
          </span>
        </div>

        <nav className="hidden items-center gap-1 rounded-lg bg-[var(--bg-subtle)] p-1 md:flex">
          <Link
            href={`/forms/${formId}/edit`}
            className="rounded-md px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            Content
          </Link>
          <Link
            href={`/forms/${formId}/edit`}
            className="rounded-md px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            Workflow
          </Link>
          <Link
            href={`/forms/${formId}/edit`}
            className="rounded-md px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            Connect
          </Link>
          <Link
            href={`/forms/${formId}/edit`}
            className="rounded-md px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            Share
          </Link>
          <span className="rounded-md bg-white px-3 py-1 text-xs font-semibold text-[#191919] shadow-sm">
            Results
          </span>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={async () => {
              try {
                await apiFetch(`/forms/${formId}/test-response`, {
                  method: "POST",
                });
                await queryClient.invalidateQueries({
                  queryKey: ["stats", formId],
                });
                await queryClient.invalidateQueries({
                  queryKey: ["responses", formId],
                });
                toast.success("Test response generated");
              } catch (err) {
                toast.error(
                  err instanceof Error
                    ? err.message
                    : "Failed to generate test response"
                );
              }
            }}
            className="hidden items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)] sm:inline-flex"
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
          <AccountMenu showViewPlans={false} />
        </div>
      </header>

      {/* Secondary Sub-tab Bar: Smart Insights | Form performance | Response summary | Responses [n] */}
      <div className="border-b border-[#e5e5e7] bg-white px-6 dark:border-white/10 dark:bg-[#191720]">
        <div className="mx-auto flex max-w-5xl items-center gap-6 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab("insights")}
            className={`inline-flex items-center gap-1.5 border-b-2 py-3 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === "insights"
                ? "border-[#191919] font-semibold text-[#191919] dark:border-white dark:text-white"
                : "border-transparent text-[#6f6f6f] hover:text-[#191919] dark:text-[#a1a1aa]"
            }`}
          >
            <span>Smart Insights</span>
            <Gem className="h-3.5 w-3.5 text-emerald-600" />
          </button>

          <button
            type="button"
            onClick={() => setTab("performance")}
            className={`border-b-2 py-3 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === "performance"
                ? "border-[#191919] font-semibold text-[#191919] dark:border-white dark:text-white"
                : "border-transparent text-[#6f6f6f] hover:text-[#191919] dark:text-[#a1a1aa]"
            }`}
          >
            Form performance
          </button>

          <button
            type="button"
            onClick={() => setTab("summary")}
            className={`border-b-2 py-3 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === "summary"
                ? "border-[#191919] font-semibold text-[#191919] dark:border-white dark:text-white"
                : "border-transparent text-[#6f6f6f] hover:text-[#191919] dark:text-[#a1a1aa]"
            }`}
          >
            Response summary
          </button>

          <button
            type="button"
            onClick={() => setTab("responses")}
            className={`inline-flex items-center gap-1.5 border-b-2 py-3 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === "responses"
                ? "border-[#191919] font-semibold text-[#191919] dark:border-white dark:text-white"
                : "border-transparent text-[#6f6f6f] hover:text-[#191919] dark:text-[#a1a1aa]"
            }`}
          >
            <span>Responses</span>
            <span className="rounded bg-[#f2f2f2] px-1.5 py-0.5 text-[10px] font-semibold text-[#3f3f46] dark:bg-white/10 dark:text-white">
              {stats?.total_responses ?? responsesPage?.total ?? 0}
            </span>
          </button>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* TAB 1: SMART INSIGHTS */}
        {tab === "insights" && (
          <div className="space-y-6">
            <div className="border-b border-[#e5e5e7] pb-4 dark:border-white/10">
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold text-[#191919] dark:text-white">
                  Smart Insights
                </h1>
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300">
                  <Sparkles className="h-3 w-3" />
                </span>
              </div>
              <p className="mt-1 text-xs text-[#6f6f6f] dark:text-[#a1a1aa]">
                Discover trends and compare results from across your form.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e5e5e7] bg-[#f4f9f8] p-8 dark:border-white/10 dark:bg-[#192224]">
              <div className="grid items-center gap-8 md:grid-cols-[1fr_320px]">
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-[#191919] dark:text-white">
                    See what your data is telling you
                  </h2>
                  <p className="max-w-md text-xs leading-relaxed text-[#52525b] dark:text-[#d4d4d8]">
                    Get AI-powered analysis to highlight topics, sentiment
                    patterns and comparative breakdown across your responses.
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={
                        insightsMutation.isPending ||
                        !stats ||
                        stats.total_responses === 0
                      }
                      onClick={() => insightsMutation.mutate()}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0d6e58] px-4 py-2 text-xs font-semibold text-white hover:bg-[#095544] disabled:opacity-50"
                    >
                      {insightsMutation.isPending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      {insights ? "Regenerate AI Insights" : "Analyze with Groq AI"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        toast.info("Cross-form Smart Insights comparison is coming soon!")
                      }
                      className="rounded-lg border border-[#d4d4d8] bg-white px-4 py-2 text-xs font-medium text-[#191919] hover:bg-[#f5f5f5] dark:border-white/15 dark:bg-white/10 dark:text-white"
                    >
                      Learn more
                    </button>
                  </div>
                  <p className="text-[11px] text-[#0d6e58] dark:text-emerald-300">
                    Powered by Groq AI · Multi-form comparison coming soon
                  </p>
                </div>

                {/* Right Mint Illustration Card */}
                <div className="rounded-2xl bg-[#bde0db] p-6 dark:bg-[#1f3b38]">
                  <div className="grid grid-cols-2 gap-2.5">
                    {[1, 2, 3, 4].map((n) => (
                      <div
                        key={n}
                        className="flex items-center gap-2 rounded-lg bg-white p-2.5 shadow-xs dark:bg-[#1e1b24]"
                      >
                        <span className="h-4 w-4 rounded bg-[#d1fae5]" />
                        <span className="h-2 w-12 rounded bg-[#d4d4d8]" />
                      </div>
                    ))}
                  </div>
                  <div className="my-2 flex justify-center">
                    <ArrowDown className="h-4 w-4 text-[#0d6e58] dark:text-emerald-300" />
                  </div>
                  <div className="rounded-xl bg-white p-3.5 shadow-sm dark:bg-[#1e1b24]">
                    <span className="inline-flex items-center gap-1 rounded bg-purple-100 px-2 py-0.5 text-[10px] font-semibold text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
                      <Sparkles className="h-2.5 w-2.5" />
                      AI-powered analysis
                    </span>
                    <div className="mt-2.5 space-y-1.5">
                      <div className="h-2 w-full rounded bg-[#e4e4e7] dark:bg-white/15" />
                      <div className="h-2 w-4/5 rounded bg-[#e4e4e7] dark:bg-white/15" />
                    </div>
                  </div>
                </div>
              </div>

              {insights && (
                <div className="mt-6 space-y-3 rounded-xl border border-purple-200 bg-white p-5 dark:border-purple-500/30 dark:bg-[#1e1b24]">
                  <p className="text-sm font-semibold text-[#191919] dark:text-white">
                    {insights.headline}
                  </p>
                  {insights.highlights.length > 0 && (
                    <ul className="list-disc space-y-1 pl-5 text-xs text-[#52525b] dark:text-[#d4d4d8]">
                      {insights.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  )}
                  {insights.action_items.length > 0 && (
                    <div className="border-t border-[#e5e5e7] pt-3 dark:border-white/10">
                      <p className="text-xs font-semibold text-purple-700 dark:text-purple-300">
                        Recommended next steps
                      </p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-[#52525b] dark:text-[#d4d4d8]">
                        {insights.action_items.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: FORM PERFORMANCE */}
        {tab === "performance" && (
          <div className="space-y-6">
            <div className="border-b border-[#e5e5e7] pb-4 dark:border-white/10">
              <h1 className="text-lg font-semibold text-[#191919] dark:text-white">
                Form performance
              </h1>
              <p className="mt-1 text-xs text-[#6f6f6f] dark:text-[#a1a1aa]">
                Key metrics that show how your form is doing.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5e5e7] bg-white px-3 py-1.5 text-xs font-medium text-[#191919] dark:border-white/15 dark:bg-[#1e1b24] dark:text-white"
              >
                <Calendar className="h-3.5 w-3.5 text-[#6f6f6f]" />
                All time
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5e5e7] bg-white px-3 py-1.5 text-xs font-medium text-[#191919] dark:border-white/15 dark:bg-[#1e1b24] dark:text-white"
              >
                <Monitor className="h-3.5 w-3.5 text-[#6f6f6f]" />
                All devices
                <ChevronDown className="h-3.5 w-3.5 text-[#6f6f6f]" />
              </button>
            </div>

            {/* At a glance 5-card grid */}
            <div>
              <h2 className="mb-3 text-sm font-semibold text-[#191919] dark:text-white">
                At a glance
              </h2>
              {stats ? (
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
                  <div className="rounded-xl border border-[#e5e5e7] bg-white p-4 dark:border-white/10 dark:bg-[#1e1b24]">
                    <div className="text-xs font-medium text-[#6f6f6f] dark:text-[#a1a1aa]">
                      Views
                    </div>
                    <div className="mt-3 text-2xl font-semibold text-[#191919] dark:text-white">
                      {stats.views ?? stats.total_responses}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#e5e5e7] bg-white p-4 dark:border-white/10 dark:bg-[#1e1b24]">
                    <div className="text-xs font-medium text-[#6f6f6f] dark:text-[#a1a1aa]">
                      Starts
                    </div>
                    <div className="mt-3 text-2xl font-semibold text-[#191919] dark:text-white">
                      {stats.starts ?? stats.total_responses}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#e5e5e7] bg-white p-4 dark:border-white/10 dark:bg-[#1e1b24]">
                    <div className="text-xs font-medium text-[#6f6f6f] dark:text-[#a1a1aa]">
                      Submissions
                    </div>
                    <div className="mt-3 text-2xl font-semibold text-[#191919] dark:text-white">
                      {stats.completed}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#e5e5e7] bg-white p-4 dark:border-white/10 dark:bg-[#1e1b24]">
                    <div className="text-xs font-medium text-[#6f6f6f] dark:text-[#a1a1aa]">
                      Completion rate
                    </div>
                    <div className="mt-3 text-2xl font-semibold text-[#191919] dark:text-white">
                      {Math.round(stats.completion_rate * 100)}%
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#e5e5e7] bg-white p-4 dark:border-white/10 dark:bg-[#1e1b24]">
                    <div className="text-xs font-medium text-[#6f6f6f] dark:text-[#a1a1aa]">
                      Time to complete
                    </div>
                    <div className="mt-3 text-2xl font-semibold text-[#191919] dark:text-white">
                      {formatDurationMMSS(stats.avg_completion_seconds)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-5 w-5 animate-spin text-[#847e85]" />
                </div>
              )}
            </div>

            {/* Drop-off Funnel Promo Card (matches screenshot 1) */}
            <div className="rounded-2xl border border-[#e5e5e7] bg-[#f4f9f8] p-8 dark:border-white/10 dark:bg-[#192224]">
              <div className="grid items-center gap-8 md:grid-cols-[1fr_320px]">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold text-[#191919] dark:text-white">
                      See where users drop off
                    </h2>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#6f6f6f] dark:bg-white/10 dark:text-white/70">
                      Coming soon
                    </span>
                  </div>
                  <p className="max-w-md text-xs leading-relaxed text-[#52525b] dark:text-[#d4d4d8]">
                    Identify the questions where people stop responding so you
                    can optimize your form.
                  </p>
                  <div className="flex items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        toast.info("Question-by-question drop-off funnel is coming soon!")
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0d6e58] px-4 py-2 text-xs font-semibold text-white hover:bg-[#095544]"
                    >
                      <Gem className="h-3.5 w-3.5" />
                      Coming soon
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("summary")}
                      className="rounded-lg border border-[#d4d4d8] bg-white px-4 py-2 text-xs font-medium text-[#191919] hover:bg-[#f5f5f5] dark:border-white/15 dark:bg-white/10 dark:text-white"
                    >
                      View summary
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#bde0db] p-5 dark:bg-[#1f3b38]">
                  <div className="rounded-xl bg-white p-3 shadow-xs dark:bg-[#1e1b24]">
                    <p className="text-xs font-medium text-[#191919] dark:text-white">
                      {firstQuestion?.title || "Ready for the event of the year?"}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#6f6f6f]">
                      {stats?.views ?? 0} views
                    </p>
                  </div>
                  <div className="my-2 flex justify-center">
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-medium text-rose-700">
                      ↓ Drop-off tracking
                    </span>
                  </div>
                  <div className="rounded-xl bg-white p-3 shadow-xs dark:bg-[#1e1b24]">
                    <p className="text-xs font-medium text-[#191919] dark:text-white">
                      {form?.questions[1]?.title || "What's your full name?"}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#6f6f6f]">
                      {stats?.completed ?? 0} completed
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: RESPONSE SUMMARY */}
        {tab === "summary" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e5e7] pb-4 dark:border-white/10">
              <div>
                <h1 className="text-lg font-semibold text-[#191919] dark:text-white">
                  Response summary
                </h1>
                <p className="mt-1 text-xs text-[#6f6f6f] dark:text-[#a1a1aa]">
                  A breakdown of form responses and key takeaways for each
                  question.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab("insights")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5e5e7] bg-white px-3 py-1.5 text-xs font-medium text-[#191919] hover:bg-[#f5f5f5] dark:border-white/15 dark:bg-[#1e1b24] dark:text-white"
              >
                <Sparkles className="h-3.5 w-3.5 text-purple-600" />
                Smart Insights
              </button>
            </div>

            {/* Summary Filter / # % Toolbar */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-lg border border-[#e5e5e7] bg-white p-0.5 dark:border-white/15 dark:bg-[#1e1b24]">
                <button
                  type="button"
                  title="Show counts"
                  onClick={() => setDisplayMode("count")}
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${
                    displayMode === "count"
                      ? "bg-[#f2f2f2] text-[#191919] dark:bg-white/15 dark:text-white"
                      : "text-[#6f6f6f]"
                  }`}
                >
                  <Hash className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Show percentages"
                  onClick={() => setDisplayMode("percent")}
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${
                    displayMode === "percent"
                      ? "bg-[#f2f2f2] text-[#191919] dark:bg-white/15 dark:text-white"
                      : "text-[#6f6f6f]"
                  }`}
                >
                  %
                </button>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5e5e7] bg-white px-3 py-1.5 text-xs font-medium text-[#191919] dark:border-white/15 dark:bg-[#1e1b24] dark:text-white">
                <Calendar className="h-3.5 w-3.5 text-[#6f6f6f]" />
                All time
              </span>
              <button
                type="button"
                onClick={() => toast.info("Advanced response filters are coming soon!")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5e5e7] bg-white px-3 py-1.5 text-xs font-medium text-[#191919] hover:bg-[#f5f5f5] dark:border-white/15 dark:bg-[#1e1b24] dark:text-white"
              >
                <Filter className="h-3.5 w-3.5 text-[#6f6f6f]" />
                Filters
              </button>
            </div>

            {statsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-5 w-5 animate-spin text-[#847e85]" />
              </div>
            ) : stats && stats.questions.length > 0 ? (
              <div className="space-y-4">
                {stats.questions.map((qStat, idx) => (
                  <TypeformQuestionSummaryCard
                    key={qStat.question_id}
                    stat={qStat}
                    index={idx}
                    totalResponses={stats.total_responses}
                    displayMode={displayMode}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#e5e5e7] bg-white p-10 text-center text-xs text-[#6f6f6f] dark:border-white/15 dark:bg-[#1e1b24]">
                No responses yet. Share your form or generate a test response
                above.
              </div>
            )}
          </div>
        )}

        {/* TAB 4: RESPONSES TABLE */}
        {tab === "responses" && (
          <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white dark:bg-[#1e1b24]">
            {respLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-5 w-5 animate-spin text-[var(--ink-muted)]" />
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
                        <th className="px-4 py-3 text-right font-medium">
                          Action
                        </th>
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
                    {Math.max(
                      1,
                      Math.ceil(responsesPage.total / responsesPage.page_size)
                    )}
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
                      disabled={
                        page * responsesPage.page_size >= responsesPage.total
                      }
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
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:bg-[#1e1b24]">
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
