"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  ExternalLink,
  Globe,
  Sparkles,
  Users,
  Webhook,
} from "lucide-react";
import { apiFetch } from "@/shared/lib/api";
import type { FormSummary, ResponsesPage } from "@/shared/types/api";

export function ContactsTab({ forms }: { forms: FormSummary[] }) {
  const { data: contacts = [], isLoading } = useQuery({
    queryKey: ["workspace-contacts", forms.map((f) => f.id).join(",")],
    queryFn: async () => {
      const list: { id: string; email: string; formTitle: string; submittedAt: string }[] = [];
      for (const f of forms.slice(0, 8)) {
        try {
          const page = await apiFetch<ResponsesPage>(
            `/forms/${f.id}/responses?page=1&page_size=20`
          );
          for (const item of page.items) {
            const emailVal = Object.values(item.preview).find((v) =>
              /@/.test(String(v))
            );
            if (emailVal) {
              list.push({
                id: item.id,
                email: String(emailVal),
                formTitle: f.title,
                submittedAt: item.submitted_at || item.started_at,
              });
            }
          }
        } catch {
          // ignore individual form fetch errors
        }
      }
      return list;
    },
    enabled: forms.length > 0,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[#191919]">Contacts</h1>
          <p className="text-xs text-[#6f6f6f]">
            Automatically collected from email answers across your forms.
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e8e8e8] bg-white">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-[#6f6f6f]">Loading contacts...</div>
        ) : contacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <Users className="h-8 w-8 text-[#a3a3a3]" />
            <p className="mt-2 text-sm font-medium text-[#191919]">No contacts yet</p>
            <p className="mt-1 text-xs text-[#6f6f6f]">
              Add an Email question to any form to populate contacts automatically.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e8e8e8] bg-[#fafafa] text-[#6f6f6f]">
              <tr>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Source Form</th>
                <th className="px-4 py-3 font-medium">Collected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e8e8e8]">
              {contacts.map((c) => (
                <tr key={c.id} className="hover:bg-[#fafafa]">
                  <td className="px-4 py-3 font-medium text-[#191919]">{c.email}</td>
                  <td className="px-4 py-3 text-[#4c4c4c]">{c.formTitle}</td>
                  <td className="px-4 py-3 text-[#6f6f6f]">
                    {new Date(c.submittedAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function AutomationsTab({ forms }: { forms: FormSummary[] }) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-[#191919]">Automations &amp; Webhooks</h1>
        <p className="text-xs text-[#6f6f6f]">
          Configure submission webhooks and automated triggers on any form.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {forms.map((f) => (
          <div
            key={f.id}
            className="flex flex-col justify-between rounded-xl border border-[#e8e8e8] bg-white p-4"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f2f2f2] text-[#191919]">
                <Webhook className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[#191919]">{f.title}</h3>
                <p className="mt-0.5 text-xs text-[#6f6f6f]">
                  {f.response_count} {f.response_count === 1 ? "submission" : "submissions"}
                </p>
              </div>
            </div>
            <Link
              href={`/forms/${f.id}/edit`}
              className="mt-4 inline-flex items-center justify-center rounded-lg border border-[#e2e2e4] px-3 py-1.5 text-xs font-medium text-[#191919] hover:bg-[#fafafa]"
            >
              Configure webhooks in Builder
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export function InsightsTab({ forms }: { forms: FormSummary[] }) {
  const totalResponses = forms.reduce((acc, f) => acc + f.response_count, 0);
  const publishedCount = forms.filter((f) => f.status === "published").length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-[#191919]">Workspace Insights</h1>
        <p className="text-xs text-[#6f6f6f]">
          Cross-form performance overview across all forms in your workspace.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e8e8e8] bg-white p-4">
          <p className="text-xs text-[#6f6f6f]">Total Forms</p>
          <p className="mt-1 text-2xl font-bold text-[#191919]">{forms.length}</p>
        </div>
        <div className="rounded-xl border border-[#e8e8e8] bg-white p-4">
          <p className="text-xs text-[#6f6f6f]">Published Live</p>
          <p className="mt-1 text-2xl font-bold text-[#191919]">{publishedCount}</p>
        </div>
        <div className="rounded-xl border border-[#e8e8e8] bg-white p-4">
          <p className="text-xs text-[#6f6f6f]">Total Responses</p>
          <p className="mt-1 text-2xl font-bold text-[#191919]">{totalResponses}</p>
        </div>
      </div>

      <div className="rounded-xl border border-[#e8e8e8] bg-white p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#191919]">
          <BarChart3 className="h-4 w-4" />
          Per-Form Results &amp; Groq AI Insights
        </h2>
        <div className="divide-y divide-[#e8e8e8]">
          {forms.map((f) => (
            <div key={f.id} className="flex items-center justify-between py-2.5 text-xs">
              <div>
                <span className="font-semibold text-[#191919]">{f.title}</span>
                <span className="ml-2 text-[#6f6f6f]">{f.response_count} responses</span>
              </div>
              <Link
                href={`/forms/${f.id}/results`}
                className="inline-flex items-center gap-1 rounded-md border border-[#e2e2e4] px-2.5 py-1 font-medium text-[#191919] hover:bg-[#fafafa]"
              >
                <Sparkles className="h-3 w-3 text-purple-600" />
                Open Results &amp; AI
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PagesTab({ forms }: { forms: FormSummary[] }) {
  const published = forms.filter((f) => f.status === "published" && f.slug);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-[#191919]">Pages &amp; Published Links</h1>
        <p className="text-xs text-[#6f6f6f]">
          All live, shareable conversational form pages in your workspace.
        </p>
      </div>

      {published.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#e8e8e8] bg-white p-12 text-center text-xs text-[#6f6f6f]">
          No published forms yet. Publish a form in the builder to get a public page.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {published.map((f) => (
            <div
              key={f.id}
              className="flex flex-col justify-between rounded-xl border border-[#e8e8e8] bg-white p-4"
            >
              <div>
                <div className="flex items-center gap-2 text-emerald-700">
                  <Globe className="h-4 w-4" />
                  <span className="text-[11px] font-semibold uppercase">Live</span>
                </div>
                <h3 className="mt-2 text-sm font-semibold text-[#191919]">{f.title}</h3>
                <p className="mt-0.5 truncate font-mono text-[11px] text-[#6f6f6f]">
                  /f/{f.slug}
                </p>
              </div>
              <Link
                href={`/f/${f.slug}`}
                target="_blank"
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#191919] px-3 py-1.5 text-xs font-medium text-white hover:bg-black/85"
              >
                Open live page
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
