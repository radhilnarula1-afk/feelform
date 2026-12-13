"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  GripVertical,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import type { PublicForm } from "@/shared/types/api";
import { FyLogo } from "@/shared/ui/FyLogo";
import { FormRunner } from "@/features/respondent/FormRunner";
import { FeelformAssistantWidget } from "./FeelformAssistantWidget";
import { LandingShowcaseSections } from "./LandingShowcaseSections";
import { NavbarMegaMenu } from "./NavbarMegaMenu";

const HERO_DEMO_FORM: PublicForm = {
  slug: "landing-demo",
  title: "Feelform Experience",
  theme: {},
  settings: {
    welcome: { enabled: false, title: "", description: "" },
    thankYou: {
      title: "That's the Feelform flow!",
      description: "Ready to build your own? Open the workspace to create and publish in seconds.",
    },
  },
  questions: [
    {
      id: "demo-1",
      type: "short_text",
      title: "First, what should we call you?",
      description: "Try typing your name and pressing Enter.",
      required: true,
      position: 0,
      settings: { placeholder: "Type your name..." },
    },
    {
      id: "demo-2",
      type: "multiple_choice",
      title: "What are you building today?",
      description: "Click an option to auto-advance.",
      required: true,
      position: 1,
      settings: {
        choices: [
          { id: "c1", label: "Customer Feedback Survey" },
          { id: "c2", label: "Event Registration" },
          { id: "c3", label: "Product Waitlist" },
        ],
        allowMultiple: false,
      },
    },
    {
      id: "demo-3",
      type: "rating",
      title: "How smooth does this feel?",
      required: true,
      position: 2,
      settings: { steps: 5, shape: "star" },
    },
    {
      id: "demo-4",
      type: "email",
      title: "Where should we send your template?",
      description: "Optional in this demo — or enter an email to test validation.",
      required: false,
      position: 3,
      settings: { placeholder: "name@example.com" },
    },
  ],
};

const SHOWCASE_TABS = [
  {
    id: "flow",
    badge: "ONE AT A TIME",
    title: "Conversational Flow",
    desc: "Full-screen questions with smooth vertical transitions, keyboard shortcuts, and zero clutter.",
  },
  {
    id: "builder",
    badge: "15 QUESTION TYPES",
    title: "Drag & Drop Builder",
    desc: "Reorder questions effortlessly, add logic jumps & custom themes, and preview live.",
  },
  {
    id: "results",
    badge: "REAL-TIME ANALYTICS",
    title: "Instant Insights",
    desc: "Track completion rates, option breakdowns, rating distributions, and export clean CSVs.",
  },
] as const;

