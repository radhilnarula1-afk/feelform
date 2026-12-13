"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Code2,
  Gem,
  Info,
  Search,
  Sparkles,
  Trash2,
  Users,
  Webhook,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/shared/lib/api";
import { newId } from "@/shared/lib/utils";
import type { FormDetail, FormSettings, WebhookConfig } from "@/shared/types/api";

interface ConnectViewProps {
  form: FormDetail;
  onUpdateSettings: (settings: FormSettings) => void;
}

interface IntegrationItem {
  id: string;
  name: string;
  description: string;
  category: string;
  iconBg: string;
  iconText: string;
  iconLabel: string;
  ctaLabel: string;
  paidBadge?: boolean;
  isLive?: boolean;
  opensModal?: "google_sheets";
  opensWebhooksTab?: boolean;
}

const CATEGORIES = [
  "All",
  "Analytics & reporting",
  "Automation",
  "CMS",
  "Collaboration",
  "Customer support",
  "Developer tools",
  "Documents",
  "File management",
  "Lead generation",
  "Marketing automation",
  "Payments",
  "Productivity",
  "Research",
  "Sales",
] as const;

const INTEGRATIONS: IntegrationItem[] = [
  {
    id: "feelform-contacts",
    name: "Feelform contacts",
    description:
      "Map form responses to create or update your contacts and trigger automations.",
    category: "Lead generation",
    iconBg: "bg-[#ede9fe]",
    iconText: "text-[#6d28d9]",
    iconLabel: "contacts",
    ctaLabel: "Manage form mapping",
  },
  {
    id: "facebook-pixel",
    name: "Facebook Pixel",
    description:
      "Add your Facebook pixel ID and get all the data you need to measure and optimize your marketing campaigns. Available on some paid plans.",
    category: "Analytics & reporting",
    iconBg: "bg-[#312e81]",
    iconText: "text-white",
    iconLabel: "</>",
    ctaLabel: "Connect",
    paidBadge: true,
  },
  {
    id: "google-sheets",
    name: "Google Sheets",
    description:
      "Send your responses straight to a Google Sheets spreadsheet in real time.",
    category: "Documents",
    iconBg: "bg-[#0f9d58]",
    iconText: "text-white",
    iconLabel: "GS",
    ctaLabel: "Connect",
    opensModal: "google_sheets",
  },
  {
    id: "excel-online",
    name: "Excel Online",
    description:
      "Send your Feelform responses to Excel Online. Turn feedback into graphs, support queries into workflows, and much more.",
    category: "Documents",
    iconBg: "bg-[#107c41]",
    iconText: "text-white",
    iconLabel: "X",
    ctaLabel: "Connect",
  },
  {
    id: "google-analytics",
    name: "Google Analytics",
    description:
      "Track form views, drop-offs, and conversion events directly in Google Analytics 4.",
    category: "Analytics & reporting",
    iconBg: "bg-[#fff3e0]",
    iconText: "text-[#e37400]",
    iconLabel: "GA",
    ctaLabel: "Connect",
  },
  {
    id: "slack",
    name: "Slack",
    description:
      "Get instant notifications in your Slack channels whenever someone submits a response.",
    category: "Collaboration",
    iconBg: "bg-[#4a154b]",
    iconText: "text-white",
    iconLabel: "#",
    ctaLabel: "Connect",
  },
  {
    id: "hubspot",
    name: "HubSpot",
    description:
      "Create and update contacts, companies, and deals in HubSpot automatically.",
    category: "Marketing automation",
    iconBg: "bg-[#ff7a59]",
    iconText: "text-white",
    iconLabel: "HS",
    ctaLabel: "Connect",
  },
  {
    id: "salesforce",
    name: "Salesforce",
    description:
      "Sync leads, cases, and survey responses directly into your Salesforce CRM.",
    category: "Sales",
    iconBg: "bg-[#00a1e0]",
    iconText: "text-white",
    iconLabel: "SF",
    ctaLabel: "Connect",
  },
  {
    id: "notion",
    name: "Notion",
    description:
      "Add new form submissions directly as rows in your Notion databases.",
    category: "Productivity",
    iconBg: "bg-[#191919]",
    iconText: "text-white",
    iconLabel: "N",
    ctaLabel: "Connect",
  },
  {
    id: "mailchimp",
    name: "Mailchimp",
    description:
      "Grow your audience by adding respondents and tags directly to Mailchimp lists.",
    category: "Marketing automation",
    iconBg: "bg-[#ffe01b]",
    iconText: "text-[#191919]",
    iconLabel: "MC",
    ctaLabel: "Connect",
  },
  {
    id: "zapier",
    name: "Zapier",
    description:
      "Connect Feelform to 6,000+ apps with automated multi-step Zaps.",
    category: "Automation",
    iconBg: "bg-[#ff4f00]",
    iconText: "text-white",
    iconLabel: "Z",
    ctaLabel: "Connect",
  },
  {
    id: "airtable",
    name: "Airtable",
    description:
      "Send structured form responses into your Airtable bases and views.",
    category: "Productivity",
    iconBg: "bg-[#18bfff]",
    iconText: "text-white",
    iconLabel: "AT",
    ctaLabel: "Connect",
  },
  {
    id: "zendesk",
    name: "Zendesk",
    description:
      "Turn customer feedback and support form submissions into Zendesk tickets.",
    category: "Customer support",
    iconBg: "bg-[#03363d]",
    iconText: "text-white",
    iconLabel: "ZD",
    ctaLabel: "Connect",
  },
  {
    id: "intercom",
    name: "Intercom",
    description:
      "Sync respondent attributes and trigger follow-up messages in Intercom.",
    category: "Customer support",
    iconBg: "bg-[#286efa]",
    iconText: "text-white",
    iconLabel: "IC",
    ctaLabel: "Connect",
  },
  {
    id: "stripe",
    name: "Stripe",
    description:
      "Collect payments, bookings, and donations directly inside your forms.",
    category: "Payments",
    iconBg: "bg-[#635bff]",
    iconText: "text-white",
    iconLabel: "S",
    ctaLabel: "Connect",
  },
  {
    id: "google-drive",
    name: "Google Drive",
    description:
      "Save uploaded files and PDF response summaries automatically to Google Drive.",
    category: "File management",
    iconBg: "bg-[#e8f0fe]",
    iconText: "text-[#1a73e8]",
    iconLabel: "GD",
    ctaLabel: "Connect",
  },
  {
    id: "webflow",
    name: "Webflow",
    description:
      "Embed and sync form submissions into Webflow CMS collections.",
    category: "CMS",
    iconBg: "bg-[#146ef5]",
    iconText: "text-white",
    iconLabel: "W",
    ctaLabel: "Connect",
  },
  {
    id: "dovetail",
    name: "Dovetail",
    description:
      "Send user research responses straight into Dovetail for qualitative tagging.",
    category: "Research",
    iconBg: "bg-[#1e1b4b]",
    iconText: "text-white",
    iconLabel: "DT",
    ctaLabel: "Connect",
  },
  {
    id: "webhooks",
    name: "Webhooks",
    description:
      "Send real-time JSON payloads to any custom endpoint whenever a response is submitted.",
    category: "Developer tools",
    iconBg: "bg-[#191919]",
    iconText: "text-white",
    iconLabel: "WH",
    ctaLabel: "Manage webhooks",
    isLive: true,
    opensWebhooksTab: true,
  },
];

