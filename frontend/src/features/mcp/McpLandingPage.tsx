"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Bot,
  Check,
  ChevronDown,
  Copy,
  Lock,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import { NavbarMegaMenu } from "@/features/landing/NavbarMegaMenu";
import { FeelformAssistantWidget } from "@/features/landing/FeelformAssistantWidget";
import { FyLogo } from "@/shared/ui/FyLogo";

const USE_CASES = [
  {
    id: "create",
    badge: "CREATE FORMS",
    quote: "“Create a lead-gen form for our webinar and send every response to #marketing”",
    previewTitle: "Created: Webinar Lead-Gen Form",
    previewSteps: [
      "Generated 5 conversational questions (Name, Email, Role, Company Size, Topic)",
      "Added logic jump for enterprise leads (>500 seats)",
      "Connected webhook -> #marketing Slack channel",
    ],
  },
  {
    id: "analyze",
    badge: "ANALYZE RESPONSES",
    quote: "“Summarize the top themes from last month’s user research survey”",
    previewTitle: "Groq AI Research Synthesis (128 responses)",
    previewSteps: [
      "Top theme #1 (64%): Mobile one-question flow boosted finish rate",
      "Top theme #2 (23%): Requested Slack & HubSpot instant alerts",
      "NPS Score: +64 (89% promoters)",
    ],
  },
  {
    id: "contacts",
    badge: "MANAGE CONTACTS",
    quote: "“Create a new contact every time someone fills out the Contact Sales form.”",
    previewTitle: "Contacts Sync Active",
    previewSteps: [
      "Mapped email, full_name, and company fields",
      "Auto-tagged qualified leads as 'Sales Inbound'",
      "Synced 14 new contacts to Workspace directory",
    ],
  },
  {
    id: "automate",
    badge: "AUTOMATE WORKFLOWS",
    quote: "“Build an onboarding checklist and send me a weekly completion digest”",
    previewTitle: "Onboarding Automation Published",
    previewSteps: [
      "Built 6-step onboarding check-in with Statement & Rating blocks",
      "Configured webhook trigger on response completion",
      "Scheduled weekly digest summary",
    ],
  },
] as const;

const PROMPT_CARDS = [
  {
    badge: "CREATE FORMS",
    quote: "“Build a form that collects RSVPs for our upcoming webinar.”",
  },
  {
    badge: "ANALYZE RESPONSES",
    quote: "“Create a 10-slide presentation that summarizes the key findings of my customer feedback survey.”",
  },
  {
    badge: "AUTOMATE WORKFLOWS",
    quote: "“Send a follow-up email to every customer who fills out our Contact Sales form.”",
  },
  {
    badge: "MANAGE CONTACTS",
    quote: "“Add everyone who completed our event survey to the newsletter contact list.”",
  },
  {
    badge: "CREATE FORMS",
    quote: "“Turn our NPS survey into a quiz with branching logic.”",
  },
  {
    badge: "ANALYZE RESPONSES",
    quote: "“Flag negative responses from this week and draft a reply to each one.”",
  },
];

const CONNECT_TABS = {
  claude: {
    label: "Claude",
    cta: "Connect to Claude",
    steps: [
      { title: "Open Connectors", desc: "In Claude, go to Customize → Connectors." },
      { title: "Add Feelform", desc: "Find Feelform in the connector directory and click Connect." },
      { title: "Approve and ask", desc: "Log in with Feelform to approve access and start prompting." },
    ],
  },
  chatgpt: {
    label: "ChatGPT",
    cta: "Connect to ChatGPT",
    steps: [
      { title: "Open Plugins", desc: "Go to Plugins on the left sidebar menu." },
      { title: "Add Feelform", desc: "Find Feelform in the plugins directory and click install." },
      { title: "Approve and ask", desc: "Log in with Feelform to approve access and start prompting." },
    ],
  },
  other: {
    label: "Other",
    cta: "Open Workspace",
    steps: [
      { title: "Open Connectors", desc: "Go to Connectors in your AI tool, and add a custom connector." },
      { title: "Add Feelform", desc: "Copy and paste the URL below into the MCP server field, then click save." },
      { title: "Approve and ask", desc: "Log in with Feelform to approve access and start prompting." },
    ],
  },
} as const;

