"use client";

import { useRef, useState } from "react";
import {
  ArrowDownRight,
  Eye,
  Gem,
  GitBranch,
  Hand,
  Loader2,
  Mail,
  Maximize2,
  Mic,
  MicOff,
  Play,
  Plus,
  RotateCcw,
  Send,
  Settings,
  Sparkles,
  Trash2,
  Users,
  Webhook,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/shared/lib/api";
import { useVoiceInput } from "@/shared/lib/useVoiceInput";
import type { FormDetail, FormSettings, LogicRule } from "@/shared/types/api";

interface WorkflowViewProps {
  form: FormDetail;
  onFormUpdated: (form: FormDetail) => void;
  onOpenLogicModal: () => void;
  onOpenPreview: () => void;
  onOpenConnect: () => void;
  onOpenSettings: () => void;
  onUpdateSettings: (settings: FormSettings) => void;
}

type WorkflowSubTab = "logic" | "scoring" | "tagging" | "outcome";

function getBadgeStyle(type: string) {
  switch (type) {
    case "multiple_choice":
    case "dropdown":
      return "bg-[#ede9fe] text-[#6d28d9]";
    case "rating":
    case "opinion_scale":
    case "nps":
      return "bg-[#fef3c7] text-[#b45309]";
    case "email":
    case "phone":
    case "website":
      return "bg-[#dcfce7] text-[#15803d]";
    default:
      return "bg-[#dbeafe] text-[#1d4ed8]";
  }
}

export function WorkflowView({
  form,
  onFormUpdated,
  onOpenLogicModal,
  onOpenPreview,
  onOpenConnect,
  onOpenSettings,
  onUpdateSettings,
}: WorkflowViewProps) {
  const [subTab, setSubTab] = useState<WorkflowSubTab>("logic");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    form.questions[0]?.id ?? null
  );
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panMode, setPanMode] = useState(false);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
  } | null>(null);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const target = e.target as HTMLElement | null;
    if (!panMode && target?.closest("button, input, textarea, select, a, [data-no-pan]")) {
      return;
    }
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    setIsPanning(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    dragStartRef.current = null;
    setIsPanning(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleCanvasWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.08 : 0.08;
      setZoom((z) => Math.min(1.6, Math.max(0.5, Number((z + delta).toFixed(2)))));
    } else {
      setPan((p) => ({ x: p.x - e.deltaX, y: p.y - e.deltaY }));
    }
  };

  const { listening, toggleListening } = useVoiceInput((text) =>
    setAiPrompt((prev) => (prev ? `${prev} ${text}` : text))
  );

  const logicRules: LogicRule[] = form.settings?.logic || [];
  const hiddenFields = form.settings?.hiddenFields || [];

  const getRulesForQuestion = (questionId: string) =>
    logicRules.filter((r) => r.sourceQuestionId === questionId);

  const getTargetLabel = (target: string) => {
    if (target === "__thank_you__") return "Ending";
    const idx = form.questions.findIndex((q) => q.id === target);
    return idx >= 0 ? `Q${idx + 1}` : "Next";
  };

  const handleDeleteQuestionRules = (questionId: string) => {
    const remaining = logicRules.filter((r) => r.sourceQuestionId !== questionId);
    if (remaining.length === logicRules.length) {
      toast.info("No logic rules on this question to remove.");
      return;
    }
    onUpdateSettings({ ...form.settings, logic: remaining });
    toast.success("Removed logic rules for this question.");
  };

  const handleAskAi = async () => {
    const clean = aiPrompt.trim();
    if (clean.length < 3 || aiLoading) return;
    setAiLoading(true);
    try {
      const res = await apiFetch<{
        form: FormDetail;
        summary: string;
        steps_completed: number;
      }>(`/forms/${form.id}/ai-edit`, {
        method: "POST",
        body: JSON.stringify({
          instruction: clean,
        }),
      });
      onFormUpdated(res.form);
      setAiPrompt("");
      toast.success(res.summary || "Updated workflow with Feelform AI");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI update failed");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="flex flex-1 overflow-hidden bg-[#fafafa] dark:bg-[#111015]">
      {/* Main Workflow Canvas Column */}
      <div className="relative flex flex-1 flex-col overflow-hidden">
        {/* Sub-toolbar: Logic | Scoring | Tagging | Outcome quiz | Play | (x) | Reset | Settings */}
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-white px-4 dark:bg-[#191720]">
          <div className="flex items-center gap-1 overflow-x-auto">
            {(
              [
                { id: "logic", label: "Logic" },
                { id: "scoring", label: "Scoring" },
                { id: "tagging", label: "Tagging" },
                { id: "outcome", label: "Outcome quiz" },
              ] as const
            ).map((tab) => {
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSubTab(tab.id);
                    if (tab.id !== "logic") {
                      toast.info(`${tab.label} is coming soon!`);
                    }
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "bg-[#f2f2f2] font-semibold text-[#191919] dark:bg-white/15 dark:text-white"
                      : "text-[#6f6f6f] hover:bg-[#f5f5f5] hover:text-[#191919] dark:text-[#a1a1aa] dark:hover:bg-white/10 dark:hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}

            <div className="mx-2 h-4 w-px bg-[var(--border-subtle)]" />

            <button
              type="button"
              title="Preview form"
              onClick={onOpenPreview}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#4c4c4c] hover:bg-[#f2f2f2] dark:text-[#d4d4d8] dark:hover:bg-white/10"
            >
              <Play className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="URL parameters & hidden fields"
              onClick={onOpenLogicModal}
              className="flex h-7 items-center justify-center rounded-md px-1.5 font-mono text-[11px] font-semibold text-[#4c4c4c] hover:bg-[#f2f2f2] dark:text-[#d4d4d8] dark:hover:bg-white/10"
            >
              (x)
            </button>
            <button
              type="button"
              title="Reset zoom"
              onClick={() => setZoom(1)}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#4c4c4c] hover:bg-[#f2f2f2] dark:text-[#d4d4d8] dark:hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Form settings"
              onClick={onOpenSettings}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#4c4c4c] hover:bg-[#f2f2f2] dark:text-[#d4d4d8] dark:hover:bg-white/10"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenLogicModal}
            className="hidden items-center gap-1.5 rounded-lg bg-[#191919] px-3 py-1.5 text-xs font-medium text-white hover:bg-black/85 sm:inline-flex dark:bg-white dark:text-[#191919]"
          >
            <GitBranch className="h-3.5 w-3.5" />
            Edit rules ({logicRules.length})
          </button>
        </div>

        {/* Visual Flow Canvas (drag background or use Hand tool to pan) */}
        <div
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          onWheel={handleCanvasWheel}
          className={`relative flex-1 touch-none overflow-hidden p-10 select-none ${
            isPanning ? "cursor-grabbing" : "cursor-grab"
          }`}
          style={{
            backgroundImage:
              "radial-gradient(rgba(161, 161, 170, 0.28) 1px, transparent 1px)",
            backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
            backgroundPosition: `${pan.x}px ${pan.y}px`,
          }}
        >
          {subTab !== "logic" && (
            <div className="mb-6 inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-3.5 py-2 text-xs text-purple-900 dark:border-purple-500/30 dark:bg-purple-950/40 dark:text-purple-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                <strong>
                  {subTab === "scoring"
                    ? "Scoring"
                    : subTab === "tagging"
                      ? "Tagging"
                      : "Outcome quiz"}
                </strong>{" "}
                is coming soon. You can configure branching rules on the{" "}
                <strong>Logic</strong> tab below.
              </span>
            </div>
          )}

          <div
            className={`inline-flex min-w-max items-center gap-8 py-12 pr-24 ${
              isPanning ? "" : "transition-transform duration-150"
            }`}
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              transformOrigin: "left center",
            }}
          >
            {/* Pull data in (URL parameters / Hidden Fields) card */}
            <div className="w-52 shrink-0 rounded-xl border border-dashed border-[#d4d4d8] bg-white p-4 shadow-2xs dark:border-white/15 dark:bg-[#1e1b24]">
              <ArrowDownRight className="h-4 w-4 text-[#4c4c4c] dark:text-[#a1a1aa]" />
              <h3 className="mt-3 text-xs font-semibold text-[#191919] dark:text-white">
                Pull data in
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-[#6f6f6f] dark:text-[#a1a1aa]">
                Track sources, identify respondents, and personalize the form
                content and flow with URL parameters.
              </p>
              {hiddenFields.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {hiddenFields.map((field) => (
                    <span
                      key={field}
                      className="rounded bg-[#f2f2f2] px-1.5 py-0.5 font-mono text-[10px] text-[#3f3f3f] dark:bg-white/10 dark:text-white/80"
                    >
                      @{field}
                    </span>
                  ))}
                </div>
              )}
              <button
                type="button"
                title="Add URL parameter"
                onClick={onOpenLogicModal}
                className="mt-4 flex h-7 w-7 items-center justify-center rounded-md border border-[#e2e2e4] bg-white text-[#4c4c4c] hover:bg-[#f5f5f5] dark:border-white/15 dark:bg-white/5 dark:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Welcome screen node (if enabled) */}
            {form.settings?.welcome?.enabled && (
              <div className="flex items-center">
                <div className="w-44 shrink-0 rounded-xl border border-[#e5e5e7] bg-white p-3 shadow-xs dark:border-white/15 dark:bg-[#1e1b24]">
                  <span className="inline-flex items-center rounded bg-[#f2f2f2] px-1.5 py-0.5 text-[10px] font-semibold text-[#52525b] dark:bg-white/10 dark:text-white/80">
                    Welcome
                  </span>
                  <p className="mt-2 line-clamp-2 text-xs font-medium text-[#191919] dark:text-white">
                    {form.settings.welcome.title || form.title}
                  </p>
                </div>
                <div className="flex items-center">
                  <div className="h-px w-8 bg-[#c4c4c8] dark:bg-white/25" />
                  <span className="text-[10px] text-[#a1a1aa]">▶</span>
                </div>
              </div>
            )}

            {/* Question Nodes + Branch Connectors */}
            {form.questions.map((q, idx) => {
              const isSelected = selectedNodeId === q.id;
              const rulesForQ = getRulesForQuestion(q.id);
              const badgeCls = getBadgeStyle(q.type);

              return (
                <div key={q.id} className="relative flex items-center">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setSelectedNodeId(q.id)}
                      className={`w-48 shrink-0 rounded-xl border bg-white p-3 text-left shadow-xs transition-all dark:bg-[#1e1b24] ${
                        isSelected
                          ? "border-[#191919] ring-2 ring-[#191919]/10 dark:border-purple-400 dark:ring-purple-400/20"
                          : "border-[#e5e5e7] hover:border-[#b4b4b8] dark:border-white/15 dark:hover:border-white/30"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${badgeCls}`}
                        >
                          {idx + 1}
                        </span>
                        {rulesForQ.length > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-1.5 py-0.5 text-[10px] font-semibold text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
                            <GitBranch className="h-2.5 w-2.5" />
                            {rulesForQ.length}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 line-clamp-2 text-xs font-medium text-[#191919] dark:text-white">
                        {q.title || "Untitled question"}
                      </p>
                      {rulesForQ.length > 0 && (
                        <p className="mt-1.5 truncate text-[10px] text-purple-600 dark:text-purple-300">
                          {rulesForQ
                            .map((r) => `→ ${getTargetLabel(r.target)}`)
                            .join(", ")}
                        </p>
                      )}
                    </button>

                    {/* Floating Action Bar under selected card (matches Typeform's [Eye | Branch | Trash]) */}
                    {isSelected && (
                      <div className="absolute top-full left-1/2 z-20 mt-2.5 flex -translate-x-1/2 items-center divide-x divide-[#e5e5e7] rounded-xl border border-[#e5e5e7] bg-white px-1 py-1 shadow-md dark:divide-white/10 dark:border-white/15 dark:bg-[#24202c]">
                        <button
                          type="button"
                          title="Preview form"
                          onClick={onOpenPreview}
                          className="flex h-7 w-8 items-center justify-center rounded-l-lg text-[#4c4c4c] hover:bg-[#f5f5f5] dark:text-white/80 dark:hover:bg-white/10"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Add or edit logic jump"
                          onClick={onOpenLogicModal}
                          className="flex h-7 w-8 items-center justify-center text-[#4c4c4c] hover:bg-[#f5f5f5] dark:text-white/80 dark:hover:bg-white/10"
                        >
                          <GitBranch className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Remove logic rules for this question"
                          onClick={() => handleDeleteQuestionRules(q.id)}
                          className="flex h-7 w-8 items-center justify-center rounded-r-lg text-[#4c4c4c] hover:bg-red-50 hover:text-red-600 dark:text-white/80 dark:hover:bg-red-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Connector with dark circular Branching icon */}
                  <div className="flex items-center">
                    <div className="h-px w-6 bg-[#c4c4c8] dark:bg-white/25" />
                    <button
                      type="button"
                      title="Edit branching logic"
                      onClick={onOpenLogicModal}
                      className={`flex h-7 w-7 items-center justify-center rounded-full shadow-xs transition-transform hover:scale-110 ${
                        rulesForQ.length > 0
                          ? "bg-purple-600 text-white"
                          : "bg-[#262627] text-white dark:bg-white dark:text-[#191919]"
                      }`}
                    >
                      <GitBranch className="h-3.5 w-3.5" />
                    </button>
                    <div className="h-px w-6 bg-[#c4c4c8] dark:bg-white/25" />
                    <span className="-ml-1 text-[10px] text-[#a1a1aa]">▶</span>
                  </div>
                </div>
              );
            })}

            {/* Ending / Thank You Node */}
            <div className="w-44 shrink-0 rounded-xl border border-[#e5e5e7] bg-white p-3 shadow-xs dark:border-white/15 dark:bg-[#1e1b24]">
              <span className="inline-flex items-center gap-1 rounded bg-[#f2f2f2] px-1.5 py-0.5 text-[10px] font-semibold text-[#52525b] dark:bg-white/10 dark:text-white/80">
                A · Ending
              </span>
              <p className="mt-2 line-clamp-2 text-xs font-medium text-[#191919] dark:text-white">
                {form.settings?.thankYou?.title || "Thanks for sharing!"}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom-left Floating "Ask Feelform AI" Pill */}
        <div className="pointer-events-none absolute bottom-4 left-4 z-20 flex items-center">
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

        {/* Bottom-right Floating Zoom Controls */}
        <div className="absolute right-4 bottom-4 z-20 flex items-center gap-1 rounded-xl border border-[#e5e5e7] bg-white p-1 shadow-md dark:border-white/15 dark:bg-[#1e1b24]">
          <button
            type="button"
            title="Zoom out"
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.1).toFixed(1))))}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4c4c4c] hover:bg-[#f5f5f5] dark:text-white/80 dark:hover:bg-white/10"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Zoom in"
            onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(1))))}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4c4c4c] hover:bg-[#f5f5f5] dark:text-white/80 dark:hover:bg-white/10"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Fit to screen"
            onClick={resetView}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4c4c4c] hover:bg-[#f5f5f5] dark:text-white/80 dark:hover:bg-white/10"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Reset view"
            onClick={resetView}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#4c4c4c] hover:bg-[#f5f5f5] dark:text-white/80 dark:hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title={panMode ? "Disable grab-anywhere mode" : "Grab anywhere to pan"}
            onClick={() => setPanMode((v) => !v)}
            className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
              panMode
                ? "bg-[#191919] text-white dark:bg-white dark:text-[#191919]"
                : "text-[#6f6f6f] hover:bg-[#f5f5f5] dark:text-white/60 dark:hover:bg-white/10"
            }`}
          >
            <Hand className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Right Sidebar: Actions */}
      <aside className="hidden w-72 shrink-0 flex-col gap-3 overflow-y-auto border-l border-[var(--border-subtle)] bg-white p-3.5 lg:flex dark:bg-[#191720]">
        <h2 className="text-xs font-semibold text-[#191919] dark:text-white">
          Actions
        </h2>

        {/* Connect Card */}
        <div className="rounded-xl border border-[#e5e5e7] bg-[#fafafa] p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#191919] dark:text-white">
            <Webhook className="h-4 w-4 text-[#4c4c4c] dark:text-white/70" />
            <span>Connect</span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e5e5e7] bg-white text-[10px] font-bold text-emerald-600 dark:border-white/10 dark:bg-white/10">
              GS
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e5e5e7] bg-white text-[10px] font-bold text-green-700 dark:border-white/10 dark:bg-white/10">
              XL
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e5e5e7] bg-white text-[10px] font-bold text-orange-500 dark:border-white/10 dark:bg-white/10">
              ZP
            </span>
            <button
              type="button"
              onClick={onOpenConnect}
              title="Configure webhooks & integrations"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e5e5e7] bg-white text-[#4c4c4c] hover:bg-[#f2f2f2] dark:border-white/10 dark:bg-white/10 dark:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Automations Card */}
        <div className="rounded-xl border border-[#e5e5e7] bg-[#fafafa] p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#191919] dark:text-white">
            <GitBranch className="h-4 w-4 text-[#4c4c4c] dark:text-white/70" />
            <span>Automations</span>
            <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
              New
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[#6f6f6f] dark:text-[#a1a1aa]">
            Activate automations based on submissions to this form.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenConnect}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e5e5e7] bg-white text-[#4c4c4c] hover:bg-[#f2f2f2] dark:border-white/10 dark:bg-white/10 dark:text-white"
            >
              <Mail className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onOpenConnect}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e5e5e7] bg-white text-[#4c4c4c] hover:bg-[#f2f2f2] dark:border-white/10 dark:bg-white/10 dark:text-white"
            >
              <Webhook className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onOpenConnect}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#e5e5e7] bg-white text-[#4c4c4c] hover:bg-[#f2f2f2] dark:border-white/10 dark:bg-white/10 dark:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Completion reminder Card */}
        <div className="rounded-xl border border-[#e5e5e7] bg-[#fafafa] p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#191919] dark:text-white">
            <Mail className="h-4 w-4 text-[#4c4c4c] dark:text-white/70" />
            <span>Completion reminder</span>
            <Gem className="h-3.5 w-3.5 text-emerald-600" />
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[#6f6f6f] dark:text-[#a1a1aa]">
            Get more responses by reminding people to finish your form.
          </p>
          <button
            type="button"
            onClick={() => toast.info("Completion reminders are coming soon!")}
            className="mt-3 flex h-7 w-7 items-center justify-center rounded-md border border-[#e5e5e7] bg-white text-[#4c4c4c] hover:bg-[#f2f2f2] dark:border-white/10 dark:bg-white/10 dark:text-white"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Contacts Card */}
        <div className="rounded-xl border border-[#e5e5e7] bg-[#fafafa] p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#191919] dark:text-white">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#4c4c4c] dark:text-white/70" />
              <span>Contacts</span>
            </div>
            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-[#6f6f6f] dark:bg-white/10 dark:text-white/70">
              Coming soon
            </span>
          </div>
          <button
            type="button"
            onClick={() => toast.info("Sync to Contacts is coming soon!")}
            className="mt-2 text-left text-[11px] text-[#6f6f6f] hover:text-[#191919] dark:text-[#a1a1aa] dark:hover:text-white"
          >
            Sync respondents to your CRM contacts
          </button>
        </div>
      </aside>
    </div>
  );
}