export function LandingPage() {
  const [activeTab, setActiveTab] = useState(0);
  const [showcasePaused, setShowcasePaused] = useState(false);
  const [builderPreviewIdx, setBuilderPreviewIdx] = useState(1);
  const [bannerVisible, setBannerVisible] = useState(true);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion || showcasePaused) return;
    const timer = window.setInterval(() => {
      setActiveTab((prev) => (prev + 1) % SHOWCASE_TABS.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [reduceMotion, showcasePaused]);

  return (
    <div className="min-h-screen bg-[#1E1B24] text-white selection:bg-purple-500/40">
      {/* Top Dismissible Announcement Bar */}
      {bannerVisible && (
        <div className="relative z-50 border-b border-white/10 bg-[#15121A] px-4 py-2 text-center text-xs text-white/85">
          <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 pr-6">
            <span>
              Conversational forms with Groq AI &amp; Supabase Postgres support.
            </span>
            <Link
              href="/mcp"
              className="font-semibold text-purple-300 underline decoration-purple-400/50 underline-offset-4 hover:text-white"
            >
              Try Feelform MCP
            </Link>
            <span className="text-white/30">·</span>
            <Link
              href="/forms"
              className="font-semibold text-white/90 underline decoration-white/30 underline-offset-4 hover:text-white"
            >
              Open Workspace
            </Link>
          </div>
          <button
            type="button"
            aria-label="Dismiss announcement"
            onClick={() => setBannerVisible(false)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-white/50 hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Sticky Typeform-Style Full-Width Mega Menu Navbar */}
      <NavbarMegaMenu />

      {/* Dark Plum Hero */}
      <section className="relative overflow-hidden pb-20 pt-16 sm:pt-24">
        {/* Ambient Breathing Purple & Indigo Glow */}
        <motion.div
          aria-hidden
          animate={
            reduceMotion
              ? undefined
              : { scale: [1, 1.07, 1], opacity: [0.22, 0.34, 0.22] }
          }
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[780px] -translate-x-1/2 rounded-full bg-purple-600/25 blur-[120px]"
        />

        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-purple-200">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              <Sparkles className="h-3.5 w-3.5 text-purple-300" />
              AI forms &amp; automation
            </span>

            <h1
              className="mx-auto mt-6 max-w-4xl text-5xl font-normal leading-[1.05] tracking-tight sm:text-7xl"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Your favorite forms.
              <br />
              <span className="bg-gradient-to-r from-purple-200 via-white to-purple-300 bg-clip-text italic text-transparent">
                Now with AI automation.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#B5B0BE] sm:text-lg">
              Combine AI forms and automated workflows to drive revenue growth. Run in-depth research and manage the entire customer lifecycle. All in Feelform.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/forms"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-sm font-semibold text-[#191919] shadow-[0_10px_30px_rgba(255,255,255,0.12)] transition-all duration-300 hover:rounded-2xl hover:bg-white/95"
              >
                Get started — it&apos;s free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#showcase"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:rounded-2xl hover:bg-white/10"
              >
                Try interactive demo
              </a>
            </div>
            <p className="mt-4 text-xs text-white/45">
              No credit card required · Free AI form generator &amp; live analytics
            </p>
          </motion.div>

          {/* 3-Card Interactive Switcher */}
          <div
            id="showcase"
            onMouseEnter={() => setShowcasePaused(true)}
            onMouseLeave={() => setShowcasePaused(false)}
            className="mt-16 grid gap-4 text-left md:grid-cols-3"
          >
            {SHOWCASE_TABS.map((tab, idx) => {
              const isActive = activeTab === idx;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(idx)}
                  className={`relative overflow-hidden rounded-xl border p-5 text-left transition-all ${
                    isActive
                      ? "border-white/30 bg-white/10 shadow-[0_0_40px_rgba(168,85,247,0.18)]"
                      : "border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.07]"
                  }`}
                >
                  <span className="inline-block rounded bg-purple-500/20 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-purple-200">
                    {tab.badge}
                  </span>
                  <h2 className="mt-3 text-base font-semibold text-white">
                    {tab.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#B5B0BE]">
                    {tab.desc}
                  </p>
                  {isActive && (
                    <motion.div
                      key={`tab-progress-${tab.id}-${showcasePaused ? "paused" : "auto"}`}
                      layoutId="hero-tab-bar"
                      className="absolute bottom-0 left-0 h-0.5 w-full origin-left bg-purple-400"
                      initial={reduceMotion || showcasePaused ? { scaleX: 1 } : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={
                        reduceMotion || showcasePaused
                          ? { duration: 0.25 }
                          : { duration: 3, ease: "linear" }
                      }
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Interactive Stage */}
          <div
            onMouseEnter={() => setShowcasePaused(true)}
            onMouseLeave={() => setShowcasePaused(false)}
            className="mt-6 overflow-hidden rounded-2xl border border-white/15 bg-[#15121A] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs text-white/60">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              </div>
              <span>
                {activeTab === 0 && "Interactive Live Respondent Preview"}
                {activeTab === 1 && "Builder — Drag & Drop Question Order"}
                {activeTab === 2 && "Results — Question Summaries & CSV"}
              </span>
              <span className="text-purple-300">Feelform</span>
            </div>

            <AnimatePresence mode="wait">
              {activeTab === 0 && (
                <motion.div
                  key="stage-flow"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="h-[460px] text-left"
                >
                  <FormRunner form={HERO_DEMO_FORM} mode="preview" />
                </motion.div>
              )}

              {activeTab === 1 && (
                <motion.div
                  key="stage-builder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="grid h-[460px] bg-[#F7F7F5] text-left text-[#191919] md:grid-cols-12"
                >
                  <div className="border-r border-[#E5E4DF] bg-white p-4 md:col-span-4">
                    <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#5C5C58]">
                      <span>Questions</span>
                      <span className="text-[10px] font-normal text-[#8C8C86]">Click to preview</span>
                    </div>
                    <div className="space-y-2">
                      {[
                        { label: "1. First, what's your name?", q: "What should we call you?", type: "short_text" },
                        { label: "2. How satisfied are you?", q: "How satisfied are you with Feelform?", type: "rating" },
                        { label: "3. Which feature do you love?", q: "Which feature do you use most?", type: "choice" },
                        { label: "4. Work email address", q: "Where should we send your report?", type: "email" },
                      ].map((item, i) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => setBuilderPreviewIdx(i)}
                          className={`flex w-full items-center gap-2 rounded-lg border p-2.5 text-left text-xs font-medium transition-colors ${
                            i === builderPreviewIdx
                              ? "border-[#0445AF] bg-[#EBF1FC] text-[#0445AF]"
                              : "border-[#E5E4DF] bg-white hover:bg-[#F7F7F5]"
                          }`}
                        >
                          <GripVertical className="h-3.5 w-3.5 shrink-0 text-[#8C8C86]" />
                          <span className="truncate">{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col justify-center bg-[#1E1B24] p-8 text-white md:col-span-8">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={builderPreviewIdx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                      >
                        <span className="text-xs font-medium text-purple-300">
                          LIVE PREVIEW · QUESTION {builderPreviewIdx + 1}
                        </span>
                        <h3 className="mt-2 text-2xl font-medium">
                          {[
                            "What should we call you?",
                            "How satisfied are you with Feelform?",
                            "Which feature do you use most?",
                            "Where should we send your report?",
                          ][builderPreviewIdx]}
                        </h3>
                        {builderPreviewIdx === 1 ? (
                          <div className="mt-5 flex gap-2.5">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <div
                                key={n}
                                className={`flex h-11 w-11 items-center justify-center rounded-lg border ${
                                  n <= 4
                                    ? "border-white bg-white/20 text-white"
                                    : "border-white/25 bg-white/5 text-white/50"
                                }`}
                              >
                                <Star className={`h-4 w-4 ${n <= 4 ? "fill-current" : ""}`} />
                              </div>
                            ))}
                          </div>
                        ) : builderPreviewIdx === 2 ? (
                          <div className="mt-5 space-y-2 max-w-sm">
                            {["A · Conversational Flow", "B · AI Form Generator"].map((opt, idx) => (
                              <div
                                key={opt}
                                className={`rounded-lg border px-4 py-2.5 text-sm ${
                                  idx === 0
                                    ? "border-white bg-white/15"
                                    : "border-white/20 bg-white/5 text-white/80"
                                }`}
                              >
                                {opt}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="mt-5 max-w-sm border-b-2 border-white/30 pb-2 text-lg text-white/50">
                            {builderPreviewIdx === 3 ? "name@company.com" : "Type your answer here..."}
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}

              {activeTab === 2 && (
                <motion.div
                  key="stage-results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex h-[460px] flex-col justify-center bg-[#F7F7F5] p-8 text-left text-[#191919]"
                >
                  <div className="mx-auto grid w-full max-w-3xl gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-[#E5E4DF] bg-white p-4">
                      <div className="text-xs text-[#5C5C58]">Total Responses</div>
                      <div className="mt-1 text-3xl font-bold">128</div>
                    </div>
                    <div className="rounded-xl border border-[#E5E4DF] bg-white p-4">
                      <div className="text-xs text-[#5C5C58]">Completion Rate</div>
                      <div className="mt-1 text-3xl font-bold">94%</div>
                    </div>
                    <div className="rounded-xl border border-[#E5E4DF] bg-white p-4">
                      <div className="text-xs text-[#5C5C58]">NPS Score</div>
                      <div className="mt-1 text-3xl font-bold text-emerald-700">+64</div>
                    </div>
                  </div>
                  <div className="mx-auto mt-4 w-full max-w-3xl rounded-xl border border-[#E5E4DF] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">
                        Which feature do you use most?
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700">
                        <Sparkles className="h-3 w-3" />
                        Groq AI Insights
                      </span>
                    </div>
                    <div className="mt-4 space-y-3 text-xs font-medium">
                      {[
                        { label: "One-at-a-time Respondent Flow", pct: 58 },
                        { label: "AI Form Generator & Logic Jumps", pct: 29 },
                        { label: "Results & CSV Export", pct: 13 },
                      ].map((row) => (
                        <div key={row.label} className="space-y-1">
                          <div className="flex justify-between">
                            <span>{row.label}</span>
                            <span className="text-[#5C5C58]">{row.pct}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#F0EFEA]">
                            <motion.div
                              className="h-full rounded-full bg-[#191919]"
                              initial={{ width: 0 }}
                              animate={{ width: `${row.pct}%` }}
                              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Motion-rich 3D Showcase, Dark Flow & Marquee Sections */}
      <LandingShowcaseSections />

      {/* Final CTA & Footer */}
      <footer className="border-t border-white/10 bg-[#191919] py-16 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div>
            <div className="flex items-center justify-center gap-2.5 sm:justify-start">
              <FyLogo size={28} />
              <span className="font-semibold">Feelform</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/mcp"
              className="inline-flex items-center gap-2 rounded-md border border-white/20 px-4 py-2.5 text-sm font-medium text-white transition-all hover:rounded-xl hover:bg-white/10"
            >
              <Sparkles className="h-4 w-4 text-purple-300" />
              Feelform MCP
            </Link>
            <Link
              href="/forms"
              className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#191919] transition-all hover:rounded-xl"
            >
              Go to Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </footer>

      <FeelformAssistantWidget />
    </div>
  );
}