const FAQS = [
  {
    q: "What is Model Context Protocol (MCP)?",
    a: "Model Context Protocol (MCP) is an open standard that lets AI assistants like Claude, ChatGPT, and Cursor securely connect to external tools and data sources like Feelform without custom glue code.",
  },
  {
    q: "How do I connect Claude to Feelform?",
    a: "Open Claude → Customize → Connectors, select Feelform (or paste the remote MCP URL under Custom Connector), approve workspace access, and start creating or analyzing forms right from chat.",
  },
  {
    q: "Is Feelform's MCP server an AI form builder?",
    a: "Yes — it lets any MCP-compatible AI tool create new forms, add questions and logic jumps, fetch response stats, and trigger webhooks directly in your Feelform workspace.",
  },
  {
    q: "Is Feelform MCP secure? Who can access my data?",
    a: "You stay in full control of permissions: grant read-only access for analytics or require approval for write/delete actions, and revoke access anytime.",
  },
];

export function McpLandingPage() {
  const [activeUseCase, setActiveUseCase] = useState(0);
  const [connectTab, setConnectTab] = useState<"claude" | "chatgpt" | "other">("claude");
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const mcpUrl = "https://api.feelform.app/mcp";

  const handleCopyUrl = () => {
    void navigator.clipboard.writeText(mcpUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const jumpToConnect = (tab: "claude" | "chatgpt") => {
    setConnectTab(tab);
    const el = document.getElementById("how-to-connect");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const currentCase = USE_CASES[activeUseCase];
  const currentSteps = CONNECT_TABS[connectTab];

  return (
    <div className="min-h-screen bg-[#faf9fb] text-[#2a222b]">
      <NavbarMegaMenu />

      {/* 1. Split Hero (#2a222b) */}
      <section className="grid min-h-[620px] bg-[#2a222b] text-white lg:grid-cols-2">
        {/* Left Media Panel */}
        <div
          className="relative flex items-center justify-center overflow-hidden p-8 sm:p-12"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, #b96dd5 0%, #6b3b7d 45%, #2a222b 100%)",
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/25 bg-black/35 p-6 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center gap-2 text-xs font-medium text-purple-200">
              <Bot className="h-4 w-4" />
              Your AI assistant · Connected to Feelform MCP
            </div>
            <p className="mt-4 rounded-xl border border-white/15 bg-white/10 p-3.5 text-sm leading-relaxed text-white">
              “Create a 3-slide presentation summarizing the top customer feedback trends from our Q4 survey.”
            </p>
            <div className="mt-4 flex items-center justify-between rounded-xl border border-white/20 bg-white/95 p-3.5 text-[#191919]">
              <div>
                <div className="text-xs font-bold">Key Feedback Trends</div>
                <div className="text-[11px] text-[#6f6f6f]">Presentation · PPTX · 128 responses</div>
              </div>
              <span className="rounded-lg bg-[#2a222b] px-2.5 py-1 text-[11px] font-semibold text-white">
                Ready
              </span>
            </div>
          </div>
        </div>

        {/* Right Content Panel */}
        <div className="flex flex-col justify-center px-6 py-16 sm:px-14 lg:px-20 lg:py-24">
          <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#c98fe6]">
            FEELFORM MCP SERVER
          </span>
          <h1
            className="mt-4 text-4xl font-normal leading-[1.06] tracking-tight text-white sm:text-6xl"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Connect the AI tools you already use to Feelform’s MCP
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-white/85">
            Connect Claude, ChatGPT, or any MCP-ready assistant to your Feelform workspace. Create forms, analyze responses, and automate workflows directly from chat.
          </p>
          <div className="mt-8">
            <a
              href="#how-to-connect"
              className="inline-flex items-center gap-2 rounded-[10px] bg-white px-6 py-3.5 text-sm font-semibold text-[#191919] transition-all hover:rounded-2xl hover:bg-white/95"
            >
              Connect now
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 2. What Is MCP 50/50 Light Section */}
      <section id="what-is-mcp" className="bg-white py-20 text-[#2a222b]">
        <div className="mx-auto grid max-w-[1216px] items-center gap-12 px-6 lg:grid-cols-2 lg:px-10">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#9454ab]">
              WHAT IS THE FEELFORM MCP SERVER?
            </span>
            <h2
              className="mt-3 text-4xl font-normal tracking-tight sm:text-5xl"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Act in Feelform from an AI chat
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#655d67]">
              Model Context Protocol (MCP) is the open standard connecting Claude, ChatGPT, and other AI tools directly to your Feelform workspace—so you can build forms, analyze responses, manage contacts, and trigger webhooks without leaving chat.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => jumpToConnect("claude")}
                className="rounded-[10px] bg-[#191919] px-5 py-3 text-sm font-semibold text-white transition-all hover:rounded-2xl"
              >
                Connect to Claude
              </button>
              <button
                type="button"
                onClick={() => jumpToConnect("chatgpt")}
                className="rounded-[10px] border border-[#2a222b]/25 px-5 py-3 text-sm font-semibold text-[#2a222b] transition-all hover:rounded-2xl hover:bg-[#faf9fb]"
              >
                Connect to ChatGPT
              </button>
            </div>
          </div>

          <div
            className="flex min-h-[400px] flex-col items-center justify-center rounded-[24px] p-8 text-center"
            style={{
              background:
                "linear-gradient(120deg, #b96dd5 0%, #d9a9ec 55%, #eccffa 100%)",
            }}
          >
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-lg">
                <FyLogo size={38} variant="light" />
              </div>
              <span className="text-xl font-bold text-[#2a222b]">↔</span>
              <div className="flex gap-2.5">
                {["Claude", "ChatGPT", "Cursor"].map((client) => (
                  <span
                    key={client}
                    className="rounded-xl border border-white/60 bg-white/90 px-3.5 py-2.5 text-xs font-bold text-[#2a222b] shadow-md"
                  >
                    {client}
                  </span>
                ))}
              </div>
            </div>
            <p className="mt-6 max-w-xs text-sm font-medium text-[#2a222b]/85">
              One remote MCP connection powers every AI client in your stack.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Interactive Use-Case Showcase (#what-you-can-do) */}
      <section id="what-you-can-do" className="bg-[#2a222b] py-24 text-white">
        <div className="mx-auto max-w-[1216px] px-6 lg:px-10">
          <div className="mx-auto max-w-[820px] text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#c98fe6]">
              WHAT YOU CAN DO WITH AN MCP INTEGRATION
            </span>
            <h2
              className="mt-3 text-4xl font-normal tracking-tight sm:text-5xl"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Don&apos;t just ask. Take action.
            </h2>
            <p className="mt-4 text-base text-white/75">
              Feelform MCP extends the power of Feelform to Claude, ChatGPT, and other AI tools, letting you create, analyze, and automate like never before.
            </p>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-12">
            {/* 4 Vertical Tabs */}
            <div className="space-y-4 lg:col-span-5">
              {USE_CASES.map((uc, idx) => {
                const active = activeUseCase === idx;
                return (
                  <button
                    key={uc.id}
                    type="button"
                    onClick={() => setActiveUseCase(idx)}
                    style={
                      active
                        ? {
                            background:
                              "radial-gradient(circle at 12% 20%, rgba(185,109,213,0.22), rgba(255,255,255,0.03) 65%)",
                          }
                        : undefined
                    }
                    className={`w-full rounded-2xl border p-6 text-left transition-all ${
                      active
                        ? "border-white/35"
                        : "border-white/12 bg-white/[0.04] hover:border-white/25"
                    }`}
                  >
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                        active ? "bg-[#b96dd5] text-white" : "bg-white/15 text-white/80"
                      }`}
                    >
                      {uc.badge}
                    </span>
                    <p
                      className={`mt-3 text-base leading-snug ${
                        active ? "text-white" : "text-white/65"
                      }`}
                    >
                      {uc.quote}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right Gradient Stage */}
            <div
              className="flex min-h-[420px] flex-col justify-center rounded-[20px] p-8 sm:p-10 lg:col-span-7"
              style={{
                background:
                  "linear-gradient(135deg, #b95fd9 0%, #4d2a52 55%, #2a1f2c 100%)",
              }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentCase.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="rounded-2xl border border-white/20 bg-[#1c1520]/90 p-6 shadow-2xl backdrop-blur-md"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#eccffa]">
                    <Sparkles className="h-4 w-4" />
                    {currentCase.previewTitle}
                  </div>
                  <div className="mt-5 space-y-3">
                    {currentCase.previewSteps.map((step) => (
                      <div
                        key={step}
                        className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.05] p-3 text-sm text-white/90"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="mt-10 text-center">
            <a
              href="#how-to-connect"
              className="inline-flex items-center gap-2 rounded-[10px] bg-white px-6 py-3.5 text-sm font-semibold text-[#191919] transition-all hover:rounded-2xl"
            >
              Connect now
            </a>
          </div>
        </div>
      </section>

      {/* 4. Do Even More Prompt Carousel */}
      <section className="border-t border-white/10 bg-[#2a222b] py-20 text-white">
        <div className="mx-auto max-w-[1328px] px-6">
          <h2
            className="text-center text-3xl font-normal tracking-tight sm:text-4xl"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Do even more with the Feelform MCP
          </h2>
          <div className="mt-10 flex gap-5 overflow-x-auto pb-4">
            {PROMPT_CARDS.map((card, i) => (
              <div
                key={i}
                style={{
                  background:
                    "radial-gradient(circle at 10% 10%, rgba(185,109,213,0.18), rgba(255,255,255,0.03) 65%)",
                }}
                className="w-[360px] shrink-0 rounded-2xl border border-white/15 p-6"
              >
                <span className="inline-block rounded-full bg-[#b96dd5] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                  {card.badge}
                </span>
                <p className="mt-4 text-sm leading-relaxed text-white/90">{card.quote}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Quick to Connect 3-Column Light Section */}
      <section className="bg-[#faf9fb] py-24 text-[#2a222b]">
        <div className="mx-auto max-w-[1216px] px-6 lg:px-10">
          <h2
            className="text-center text-4xl font-normal tracking-tight sm:text-5xl"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Quick to connect, powerful to use
          </h2>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {[
              {
                icon: Zap,
                eyebrow: "NO TECH SKILLS NEEDED",
                title: "Set up in seconds",
                desc: "Search in Claude/ChatGPT directories, or paste the MCP URL in other AI tools.",
              },
              {
                icon: Lock,
                eyebrow: "YOU CONTROL ACCESS",
                title: "Choose what’s allowed",
                desc: "Grant read-only access or allow AI to make changes per task.",
              },
              {
                icon: Terminal,
                eyebrow: "WORK WITH YOUR CONTEXT",
                title: "Go from chat to action",
                desc: "Use existing memory, skills, and instructions in your AI tools.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-[#e5e1e5] bg-white p-7">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7edfc] text-[#9454ab]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="mt-5 text-[11px] font-semibold uppercase tracking-wider text-[#9454ab]">
                    {item.eyebrow}
                  </div>
                  <h3 className="mt-2 text-xl font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#655d67]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Interactive Setup Guide (#how-to-connect) */}
      <section id="how-to-connect" className="scroll-mt-20 bg-[#2a222b] py-24 text-white">
        <div className="mx-auto max-w-[1216px] px-6 lg:px-10">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#c98fe6]">
              HOW TO CONNECT TO THE REMOTE MCP SERVER
            </span>
            <h2
              className="mt-3 text-4xl font-normal tracking-tight sm:text-5xl"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Set up in seconds. No code required.
            </h2>
            <p className="mt-3 text-base text-white/75">
              Choose your preferred AI tool and we’ll show you how to get started.
            </p>

            {/* Pill Tab Switcher */}
            <div className="mx-auto mt-8 inline-flex rounded-full bg-white/10 p-1.5">
              {(["claude", "chatgpt", "other"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setConnectTab(key)}
                  className={`rounded-full px-6 py-2 text-xs font-semibold transition-colors ${
                    connectTab === key
                      ? "bg-white text-[#2a222b]"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  {CONNECT_TABS[key].label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {currentSteps.steps.map((step, i) => (
              <div
                key={step.title}
                style={{
                  background:
                    "radial-gradient(circle at 90% 10%, rgba(185,109,213,0.22), rgba(255,255,255,0.03) 65%)",
                }}
                className="rounded-[20px] border border-white/15 p-6"
              >
                <span className="text-xs font-semibold text-[#c98fe6]">STEP {i + 1}</span>
                <h3
                  className="mt-2 text-2xl font-normal"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{step.desc}</p>
              </div>
            ))}
          </div>

          {/* Copyable MCP Server URL Box */}
          <div className="mx-auto mt-10 max-w-[620px] text-center">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
              YOUR MCP SERVER URL
            </div>
            <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-white/20 bg-white/[0.08] px-4 py-3">
              <code className="truncate font-mono text-sm text-white">{mcpUrl}</code>
              <button
                type="button"
                onClick={handleCopyUrl}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  copied ? "bg-[#eccffa] text-[#2a222b]" : "bg-white text-[#191919]"
                }`}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <p className="mt-3 text-xs text-white/60">
              You approve access with your Feelform workspace. No API keys, nothing to deploy, disconnect anytime.
            </p>
          </div>
        </div>
      </section>

      {/* 7. FAQs Accordion */}
      <section className="bg-white py-24 text-[#2a222b]">
        <div className="mx-auto max-w-3xl px-6">
          <h2
            className="text-center text-4xl font-normal tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Feelform MCP FAQs
          </h2>
          <div className="mt-10 divide-y divide-[#e5e1e5] border-y border-[#e5e1e5]">
            {FAQS.map((faq, i) => {
              const open = openFaq === i;
              return (
                <div key={faq.q} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : i)}
                    className="flex w-full items-center justify-between text-left text-base font-semibold"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {open && (
                    <p className="mt-3 text-sm leading-relaxed text-[#655d67]">{faq.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Bottom CTA & Footer */}
      <section className="bg-[#faf9fb] py-20 text-center text-[#2a222b]">
        <div className="mx-auto max-w-2xl px-6">
          <h2
            className="text-4xl font-normal tracking-tight sm:text-5xl"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Feelform has entered the (AI) chat
          </h2>
          <p className="mt-3 text-base text-[#655d67]">
            Connect your favorite AI assistant and start building forms in seconds.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <a
              href="#how-to-connect"
              className="rounded-[10px] bg-[#191919] px-6 py-3 text-sm font-semibold text-white transition-all hover:rounded-2xl"
            >
              Connect now
            </a>
            <Link
              href="/forms"
              className="rounded-[10px] border border-[#2a222b]/25 bg-white px-6 py-3 text-sm font-semibold text-[#2a222b] transition-all hover:rounded-2xl"
            >
              Open Workspace
            </Link>
          </div>
        </div>
      </section>

      <FeelformAssistantWidget />
    </div>
  );
}