export function ConnectView({ form, onUpdateSettings }: ConnectViewProps) {
  const [activeTab, setActiveTab] = useState<"integrations" | "webhooks">(
    "integrations"
  );
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [zapierPrompt, setZapierPrompt] = useState("");
  const [sheetsModalOpen, setSheetsModalOpen] = useState(false);

  // Webhooks tab state
  const webhooks = form.settings?.webhooks || [];
  const [urlInput, setUrlInput] = useState("");
  const [testingId, setTestingId] = useState<string | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: INTEGRATIONS.length };
    for (const cat of CATEGORIES) {
      if (cat !== "All") {
        counts[cat] = INTEGRATIONS.filter((i) => i.category === cat).length;
      }
    }
    return counts;
  }, []);

  const filteredIntegrations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INTEGRATIONS.filter((item) => {
      const catMatch =
        selectedCategory === "All" || item.category === selectedCategory;
      const searchMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [search, selectedCategory]);

  const addWebhook = () => {
    const clean = urlInput.trim();
    if (!/^https?:\/\//i.test(clean)) {
      toast.error("Enter a valid http:// or https:// webhook URL");
      return;
    }
    const next: WebhookConfig = {
      id: `wh_${newId().slice(0, 6)}`,
      url: clean,
      enabled: true,
    };
    onUpdateSettings({ ...form.settings, webhooks: [...webhooks, next] });
    setUrlInput("");
    toast.success("Webhook added");
  };

  const handleTestWebhook = async (hook: WebhookConfig) => {
    setTestingId(hook.id);
    try {
      const res = await apiFetch<{
        ok: boolean;
        status_code: number | null;
        elapsed_ms: number;
        error?: string;
      }>(`/forms/${form.id}/webhooks/test`, {
        method: "POST",
        body: JSON.stringify({ url: hook.url }),
      });
      if (res.ok) {
        toast.success(
          `Webhook delivered (${res.status_code}) in ${res.elapsed_ms}ms`
        );
      } else {
        toast.error(res.error || `Webhook returned HTTP ${res.status_code}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to test webhook");
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div className="flex flex-1 flex-col overflow-y-auto bg-white dark:bg-[#141218]">
      <div className="mx-auto w-full max-w-6xl px-6 py-6">
        {/* Top Sub-tabs: INTEGRATIONS | WEBHOOKS */}
        <div className="flex items-center gap-6 border-b border-[#e5e5e7] dark:border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab("integrations")}
            className={`border-b-2 pb-2.5 text-[11px] font-semibold tracking-wider uppercase transition-colors ${
              activeTab === "integrations"
                ? "border-[#191919] text-[#191919] dark:border-white dark:text-white"
                : "border-transparent text-[#6f6f6f] hover:text-[#191919] dark:text-[#a1a1aa] dark:hover:text-white"
            }`}
          >
            Integrations
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("webhooks")}
            className={`border-b-2 pb-2.5 text-[11px] font-semibold tracking-wider uppercase transition-colors ${
              activeTab === "webhooks"
                ? "border-[#191919] text-[#191919] dark:border-white dark:text-white"
                : "border-transparent text-[#6f6f6f] hover:text-[#191919] dark:text-[#a1a1aa] dark:hover:text-white"
            }`}
          >
            Webhooks {webhooks.length > 0 ? `(${webhooks.length})` : ""}
          </button>
        </div>

        {activeTab === "integrations" ? (
          <div className="mt-7 grid gap-8 lg:grid-cols-[260px_1fr]">
            {/* Left Sidebar: Heading + Search + Categories */}
            <aside className="space-y-6">
              <div>
                <h1 className="text-xl leading-snug font-semibold text-[#191919] dark:text-white">
                  Connect Feelform to your favorite apps
                </h1>
                <p className="mt-2 text-xs leading-relaxed text-[#6f6f6f] dark:text-[#a1a1aa]">
                  Create automated, efficient workflows that work for you.
                </p>
              </div>

              {/* Search Input */}
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6f6f6f]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search integrations"
                  className="w-full rounded-lg border border-[#d4d4d8] bg-white py-2 pr-8 pl-8 text-xs text-[#191919] placeholder:text-[#847e85] focus:border-[#191919] focus:outline-none dark:border-white/15 dark:bg-[#1e1b24] dark:text-white"
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearch("")}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#6f6f6f] hover:text-[#191919] dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Categories List */}
              <div>
                <h2 className="mb-2 text-xs font-semibold text-[#191919] dark:text-white">
                  Categories
                </h2>
                <ul className="space-y-0.5">
                  {CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat;
                    const count = categoryCounts[cat] ?? 0;
                    return (
                      <li key={cat}>
                        <button
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                            active
                              ? "bg-[#e9e9ec] font-semibold text-[#191919] dark:bg-white/15 dark:text-white"
                              : "text-[#4c4c4c] hover:bg-[#f5f5f5] dark:text-[#a1a1aa] dark:hover:bg-white/10"
                          }`}
                        >
                          <span>{cat}</span>
                          <span className="text-[11px] text-[#71717a] dark:text-[#a1a1aa]">
                            {count}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </aside>

            {/* Right Column: Zapier AI Card + Integration Cards */}
            <div className="space-y-4">
              {/* Featured Zapier AI Card */}
              <div className="rounded-xl border border-[#e5e5e7] bg-white p-5 shadow-2xs dark:border-white/10 dark:bg-[#1e1b24]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#4c4c4c] dark:text-purple-300" />
                    <h2 className="text-sm font-semibold text-[#191919] dark:text-white">
                      Generate a custom flow with Zapier AI
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#f2f2f2] px-2.5 py-0.5 text-[10px] font-medium text-[#6f6f6f] dark:bg-white/10 dark:text-white/70">
                    Coming soon
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#6f6f6f] dark:text-[#a1a1aa]">
                  Describe what you want to do with your data
                </p>
                <textarea
                  rows={3}
                  value={zapierPrompt}
                  onChange={(e) => setZapierPrompt(e.target.value)}
                  placeholder="E.g. When the feelform is submitted, check if leads exist in Salesforce and send details to Slack"
                  className="mt-3 w-full resize-none rounded-lg border border-[#e5e5e7] bg-white p-3 text-xs text-[#191919] placeholder:text-[#a1a1aa] focus:border-[#191919] focus:outline-none dark:border-white/15 dark:bg-[#141218] dark:text-white"
                />
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#6f6f6f] dark:text-[#a1a1aa]">
                    <span>Powered by</span>
                    <span className="font-bold tracking-tight text-[#191919] dark:text-white">
                      <span className="text-[#ff4f00]">_</span>zapier
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={!zapierPrompt.trim()}
                    onClick={() =>
                      toast.info("Zapier AI custom flow generation is coming soon!")
                    }
                    className="rounded-lg bg-[#e5e5e7] px-3.5 py-1.5 text-xs font-medium text-[#52525b] hover:bg-[#d4d4d8] disabled:opacity-60 dark:bg-white/10 dark:text-white"
                  >
                    Generate flow
                  </button>
                </div>
              </div>

              {/* Integration Cards */}
              {filteredIntegrations.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#e5e5e7] p-8 text-center text-xs text-[#6f6f6f] dark:border-white/15 dark:text-[#a1a1aa]">
                  No integrations matched &ldquo;{search}&rdquo;.
                </div>
              ) : (
                filteredIntegrations.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-[#e5e5e7] bg-white p-5 shadow-2xs sm:flex-row sm:items-center dark:border-white/10 dark:bg-[#1e1b24]"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${item.iconBg} ${item.iconText}`}
                      >
                        {item.iconLabel === "contacts" ? (
                          <Users className="h-5 w-5" />
                        ) : item.iconLabel === "</>" ? (
                          <Code2 className="h-5 w-5" />
                        ) : (
                          item.iconLabel
                        )}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-[#191919] dark:text-white">
                            {item.name}
                          </h3>
                          {item.paidBadge && (
                            <Gem className="h-3.5 w-3.5 text-emerald-600" />
                          )}
                          {item.isLive ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                              <CheckCircle2 className="h-2.5 w-2.5" />
                              Live
                            </span>
                          ) : (
                            <span className="rounded-full bg-[#f2f2f2] px-2 py-0.5 text-[10px] font-medium text-[#6f6f6f] dark:bg-white/10 dark:text-white/70">
                              Coming soon
                            </span>
                          )}
                        </div>
                        <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#6f6f6f] dark:text-[#a1a1aa]">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (item.opensWebhooksTab) {
                          setActiveTab("webhooks");
                        } else if (item.opensModal === "google_sheets") {
                          setSheetsModalOpen(true);
                        } else {
                          toast.info(`${item.name} integration is coming soon!`);
                        }
                      }}
                      className="shrink-0 rounded-lg bg-[#262627] px-4 py-2 text-xs font-medium text-white hover:bg-[#191919] dark:bg-white dark:text-[#191919] dark:hover:bg-white/90"
                    >
                      {item.ctaLabel}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          /* WEBHOOKS TAB */
          <div className="mx-auto mt-8 max-w-2xl space-y-5">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-[#191919] dark:text-white">
                <Webhook className="h-4 w-4 text-purple-600" />
                Webhooks
              </h2>
              <p className="mt-1 text-xs text-[#6f6f6f] dark:text-[#a1a1aa]">
                Automatically POST JSON response payloads to your endpoints
                whenever a respondent submits this form.
              </p>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://hooks.slack.com/services/..."
                className="flex-1 rounded-lg border border-[#d4d4d8] bg-white px-3 py-2 text-xs text-[#191919] focus:border-[#191919] focus:outline-none dark:border-white/15 dark:bg-[#1e1b24] dark:text-white"
              />
              <button
                type="button"
                onClick={addWebhook}
                className="rounded-lg bg-[#191919] px-4 py-2 text-xs font-medium text-white hover:bg-black/85 dark:bg-white dark:text-[#191919]"
              >
                Add webhook
              </button>
            </div>

            {webhooks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#e5e5e7] p-8 text-center text-xs text-[#6f6f6f] dark:border-white/15 dark:text-[#a1a1aa]">
                No webhooks configured yet. Add an endpoint above to get
                started.
              </div>
            ) : (
              <div className="space-y-2.5">
                {webhooks.map((hook) => (
                  <div
                    key={hook.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#e5e5e7] bg-white p-3.5 dark:border-white/10 dark:bg-[#1e1b24]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-xs text-[#191919] dark:text-white">
                        {hook.url}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#6f6f6f] dark:text-[#a1a1aa]">
                        {hook.enabled ? "Active on submission" : "Paused"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={testingId === hook.id}
                        onClick={() => void handleTestWebhook(hook)}
                        className="rounded-md border border-[#e5e5e7] px-2.5 py-1 text-xs font-medium hover:bg-[#f5f5f5] disabled:opacity-50 dark:border-white/15 dark:hover:bg-white/10"
                      >
                        {testingId === hook.id ? "Testing..." : "Test"}
                      </button>
                      <button
                        type="button"
                        aria-label="Delete webhook"
                        onClick={() =>
                          onUpdateSettings({
                            ...form.settings,
                            webhooks: webhooks.filter((w) => w.id !== hook.id),
                          })
                        }
                        className="rounded-md p-1.5 text-[#6f6f6f] hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Google Sheets 2-Step Modal (matches Typeform's Authorization -> Select sheet flow) */}
      {sheetsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-[#1e1b24]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#e5e5e7] px-6 py-4 dark:border-white/10">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0f9d58] text-xs font-bold text-white">
                  GS
                </span>
                <h2 className="text-base font-semibold text-[#191919] dark:text-white">
                  Google Sheets
                </h2>
                <span className="rounded-full bg-[#f2f2f2] px-2.5 py-0.5 text-[10px] font-medium text-[#6f6f6f] dark:bg-white/10 dark:text-white/70">
                  Coming soon
                </span>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSheetsModalOpen(false)}
                className="rounded p-1 text-[#6f6f6f] hover:bg-[#f2f2f2] dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="grid gap-6 p-6 md:grid-cols-[190px_1fr]">
              {/* Left Steps */}
              <div className="space-y-2">
                <div className="flex items-center gap-2.5 rounded-lg bg-[#f2f2f2] px-3 py-2 text-xs font-semibold text-[#191919] dark:bg-white/15 dark:text-white">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#191919] text-[10px] text-white dark:bg-white dark:text-[#191919]">
                    1
                  </span>
                  <span>Authorization</span>
                </div>
                <div className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#6f6f6f] dark:text-[#a1a1aa]">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#d4d4d8] text-[10px] dark:border-white/20">
                    2
                  </span>
                  <span>Select sheet</span>
                </div>
              </div>

              {/* Right Step Content */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#191919] dark:text-white">
                    Authorize a new Google Sheets account
                  </h3>
                  <p className="mt-1 text-xs text-[#6f6f6f] dark:text-[#a1a1aa]">
                    Give Google Sheets permission to connect to your Feelform
                    account.
                  </p>
                </div>

                <div className="rounded-xl border border-[#e5e5e7] p-4 dark:border-white/15">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded bg-[#0f9d58] text-[10px] font-bold text-white">
                        GS
                      </span>
                      <span className="text-xs font-medium text-[#191919] dark:text-white">
                        Authorize a new account
                      </span>
                    </div>
                    <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                      Not connected
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      toast.info("Google Sheets OAuth sync is coming soon!")
                    }
                    className="mt-3 rounded-lg bg-[#262627] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#191919] dark:bg-white dark:text-[#191919]"
                  >
                    Add account
                  </button>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/50 p-3.5 text-xs text-[#3f3f46] dark:border-sky-500/30 dark:bg-sky-950/30 dark:text-sky-100">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                  <div>
                    <p className="font-semibold text-[#191919] dark:text-white">
                      Workspace access to your Google Sheets account
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#52525b] dark:text-sky-200/80">
                      By authorizing this account, you&apos;re giving everyone
                      in this workspace access to connect this Google Sheets
                      account to their forms.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-2 border-t border-[#e5e5e7] px-6 py-3.5 dark:border-white/10">
              <button
                type="button"
                onClick={() => setSheetsModalOpen(false)}
                className="rounded-lg px-3.5 py-1.5 text-xs font-medium text-[#4c4c4c] hover:bg-[#f2f2f2] dark:text-white/80 dark:hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled
                className="rounded-lg bg-[#e5e5e7] px-4 py-1.5 text-xs font-medium text-[#71717a] opacity-70 dark:bg-white/10 dark:text-white/50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
