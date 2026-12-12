"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  ImageIcon,
  Loader2,
  Sparkles,
  Upload,
  Video,
  X,
} from "lucide-react";
import { apiFetch } from "@/shared/lib/api";
import type { FormDetail } from "@/shared/types/api";
import type { Question } from "@/shared/types/question";

interface MediaGalleryModalProps {
  form: FormDetail;
  question: Question;
  onSelectMedia: (mediaUrl: string) => void;
  onClose: () => void;
}

type MediaTab = "upload" | "image" | "video" | "gallery";

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const maxW = 1200;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function MediaGalleryModal({
  form,
  question,
  onSelectMedia,
  onClose,
}: MediaGalleryModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<MediaTab>("upload");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [aiPrompt, setAiPrompt] = useState(
    `Minimal modern editorial illustration for: ${form.title} - ${question.title || "survey question"}`
  );
  const [generating, setGenerating] = useState(false);
  const [generatedPreview, setGeneratedPreview] = useState<string | null>(null);

  const galleryImages = Array.from(
    new Set(
      form.questions
        .map((q) => q.settings?.mediaUrl)
        .filter((u): u is string => Boolean(u))
    )
  );

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file (JPG, PNG, GIF, or WebP)");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error("Image must be 4MB or smaller");
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      onSelectMedia(dataUrl);
      onClose();
      toast.success("Image added to question");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load image");
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateAiImage = async () => {
    const clean = aiPrompt.trim();
    if (clean.length < 3 || generating) return;
    setGenerating(true);
    try {
      const res = await apiFetch<{ data_url: string }>("/ai/generate-image", {
        method: "POST",
        body: JSON.stringify({ prompt: clean }),
      });
      setGeneratedPreview(res.data_url);
      toast.success("Image generated with Cloudflare Workers AI");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to generate image");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="flex w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#191919]">
            <ImageIcon className="h-4 w-4 text-[var(--ink-secondary)]" />
            <span>Media gallery</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[#191919]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-5 border-b border-[var(--border-subtle)] px-5 pt-2 text-xs font-medium">
          {(
            [
              { id: "upload", label: "Upload" },
              { id: "image", label: "Images (AI)" },
              { id: "video", label: "Videos" },
              { id: "gallery", label: "My gallery" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`border-b-2 pb-2.5 transition-colors ${
                tab === t.id
                  ? "border-[#191919] font-semibold text-[#191919]"
                  : "border-transparent text-[var(--ink-secondary)] hover:text-[#191919]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-5">
          {tab === "upload" && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                void handleFile(e.dataTransfer.files?.[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`flex h-64 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-colors ${
                dragging
                  ? "border-purple-500 bg-purple-50/50"
                  : "border-[#d8d8d4] bg-[#ececeb] hover:bg-[#e5e5e3]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                className="hidden"
                onChange={(e) => void handleFile(e.target.files?.[0])}
              />
              {uploading ? (
                <Loader2 className="h-6 w-6 animate-spin text-[#4c4c4c]" />
              ) : (
                <>
                  <Upload className="mb-2.5 h-6 w-6 text-[#4c4c4c]" />
                  <p className="text-sm font-medium text-[#191919]">
                    <span className="underline underline-offset-4">Upload</span> file or drag here
                  </p>
                  <p className="mt-1 text-xs text-[#6f6f6f]">
                    JPG, PNG, or GIF. Up to 4MB.
                  </p>
                </>
              )}
            </div>
          )}

          {tab === "image" && (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#191919]">
                  <Sparkles className="h-3.5 w-3.5 text-purple-600" />
                  Generate AI Image (Cloudflare Workers AI)
                </label>
                <textarea
                  rows={3}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Describe an image that matches your form..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] p-3 text-xs focus:border-[#191919] focus:outline-none"
                />
                <div className="mt-2.5 flex justify-end">
                  <button
                    type="button"
                    disabled={generating || aiPrompt.trim().length < 3}
                    onClick={() => void handleGenerateAiImage()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#191919] px-4 py-2 text-xs font-semibold text-white hover:bg-black/85 disabled:opacity-50"
                  >
                    {generating ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" />
                        Generate image
                      </>
                    )}
                  </button>
                </div>
              </div>

              {generatedPreview && (
                <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[#fafafa] p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={generatedPreview}
                    alt="AI generated preview"
                    className="max-h-48 w-full rounded-lg object-cover"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectMedia(generatedPreview);
                        onClose();
                        toast.success("AI image added to question");
                      }}
                      className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      Use this image
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "video" && (
            <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[#fafafa] p-6 text-center">
              <Video className="h-8 w-8 text-[var(--ink-muted)]" />
              <span className="mt-3 rounded-full bg-purple-50 px-3 py-1 text-[11px] font-semibold text-purple-700">
                Coming Soon
              </span>
              <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                Video uploads and embeds will be available here soon.
              </p>
            </div>
          )}

          {tab === "gallery" && (
            <div className="min-h-[220px]">
              {galleryImages.length === 0 ? (
                <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[#fafafa] text-center text-xs text-[var(--ink-muted)]">
                  No images in this form yet. Upload or generate one with AI.
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2.5">
                  {galleryImages.map((url, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        onSelectMedia(url);
                        onClose();
                        toast.success("Image selected");
                      }}
                      className="overflow-hidden rounded-lg border border-[var(--border-subtle)] hover:ring-2 hover:ring-[#191919]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="" className="h-24 w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
