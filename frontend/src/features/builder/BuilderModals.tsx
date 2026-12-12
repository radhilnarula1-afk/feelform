"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  GitBranch,
  Palette,
  Plus,
  Send,
  Settings2,
  Sliders,
  Trash2,
  Webhook,
  X,
} from "lucide-react";
import { apiFetch } from "@/shared/lib/api";
import { THEME_PRESETS, resolveTheme } from "@/shared/lib/themes";
import { newId } from "@/shared/lib/utils";
import type {
  FormDetail,
  FormSettings,
  FormTheme,
  LogicOperator,
  LogicRule,
  WebhookConfig,
} from "@/shared/types/api";

interface ModalProps {
  form: FormDetail;
  onClose: () => void;
  onUpdateTheme: (theme: FormTheme) => void;
  onUpdateSettings: (settings: FormSettings) => void;
}

export function LogicModal({
  form,
  onClose,
  onUpdateSettings,
}: Omit<ModalProps, "onUpdateTheme">) {
  const rules = form.settings?.logic || [];
  const hiddenFields = form.settings?.hiddenFields || [];
  const [newField, setNewField] = useState("");

  const addRule = () => {
    if (form.questions.length === 0) return;
    const first = form.questions[0];
    const nextRule: LogicRule = {
      id: `logic_${newId().slice(0, 6)}`,
      sourceQuestionId: first.id,
      operator: "equals",
      value: "",
      target: form.questions[1]?.id || "__thank_you__",
    };
    onUpdateSettings({ ...form.settings, logic: [...rules, nextRule] });
  };

  const updateRule = (id: string, patch: Partial<LogicRule>) => {
    onUpdateSettings({
      ...form.settings,
      logic: rules.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    });
  };

  const deleteRule = (id: string) => {
    onUpdateSettings({
      ...form.settings,
      logic: rules.filter((r) => r.id !== id),
    });
  };

  const addHiddenField = () => {
    const clean = newField.trim().replace(/[^a-zA-Z0-9_-]/g, "_");
    if (!clean || hiddenFields.includes(clean)) return;
    onUpdateSettings({
      ...form.settings,
      hiddenFields: [...hiddenFields, clean],
    });
    setNewField("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-[var(--accent-primary)]" />
            <h2 className="text-base font-semibold">Workflow &amp; Logic Jumps</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-[var(--bg-subtle)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">Conditional Branching</h3>
                <p className="text-xs text-[var(--ink-muted)]">
                  Jump to a specific question or the Thank-You screen based on an answer.
                </p>
              </div>
              <button
                type="button"
                onClick={addRule}
                disabled={form.questions.length === 0}
                className="inline-flex items-center gap-1 rounded-lg bg-[#191919] px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
                Add rule
              </button>
            </div>

            {rules.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[var(--border-subtle)] p-6 text-center text-xs text-[var(--ink-muted)]">
                No logic rules yet. Questions will play in sequential order.
              </div>
            ) : (
              <div className="space-y-2.5">
                {rules.map((rule) => (
                  <div
                    key={rule.id}
                    className="grid grid-cols-1 gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 sm:grid-cols-12 sm:items-center"
                  >
                    <select
                      value={rule.sourceQuestionId}
                      onChange={(e) => updateRule(rule.id, { sourceQuestionId: e.target.value })}
                      className="rounded border border-[var(--border-subtle)] bg-white px-2 py-1.5 text-xs sm:col-span-4"
                    >
                      {form.questions.map((q, i) => (
                        <option key={q.id} value={q.id}>
                          Q{i + 1}: {q.title.slice(0, 28) || "Untitled"}
                        </option>
                      ))}
                    </select>

                    <select
                      value={rule.operator}
                      onChange={(e) =>
                        updateRule(rule.id, { operator: e.target.value as LogicOperator })
                      }
                      className="rounded border border-[var(--border-subtle)] bg-white px-2 py-1.5 text-xs sm:col-span-2"
                    >
                      <option value="equals">equals</option>
                      <option value="not_equals">not equals</option>
                      <option value="contains">contains</option>
                      <option value="gt">&gt;</option>
                      <option value="lt">&lt;</option>
                      <option value="is_answered">is answered</option>
                    </select>

                    <input
                      type="text"
                      value={rule.value}
                      disabled={rule.operator === "is_answered"}
                      onChange={(e) => updateRule(rule.id, { value: e.target.value })}
                      placeholder="Value / label"
                      className="rounded border border-[var(--border-subtle)] bg-white px-2 py-1.5 text-xs disabled:opacity-40 sm:col-span-2"
                    />

                    <select
                      value={rule.target}
                      onChange={(e) => updateRule(rule.id, { target: e.target.value })}
                      className="rounded border border-[var(--border-subtle)] bg-white px-2 py-1.5 text-xs sm:col-span-3"
                    >
                      {form.questions.map((q, i) => (
                        <option key={q.id} value={q.id}>
                          Go to Q{i + 1}: {q.title.slice(0, 22) || "Untitled"}
                        </option>
                      ))}
                      <option value="__thank_you__">Go to Thank-You Screen</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => deleteRule(rule.id)}
                      className="justify-self-end rounded p-1.5 text-[var(--ink-muted)] hover:text-red-600 sm:col-span-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <hr className="border-[var(--border-subtle)]" />

          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold">Hidden Fields (URL Parameters)</h3>
            <p className="text-xs text-[var(--ink-muted)]">
              Capture URL query parameters (e.g. <code>?utm_source=linkedin</code>) and recall them with <code>@utm_source</code>.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={newField}
                onChange={(e) => setNewField(e.target.value)}
                placeholder="e.g. utm_source or email"
                className="flex-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={addHiddenField}
                className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)]"
              >
                Add field
              </button>
            </div>
            {hiddenFields.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {hiddenFields.map((field) => (
                  <span
                    key={field}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium"
                  >
                    @{field}
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({
                          ...form.settings,
                          hiddenFields: hiddenFields.filter((f) => f !== field),
                        })
                      }
                      className="text-[var(--ink-muted)] hover:text-red-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DesignModal({
  form,
  onClose,
  onUpdateTheme,
}: Omit<ModalProps, "onUpdateSettings">) {
  const theme = resolveTheme(form.theme);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-[var(--accent-primary)]" />
            <h2 className="text-base font-semibold">Design &amp; Themes</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-[var(--bg-subtle)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              Theme Gallery
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {THEME_PRESETS.map((preset) => {
                const active = theme.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onUpdateTheme(preset.theme)}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      active
                        ? "border-[#191919] ring-2 ring-[#191919]/15"
                        : "border-[var(--border-subtle)] hover:border-[#191919]/50"
                    }`}
                  >
                    <div
                      className="mb-2 flex h-14 items-end justify-between rounded-lg p-2.5"
                      style={{ backgroundColor: preset.theme.backgroundColor }}
                    >
                      <span
                        className="text-xs font-semibold"
                        style={{ color: preset.theme.textColor }}
                      >
                        Aa
                      </span>
                      <span
                        className="rounded px-2 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: preset.theme.buttonColor,
                          color: preset.theme.buttonTextColor,
                        }}
                      >
                        OK
                      </span>
                    </div>
                    <p className="text-xs font-semibold">{preset.name}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-[var(--border-subtle)]" />

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: "Background", key: "backgroundColor" as const },
              { label: "Question text", key: "textColor" as const },
              { label: "Button fill", key: "buttonColor" as const },
              { label: "Button text", key: "buttonTextColor" as const },
            ].map((item) => (
              <label key={item.key} className="space-y-1.5 text-xs font-medium">
                <span className="block text-[var(--ink-secondary)]">{item.label}</span>
                <div className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] p-1.5">
                  <input
                    type="color"
                    value={theme[item.key]}
                    onChange={(e) =>
                      onUpdateTheme({ ...theme, presetId: "custom", [item.key]: e.target.value })
                    }
                    className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-[11px]">{theme[item.key]}</span>
                </div>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
                Font family
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["sans", "serif", "mono"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => onUpdateTheme({ ...theme, fontFamily: f })}
                    className={`rounded-lg border py-2 text-xs font-medium capitalize ${
                      theme.fontFamily === f
                        ? "border-[#191919] bg-[#191919] text-white"
                        : "border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
                Button radius
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["sharp", "rounded", "pill"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => onUpdateTheme({ ...theme, cornerRadius: r })}
                    className={`rounded-lg border py-2 text-xs font-medium capitalize ${
                      theme.cornerRadius === r
                        ? "border-[#191919] bg-[#191919] text-white"
                        : "border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ConnectWebhooksModal({
  form,
  onClose,
  onUpdateSettings,
}: Omit<ModalProps, "onUpdateTheme">) {
  const webhooks = form.settings?.webhooks || [];
  const [urlInput, setUrlInput] = useState("");
  const [testingId, setTestingId] = useState<string | null>(null);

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
  };

  const handleTest = async (hook: WebhookConfig) => {
    setTestingId(hook.id);
    try {
      const res = await apiFetch<{ ok: boolean; status_code: number | null; elapsed_ms: number; error?: string }>(
        `/forms/${form.id}/webhooks/test`,
        { method: "POST", body: JSON.stringify({ url: hook.url }) }
      );
      if (res.ok) {
        toast.success(`Webhook delivered (${res.status_code}) in ${res.elapsed_ms}ms`);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <div className="flex items-center gap-2">
            <Webhook className="h-4 w-4 text-[var(--accent-primary)]" />
            <h2 className="text-base font-semibold">Connect &amp; Webhooks</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-[var(--bg-subtle)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <p className="text-xs text-[var(--ink-secondary)]">
            Automatically POST JSON response payloads to your endpoints whenever a respondent submits this form.
          </p>
          <div className="flex gap-2">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://hooks.slack.com/services/..."
              className="flex-1 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={addWebhook}
              className="rounded-lg bg-[#191919] px-3.5 py-2 text-xs font-medium text-white"
            >
              Add webhook
            </button>
          </div>

          {webhooks.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border-subtle)] p-6 text-center text-xs text-[var(--ink-muted)]">
              No webhooks configured yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {webhooks.map((hook) => (
                <div
                  key={hook.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-xs font-medium">{hook.url}</p>
                    <label className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-[var(--ink-secondary)]">
                      <input
                        type="checkbox"
                        checked={hook.enabled}
                        onChange={(e) =>
                          onUpdateSettings({
                            ...form.settings,
                            webhooks: webhooks.map((w) =>
                              w.id === hook.id ? { ...w, enabled: e.target.checked } : w
                            ),
                          })
                        }
                        className="accent-[var(--accent-primary)]"
                      />
                      Enabled
                    </label>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={testingId === hook.id}
                      onClick={() => void handleTest(hook)}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                    >
                      <Send className="h-3 w-3" />
                      {testingId === hook.id ? "Testing..." : "Test"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({
                          ...form.settings,
                          webhooks: webhooks.filter((w) => w.id !== hook.id),
                        })
                      }
                      className="rounded p-1.5 text-[var(--ink-muted)] hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function FormSettingsModal({
  form,
  onClose,
  onUpdateSettings,
}: Omit<ModalProps, "onUpdateTheme">) {
  const display = form.settings?.display || {};
  const access = form.settings?.access || {};

  const setDisplay = (key: string, val: boolean) => {
    onUpdateSettings({
      ...form.settings,
      display: { ...display, [key]: val },
    });
  };

  const setAccess = (patch: Record<string, unknown>) => {
    onUpdateSettings({
      ...form.settings,
      access: { ...access, ...patch },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <div className="flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-[var(--accent-primary)]" />
            <h2 className="text-base font-semibold">Form Settings</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-[var(--bg-subtle)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <div className="space-y-3">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              <Sliders className="h-3.5 w-3.5" />
              Display
            </h3>
            {[
              { key: "showProgressBar", label: "Progress bar", def: true },
              { key: "showQuestionNumber", label: "Question numbers", def: true },
              { key: "showRequiredAsterisk", label: "Asterisks (*) on required", def: true },
              { key: "showLetters", label: "Keycap letters (A, B, Y, N)", def: true },
              { key: "showNavigationArrows", label: "Navigation arrows", def: true },
            ].map((item) => (
              <label key={item.key} className="flex items-center justify-between text-sm">
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={(display as Record<string, boolean | undefined>)[item.key] ?? item.def}
                  onChange={(e) => setDisplay(item.key, e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent-primary)]"
                />
              </label>
            ))}
          </div>

          <hr className="border-[var(--border-subtle)]" />

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              Access &amp; Scheduling
            </h3>
            <label className="flex items-center justify-between text-sm">
              <span>Accepting new responses</span>
              <input
                type="checkbox"
                checked={access.isOpen ?? true}
                onChange={(e) => setAccess({ isOpen: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent-primary)]"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-[var(--ink-secondary)]">
                  Response limit
                </label>
                <input
                  type="number"
                  min={1}
                  value={access.responseLimit ?? ""}
                  onChange={(e) =>
                    setAccess({
                      responseLimit: e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                  placeholder="Unlimited"
                  className="w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--ink-secondary)]">
                  Close date
                </label>
                <input
                  type="date"
                  value={access.closeAt ? access.closeAt.slice(0, 10) : ""}
                  onChange={(e) =>
                    setAccess({
                      closeAt: e.target.value ? `${e.target.value}T23:59:59Z` : "",
                    })
                  }
                  className="w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-[var(--ink-secondary)]">
                Closed form message
              </label>
              <input
                type="text"
                value={access.closedMessage || ""}
                onChange={(e) => setAccess({ closedMessage: e.target.value })}
                placeholder="This form is no longer accepting responses."
                className="w-full rounded-md border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ShareEmbedModal({
  form,
  publicUrl,
  publishing,
  onUnpublish,
  onClose,
}: {
  form: FormDetail;
  publicUrl: string;
  publishing: boolean;
  onUnpublish: () => void;
  onClose: () => void;
}) {
  const [embedMode, setEmbedMode] = useState<"standard" | "fullpage" | "popup">("standard");

  const embedSnippet =
    embedMode === "fullpage"
      ? `<iframe src="${publicUrl}" style="position:fixed;inset:0;width:100%;height:100%;border:0;" title="${form.title}"></iframe>`
      : embedMode === "popup"
        ? `<button onclick="window.open('${publicUrl}','feelform','width=520,height=680')">Open ${form.title}</button>`
        : `<iframe src="${publicUrl}" style="width:100%;height:560px;border:0;border-radius:12px;" title="${form.title}"></iframe>`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-700">
            <Check className="h-5 w-5" />
            <h2 className="text-base font-semibold">Share &amp; Embed</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-xs text-[var(--ink-secondary)]">
          Anyone with this link can fill out your form without logging in.
        </p>

        <div className="mt-3 flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2">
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

        <div className="mt-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)]">
              <Code2 className="h-3.5 w-3.5" />
              Embed in web page
            </span>
            <div className="flex gap-1 rounded-md bg-[var(--bg-subtle)] p-0.5 text-[11px]">
              {(["standard", "fullpage", "popup"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setEmbedMode(m)}
                  className={`rounded px-2 py-0.5 capitalize ${
                    embedMode === m ? "bg-white font-semibold shadow-xs" : "text-[var(--ink-secondary)]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <pre className="overflow-x-auto rounded-lg bg-[#191919] p-3 text-[11px] text-white/90">
            <code>{embedSnippet}</code>
          </pre>
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard.writeText(embedSnippet);
              toast.success("Embed snippet copied");
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline"
          >
            <Copy className="h-3 w-3" />
            Copy embed code
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            disabled={publishing}
            onClick={onUnpublish}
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
  );
}
