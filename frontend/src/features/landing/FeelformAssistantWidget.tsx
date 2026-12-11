"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Loader2, Send, X } from "lucide-react";
import { apiFetch } from "@/shared/lib/api";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

const STARTER_QUESTIONS = [
  "What question types does Feelform support?",
  "How does the respondent flow work?",
  "What demo forms are live right now?",
];

function PersonAvatar({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className="shrink-0 rounded-full"
    >
      <circle cx="20" cy="20" r="20" fill="#7C3AED" />
      <circle cx="20" cy="15.5" r="6.5" fill="#FDE68A" />
      <path
        d="M13.5 14.5C13.5 10.6 16.4 8 20 8C23.6 8 26.5 10.6 26.5 14.5C25 12.2 22.8 11.5 20 11.5C17.2 11.5 15 12.2 13.5 14.5Z"
        fill="#1E1B24"
      />
      <path
        d="M8.5 34.5C10.4 28.2 14.7 25 20 25C25.3 25 29.6 28.2 31.5 34.5C28.4 37.9 24.4 40 20 40C15.6 40 11.6 37.9 8.5 34.5Z"
        fill="#FFFFFF"
      />
      <circle cx="17.8" cy="15.8" r="0.9" fill="#1E1B24" />
      <circle cx="22.2" cy="15.8" r="0.9" fill="#1E1B24" />
      <path
        d="M17.8 18.6C18.4 19.4 19.2 19.7 20 19.7C20.8 19.7 21.6 19.4 22.2 18.6"
        stroke="#1E1B24"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FeelformAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hi! I'm the Feelform assistant. Ask me anything about building forms, question types, publishing links, or results.",
    },
  ]);

  const sendQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (trimmed.length < 2 || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);
    try {
      const res = await apiFetch<{ reply: string }>("/ai/assistant", {
        method: "POST",
        body: JSON.stringify({ question: trimmed }),
      });
      setMessages((prev) => [...prev, { role: "assistant", text: res.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "I couldn't reach the Feelform assistant right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Feelform AI Assistant"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mb-3 flex h-[460px] w-[350px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#1E1B24] text-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <PersonAvatar size={36} />
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#1E1B24] bg-emerald-400" />
                </div>
                <div>
                  <div className="text-sm font-semibold leading-tight">
                    Feelform Guide
                  </div>
                  <div className="text-[11px] text-[#B5B0BE]">
                    Feelform RAG Assistant
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close assistant"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                      msg.role === "user"
                        ? "bg-white text-[#191919]"
                        : "border border-white/10 bg-white/[0.08] text-white"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {messages.length === 1 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {STARTER_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendQuestion(q)}
                      className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-left text-xs text-purple-200 transition-colors hover:bg-white/15"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-[#B5B0BE]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Searching Feelform docs...
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendQuestion(input);
              }}
              className="flex items-center gap-2 border-t border-white/10 bg-white/[0.03] p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about Feelform..."
                className="w-full rounded-lg border border-white/15 bg-white/[0.06] px-3 py-2 text-xs text-white placeholder:text-[#B5B0BE] focus:border-purple-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={input.trim().length < 2 || loading}
                aria-label="Send message"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#191919] transition-opacity disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button with Person Figure */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="group flex items-center gap-2.5 rounded-full border border-white/20 bg-[#1E1B24] py-2 pl-2 pr-4 text-sm font-medium text-white shadow-[0_8px_30px_rgba(0,0,0,0.35)] transition-all hover:scale-[1.03] hover:border-purple-400/60"
      >
        <PersonAvatar size={34} />
        <span>Ask Feelform</span>
      </button>
    </div>
  );
}
