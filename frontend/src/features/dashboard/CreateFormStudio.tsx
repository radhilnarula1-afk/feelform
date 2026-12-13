"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowUp,
  HelpCircle,
  Loader2,
  Mic,
  MicOff,
  Plus,
  Sparkles,
} from "lucide-react";
import { useVoiceInput } from "@/shared/lib/useVoiceInput";

interface CreateFormStudioProps {
  onBack: () => void;
  onGenerateAI: (prompt: string) => void;
  onCreateScratch: (title: string) => void;
  isGenerating: boolean;
  isCreatingScratch: boolean;
  initialPrompt?: string;
}

const SAMPLE_PROMPTS = [
  "Customer satisfaction & NPS survey for a SaaS product",
  "Event registration form with dietary preferences",
  "Job application form for a frontend engineer",
];

export function CreateFormStudio({
  onBack,
  onGenerateAI,
  onCreateScratch,
  isGenerating,
  isCreatingScratch,
  initialPrompt = "",
}: CreateFormStudioProps) {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [scratchTitleOpen, setScratchTitleOpen] = useState(false);
  const [scratchTitle, setScratchTitle] = useState("");
  const { listening, toggleListening } = useVoiceInput((text) => setPrompt(text));

  const handleSubmitAI = () => {
    const clean = prompt.trim();
    if (clean.length < 5 || isGenerating) return;
    onGenerateAI(clean);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#fafafa] text-[#191919]">
      {/* Top Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#e8e8e8] bg-white px-4">
        <div className="flex items-center gap-2 text-sm">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[#4c4c4c] hover:bg-[#f2f2f2] hover:text-[#191919]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Forms
          </button>
          <span className="text-[#b3b3b3]">&gt;</span>
          <span className="text-xs font-semibold text-[#191919]">New form</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full text-[#4c4c4c] hover:bg-[#f2f2f2]">
            <HelpCircle className="h-4 w-4" />
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2f6f5e] text-xs font-semibold text-white">
            FF
          </span>
        </div>
      </header>

      {/* Centered AI Create Canvas */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-[460px] text-center">
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6f6f6f]">
            <Sparkles className="h-3.5 w-3.5 text-purple-600" />
            Feelform AI
          </p>
          <h1 className="mt-1.5 text-[28px] font-semibold tracking-tight text-[#191919]">
            What would you like to create?
          </h1>

          {/* Prompt Box */}
          <div className="mt-7 rounded-2xl border border-purple-300/90 bg-white p-3 text-left shadow-[0_0_0_4px_rgba(168,85,247,0.08)] transition-shadow focus-within:border-purple-500 focus-within:shadow-[0_0_0_4px_rgba(168,85,247,0.16)]">
            <textarea
              autoFocus
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  handleSubmitAI();
                }
              }}
              placeholder={listening ? "Listening... speak your form goal" : "Explain the goal of your form."}
              className="w-full resize-none bg-transparent text-sm leading-5 text-[#191919] placeholder:text-[#847e85] focus:outline-none"
            />
            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Use sample prompt"
                  onClick={() =>
                    setPrompt(
                      SAMPLE_PROMPTS[Math.floor(Math.random() * SAMPLE_PROMPTS.length)]
                    )
                  }
                  className="flex h-7 w-7 items-center justify-center rounded-md text-[#6f6f6f] hover:bg-[#f2f2f2] hover:text-[#191919]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={toggleListening}
                  aria-label={listening ? "Stop listening" : "Speak with Fy"}
                  title={listening ? "Stop listening" : "Speak with Fy"}
                  className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                    listening
                      ? "animate-pulse bg-rose-500 text-white"
                      : "text-[#6f6f6f] hover:bg-[#f2f2f2] hover:text-[#191919]"
                  }`}
                >
                  {listening ? (
                    <MicOff className="h-3.5 w-3.5" />
                  ) : (
                    <Mic className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  title="Start from scratch"
                  onClick={() => setScratchTitleOpen(true)}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-[#6f6f6f] hover:bg-[#f2f2f2] hover:text-[#191919]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={prompt.trim().length < 5 || isGenerating}
                onClick={handleSubmitAI}
                aria-label="Generate form with AI"
                className="flex h-7 w-7 items-center justify-center rounded-md bg-[#191919] text-white transition-opacity disabled:bg-[#e5e5e5] disabled:text-[#a3a3a3]"
              >
                {isGenerating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ArrowUp className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#e8e8e8]" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#847e85]">
              or
            </span>
            <div className="h-px flex-1 bg-[#e8e8e8]" />
          </div>

          {/* Bottom Action Row */}
          {!scratchTitleOpen ? (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={isCreatingScratch}
                onClick={() => onCreateScratch("Untitled form")}
                className="h-9 rounded-lg border border-[#e2e2e4] bg-white px-5 text-xs font-semibold text-[#191919] shadow-2xs hover:bg-[#f5f5f5] disabled:opacity-50"
              >
                {isCreatingScratch ? "Creating..." : "Start from scratch"}
              </button>
              <button
                type="button"
                onClick={() => setScratchTitleOpen(true)}
                className="h-9 rounded-lg bg-[#f2f2f2] px-4 text-xs font-medium text-[#3f3f3f] hover:bg-[#e8e8e8]"
              >
                Name &amp; create
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!scratchTitle.trim()) return;
                onCreateScratch(scratchTitle.trim());
              }}
              className="flex items-center gap-2 rounded-xl border border-[#e2e2e4] bg-white p-2"
            >
              <input
                autoFocus
                type="text"
                value={scratchTitle}
                onChange={(e) => setScratchTitle(e.target.value)}
                placeholder="Enter form title..."
                className="flex-1 px-2 text-xs focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setScratchTitleOpen(false)}
                className="rounded-md px-2.5 py-1.5 text-xs text-[#6f6f6f] hover:bg-[#f2f2f2]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!scratchTitle.trim() || isCreatingScratch}
                className="rounded-md bg-[#191919] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                {isCreatingScratch ? "Creating..." : "Create"}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
