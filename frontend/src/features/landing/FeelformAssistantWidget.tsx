"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, Loader2, Mic, MicOff, X } from "lucide-react";
import { apiFetch } from "@/shared/lib/api";
import { useVoiceInput } from "@/shared/lib/useVoiceInput";
import { FyLogo } from "@/shared/ui/FyLogo";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

const STARTER_QUESTIONS = [
  "What question types are supported?",
  "How does the respondent flow work?",
  "What demo forms are live right now?",
];

export function FeelformAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const { listening, toggleListening } = useVoiceInput((text) => setInput(text));
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hi, I'm Fy. Ask me anything about Feelform—question types, the drag-and-drop builder, publishing links, or results.",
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
          text: "I couldn't reach Feelform right now. Please try again in a moment.",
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
            aria-label="Ask Fy"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mb-3 flex h-[480px] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[22px] border border-white/20 bg-white/10 p-[1px] shadow-[0_24px_64px_rgba(0,0,0,0.55)] backdrop-blur-2xl"
          >
            <div className="flex h-full w-full flex-col overflow-hidden rounded-[21px] bg-[#141416]">
              {/* Glassmorphic Header */}
              <div className="flex items-center justify-between border-b border-white/10 bg-[#1C1C1E]/80 px-4 py-3 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <FyLogo size={34} />
                  <div>
                    <div className="flex items-center gap-1.5 text-[14px] font-semibold tracking-tight text-white">
                      <span>Ask Fy</span>
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    </div>
                    <div className="text-[11px] font-medium text-white/55">
                      Feelform Assistant
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close Ask Fy"
                  onClick={() => setOpen(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-white/75 transition-colors hover:bg-white/20 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Solid Chat Canvas */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-[#141416] p-4 text-[13.5px]">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[84%] rounded-[16px] px-3.5 py-2.5 leading-[1.45] ${
                        msg.role === "user"
                          ? "rounded-br-[5px] bg-white font-medium text-[#111113]"
                          : "rounded-bl-[5px] bg-[#262629] text-white/95"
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
                        className="rounded-lg border border-white/10 bg-[#222225] px-2.5 py-1.5 text-left text-[11.5px] font-medium text-white/80 transition-colors hover:border-white/25 hover:bg-[#2C2C30] hover:text-white"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

                {loading && (
                  <div className="flex items-center gap-2 text-xs text-white/55">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Fy is thinking...
                  </div>
                )}
              </div>

              {/* Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendQuestion(input);
                }}
                className="flex items-center gap-2 border-t border-white/10 bg-[#1C1C1E] p-3"
              >
                <button
                  type="button"
                  onClick={toggleListening}
                  aria-label={listening ? "Stop listening" : "Speak with Fy"}
                  title={listening ? "Stop listening" : "Speak with Fy"}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all ${
                    listening
                      ? "animate-pulse bg-rose-500 text-white"
                      : "bg-[#262629] text-white/75 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={listening ? "Listening... speak now" : "Message Fy..."}
                  className="w-full rounded-xl border border-white/10 bg-[#262629] px-3.5 py-2 text-[13px] text-white placeholder:text-white/45 focus:border-white/30 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={input.trim().length < 2 || loading}
                  aria-label="Send message"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#111113] transition-all hover:bg-white/90 disabled:opacity-35"
                >
                  <ArrowUp className="h-4 w-4 stroke-[2.25]" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Glassmorphic Launcher with Block Logo */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="group flex items-center gap-2.5 rounded-2xl border border-white/20 bg-[#1b1821]/92 p-1.5 pr-4 text-[13px] font-semibold tracking-tight text-white shadow-[0_12px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl transition-all duration-200 hover:scale-[1.02] hover:bg-[#26212e]"
      >
        <FyLogo size={32} />
        <span>Ask Fy</span>
      </button>
    </div>
  );
}
