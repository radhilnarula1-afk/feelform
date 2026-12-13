"use client";

import { useState } from "react";
import {
  Check,
  ChevronDown,
  Code2,
  Copy,
  ExternalLink,
  Gem,
  Link2,
  Loader2,
  Mail,
  Mic,
  MicOff,
  Pencil,
  QrCode,
  Send,
  Share2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/shared/lib/api";
import { useVoiceInput } from "@/shared/lib/useVoiceInput";
import { FyLogo } from "@/shared/ui/FyLogo";
import type { FormDetail } from "@/shared/types/api";

interface ShareViewProps {
  form: FormDetail;
  publicUrl: string;
  publishing: boolean;
  onPublish: () => void;
  onFormUpdated: (form: FormDetail) => void;
}

export function ShareView({
  form,
  publicUrl,
  publishing,
  onPublish,
  onFormUpdated,
}: ShareViewProps) {
  const [copied, setCopied] = useState(false);
  const [embedModal, setEmbedModal] = useState<"website" | "email" | "qr" | "more" | null>(
    null
  );
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [previewDesc, setPreviewDesc] = useState(
    form.settings?.welcome?.description ||
      "Turn data collection into an experience with Feelform. Create conversational forms that people love to answer."
  );
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const { listening, toggleListening } = useVoiceInput((text) =>
    setAiPrompt((prev) => (prev ? `${prev} ${text}` : text))
  );

  const iframeCode = `<iframe src="${publicUrl}" width="100%" height="560" style="border:0;border-radius:12px;" title="${form.title}"></iframe>`;
  const emailSnippet = `<div style="font-family:sans-serif;padding:24px;border:1px solid #e5e5e7;border-radius:12px;max-width:480px;">
  <h3 style="margin:0 0 8px;">${form.title}</h3>
  <p style="margin:0 0 16px;color:#52525b;">${form.questions[0]?.title || "Share your feedback in 60 seconds."}</p>
  <a href="${publicUrl}" style="display:inline-block;background:#191919;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600;">Start survey</a>
</div>`;

  const domain = (() => {
    try {
      return new URL(publicUrl).hostname;
    } catch {
      return "feelform.vercel.app";
    }
  })();

  const copyText = (text: string, label = "Link copied!") => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    toast.success(label);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleAskAi = async () => {
    const clean = aiPrompt.trim();
    if (clean.length < 3 || aiLoading) return;
    setAiLoading(true);
    try {
      const res = await apiFetch<{
        form: FormDetail;
        summary: string;
      }>(`/forms/${form.id}/ai-edit`, {
        method: "POST",
        body: JSON.stringify({ instruction: clean }),
      });
      onFormUpdated(res.form);
      setAiPrompt("");
      toast.success(res.summary || "Updated form with Feelform AI");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI update failed");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="relative flex flex-1 flex-col overflow-y-auto bg-[#fafafa] px-4 py-10 dark:bg-[#111015]">
      <div className="mx-auto w-full max-w-xl">
        <h1 className="text-center text-xl font-semibold text-[#191919] dark:text-white">
          Choose how you&rsquo;d like to share your form
        </h1>

        {form.status !== "published" && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
            <span>This form is still a draft. Publish it so respondents can open the link.</span>
            <button
              type="button"
              disabled={publishing}
              onClick={onPublish}
              className="shrink-0 rounded-lg bg-[#191919] px-3 py-1.5 text-xs font-semibold text-white hover:bg-black/85 disabled:opacity-50 dark:bg-white dark:text-[#191919]"
            >
              {publishing ? "Publishing..." : "Publish now"}
            </button>
          </div>
        )}

        {/* Main Share Card */}
        <div className="mt-6 rounded-2xl border border-[#e5e5e7] bg-white p-6 shadow-2xs dark:border-white/10 dark:bg-[#1e1b24]">
          {/* Copy link + URL input + QR code */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => copyText(publicUrl)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#262627] px-3.5 text-xs font-semibold text-white hover:bg-[#191919] dark:bg-white dark:text-[#191919]"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Link2 className="h-3.5 w-3.5" />
              )}
              <span>{copied ? "Copied" : "Copy link"}</span>
            </button>

            <div className="flex h-9 min-w-0 flex-1 items-center justify-between gap-2 rounded-lg border border-[#e5e5e7] bg-[#fafafa] px-3 dark:border-white/15 dark:bg-white/5">
              <span className="truncate text-xs text-[#3f3f46] dark:text-white/85">
                {publicUrl}
              </span>
              <button
                type="button"
                onClick={() =>
                  toast.info("Custom slug editing is coming soon!")
                }
                className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#4c4c4c] hover:text-[#191919] dark:text-white/70 dark:hover:text-white"
              >
                <Pencil className="h-3 w-3" />
                <span>Edit</span>
              </button>
            </div>

            <button
              type="button"
              title="Show QR code"
              onClick={() => setEmbedModal("qr")}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-[#4c4c4c] hover:bg-[#f2f2f2] dark:text-white/80 dark:hover:bg-white/10"
            >
              <QrCode className="h-4 w-4" />
            </button>
          </div>

          {/* Link Preview */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#3f3f46] dark:text-white/80">
                Link preview
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCustomizeOpen((v) => !v)}
                  className="inline-flex items-center gap-1 font-medium text-[#191919] hover:underline dark:text-white"
                >
                  <span>Customize</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                <Gem className="h-3.5 w-3.5 text-emerald-600" />
              </div>
            </div>

            {customizeOpen && (
              <div className="mt-2.5 rounded-xl border border-[#e5e5e7] bg-[#fafafa] p-3 dark:border-white/10 dark:bg-white/5">
                <label className="block text-[11px] font-medium text-[#6f6f6f] dark:text-[#a1a1aa]">
                  Preview description
                </label>
                <input
                  type="text"
                  value={previewDesc}
                  onChange={(e) => setPreviewDesc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#d4d4d8] bg-white px-2.5 py-1.5 text-xs text-[#191919] focus:outline-none dark:border-white/15 dark:bg-[#141218] dark:text-white"
                />
              </div>
            )}

            <a
              href={publicUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2.5 flex items-center gap-3.5 rounded-xl border border-[#e5e5e7] bg-white p-3 transition-colors hover:border-[#c4c4c8] dark:border-white/10 dark:bg-[#141218] dark:hover:border-white/25"
            >
              <div className="flex h-16 w-28 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#f2f2f4] dark:bg-white/10">
                <FyLogo className="h-4 w-4 text-[#191919] dark:text-white" />
                <span className="text-xs font-bold tracking-tight text-[#191919] dark:text-white">
                  Feelform
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#191919] dark:text-white">
                  {form.title}
                </p>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-[#6f6f6f] dark:text-[#a1a1aa]">
                  {previewDesc}
                </p>
                <p className="mt-1 text-[11px] text-[#847e85]">{domain}</p>
              </div>
            </a>
          </div>
        </div>

        {/* Embed form section */}
        <div className="mt-8">
          <h2 className="text-xs font-semibold text-[#191919] dark:text-white">
            Embed form
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {/* On your website */}
            <button
              type="button"
              onClick={() => setEmbedModal("website")}
              className="flex h-24 overflow-hidden rounded-xl border border-[#e5e5e7] bg-white text-left shadow-2xs transition-all hover:border-[#b4b4b8] hover:shadow-sm dark:border-white/10 dark:bg-[#1e1b24]"
            >
              <div className="flex w-28 shrink-0 items-center justify-center bg-[#d8b4fe] p-2.5">
                <div className="h-full w-full rounded-md bg-white/95 p-2 shadow-xs">
                  <div className="h-1.5 w-6 rounded bg-[#d4d4d8]" />
                  <div className="mt-2 h-1.5 w-10 rounded bg-[#191919]" />
                  <div className="mt-1 h-1.5 w-8 rounded bg-[#a1a1aa]" />
                  <div className="mt-2 h-2.5 w-7 rounded bg-[#c084fc]" />
                </div>
              </div>
              <div className="flex flex-1 items-center px-4">
                <span className="text-xs font-medium text-[#191919] dark:text-white">
                  On your website
                </span>
              </div>
            </button>

            {/* In your email */}
            <button
              type="button"
              onClick={() => setEmbedModal("email")}
              className="flex h-24 overflow-hidden rounded-xl border border-[#e5e5e7] bg-white text-left shadow-2xs transition-all hover:border-[#b4b4b8] hover:shadow-sm dark:border-white/10 dark:bg-[#1e1b24]"
            >
              <div className="flex w-28 shrink-0 items-center justify-center bg-[#93c5fd] p-2.5">
                <div className="h-full w-full rounded-md bg-white/95 p-2 shadow-xs">
                  <div className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3b82f6]" />
                    <span className="h-1.5 w-10 rounded bg-[#d4d4d8]" />
                  </div>
                  <div className="mt-2 h-7 w-full rounded bg-[#60a5fa]/35 p-1">
                    <div className="h-1.5 w-8 rounded bg-[#2563eb]" />
                  </div>
                </div>
              </div>
              <div className="flex flex-1 items-center px-4">
                <span className="text-xs font-medium text-[#191919] dark:text-white">
                  In your email
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Explore other ways to share */}
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setEmbedModal("more")}
            className="rounded-xl border border-[#e5e5e7] bg-white px-4 py-2 text-xs font-medium text-[#191919] shadow-2xs hover:bg-[#f5f5f5] dark:border-white/15 dark:bg-[#1e1b24] dark:text-white dark:hover:bg-white/10"
          >
            Explore other ways to share
          </button>
        </div>
      </div>

      {/* Bottom-left Floating "Ask Feelform AI" Pill */}
      <div className="pointer-events-none fixed bottom-4 left-4 z-20 hidden items-center md:flex">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleAskAi();
          }}
          className="pointer-events-auto flex w-72 items-center gap-1.5 rounded-2xl border border-purple-300/70 bg-white/95 p-1.5 shadow-lg backdrop-blur-sm dark:border-purple-500/40 dark:bg-[#1e1b24]/95"
        >
          <button
            type="button"
            onClick={toggleListening}
            title={listening ? "Stop listening" : "Speak with Fy"}
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition-colors ${
              listening
                ? "bg-red-500 text-white"
                : "text-[#6f6f6f] hover:bg-[#f2f2f2] dark:text-[#a1a1aa] dark:hover:bg-white/10"
            }`}
          >
            {listening ? (
              <MicOff className="h-3.5 w-3.5" />
            ) : (
              <Mic className="h-3.5 w-3.5" />
            )}
          </button>
          <input
            type="text"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="Ask Feelform AI"
            className="flex-1 bg-transparent px-1 text-xs text-[#191919] placeholder:text-[#847e85] focus:outline-none dark:text-white"
          />
          <button
            type="submit"
            disabled={aiPrompt.trim().length < 3 || aiLoading}
            aria-label="Send to Feelform AI"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#f2f2f2] text-[#4c4c4c] hover:bg-[#191919] hover:text-white disabled:opacity-40 dark:bg-white/10 dark:text-white"
          >
            {aiLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
          </button>
        </form>
      </div>

      {/* Share / Embed Modals */}
      {embedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#1e1b24]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#191919] dark:text-white">
                {embedModal === "website" && <Code2 className="h-4 w-4 text-purple-600" />}
                {embedModal === "email" && <Mail className="h-4 w-4 text-sky-600" />}
                {embedModal === "qr" && <QrCode className="h-4 w-4 text-[#191919] dark:text-white" />}
                {embedModal === "more" && <Share2 className="h-4 w-4 text-purple-600" />}
                <span>
                  {embedModal === "website" && "Embed on your website"}
                  {embedModal === "email" && "Embed in your email"}
                  {embedModal === "qr" && "Share via QR code"}
                  {embedModal === "more" && "Explore other ways to share"}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setEmbedModal(null)}
                className="rounded p-1 text-[#6f6f6f] hover:bg-[#f2f2f2] dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {embedModal === "website" && (
              <div className="mt-4 space-y-3">
                <p className="text-xs text-[#6f6f6f] dark:text-[#a1a1aa]">
                  Paste this iframe snippet into any HTML, React, Webflow, or Notion page:
                </p>
                <pre className="overflow-x-auto rounded-xl border border-[#e5e5e7] bg-[#fafafa] p-3 font-mono text-[11px] text-[#191919] dark:border-white/15 dark:bg-[#141218] dark:text-white">
                  {iframeCode}
                </pre>
                <button
                  type="button"
                  onClick={() => copyText(iframeCode, "Embed code copied!")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#191919] px-3.5 py-2 text-xs font-medium text-white dark:bg-white dark:text-[#191919]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy embed code
                </button>
              </div>
            )}

            {embedModal === "email" && (
              <div className="mt-4 space-y-3">
                <p className="text-xs text-[#6f6f6f] dark:text-[#a1a1aa]">
                  Paste this HTML card into your email campaign or newsletter:
                </p>
                <pre className="overflow-x-auto rounded-xl border border-[#e5e5e7] bg-[#fafafa] p-3 font-mono text-[11px] text-[#191919] dark:border-white/15 dark:bg-[#141218] dark:text-white">
                  {emailSnippet}
                </pre>
                <button
                  type="button"
                  onClick={() => copyText(emailSnippet, "Email HTML copied!")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#191919] px-3.5 py-2 text-xs font-medium text-white dark:bg-white dark:text-[#191919]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy email HTML
                </button>
              </div>
            )}

            {embedModal === "qr" && (
              <div className="mt-5 flex flex-col items-center gap-4 text-center">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                    publicUrl
                  )}`}
                  alt="QR code for form"
                  className="h-44 w-44 rounded-xl border border-[#e5e5e7] bg-white p-2"
                />
                <p className="max-w-xs truncate font-mono text-[11px] text-[#6f6f6f] dark:text-[#a1a1aa]">
                  {publicUrl}
                </p>
                <button
                  type="button"
                  onClick={() => copyText(publicUrl)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#191919] px-3.5 py-2 text-xs font-medium text-white dark:bg-white dark:text-[#191919]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy form link
                </button>
              </div>
            )}

            {embedModal === "more" && (
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(publicUrl)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border border-[#e5e5e7] px-3.5 py-2.5 text-xs font-medium hover:bg-[#fafafa] dark:border-white/15 dark:hover:bg-white/5"
                >
                  <span>Share on LinkedIn</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#6f6f6f]" />
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(publicUrl)}&text=${encodeURIComponent(form.title)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border border-[#e5e5e7] px-3.5 py-2.5 text-xs font-medium hover:bg-[#fafafa] dark:border-white/15 dark:hover:bg-white/5"
                >
                  <span>Share on X / Twitter</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#6f6f6f]" />
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${form.title}: ${publicUrl}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border border-[#e5e5e7] px-3.5 py-2.5 text-xs font-medium hover:bg-[#fafafa] dark:border-white/15 dark:hover:bg-white/5"
                >
                  <span>Share on WhatsApp</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#6f6f6f]" />
                </a>
                <button
                  type="button"
                  onClick={() => setEmbedModal("qr")}
                  className="flex items-center justify-between rounded-xl border border-[#e5e5e7] px-3.5 py-2.5 text-xs font-medium hover:bg-[#fafafa] dark:border-white/15 dark:hover:bg-white/5"
                >
                  <span>Download / View QR Code</span>
                  <QrCode className="h-3.5 w-3.5 text-[#6f6f6f]" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
