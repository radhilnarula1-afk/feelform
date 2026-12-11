"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BarChart3,
  Check,
  GripVertical,
  Keyboard,
  Layers,
  Sparkles,
  Star,
} from "lucide-react";
import type { PublicForm } from "@/shared/types/api";
import { FormRunner } from "@/features/respondent/FormRunner";
import { FeelformAssistantWidget } from "./FeelformAssistantWidget";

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
    badge: "8 QUESTION TYPES",
    title: "Drag & Drop Builder",
    desc: "Reorder questions effortlessly, edit inline, and watch the live preview update in real time.",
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

  return (
    <div className="min-h-screen bg-[#1E1B24] text-white selection:bg-purple-500/40">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#1E1B24]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-bold text-[#191919]">
              F
            </span>
            <span className="text-lg font-semibold tracking-tight">Feelform</span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-white/75 md:flex">
            <a href="#showcase" className="transition-colors hover:text-white">
              Platform
            </a>
            <a href="#features" className="transition-colors hover:text-white">
              Features
            </a>
            <a href="#templates" className="transition-colors hover:text-white">
              Live Demos
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/forms"
              className="hidden text-sm font-medium text-white/80 transition-colors hover:text-white sm:inline-block"
            >
              Workspace
            </Link>
            <Link
              href="/forms"
              className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-[#191919] transition-all duration-200 hover:rounded-xl hover:bg-white/90"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Dark Plum Hero */}
      <section className="relative overflow-hidden pb-20 pt-16 sm:pt-24">
        {/* Ambient Purple Glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[780px] -translate-x-1/2 rounded-full bg-purple-600/20 blur-[120px]"
        />

        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-purple-200">
              <Sparkles className="h-3.5 w-3.5 text-purple-300" />
              Conversational Form Platform
            </span>

            <h1
              className="mx-auto mt-6 max-w-3xl text-5xl font-normal leading-[1.06] tracking-tight sm:text-7xl"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Forms that feel like a{" "}
              <span className="italic text-purple-200">conversation</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#B5B0BE] sm:text-lg">
              Build engaging, one-question-at-a-time forms with drag-and-drop simplicity.
              Publish a shareable link in seconds and turn responses into clear insights.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/forms"
                className="inline-flex items-center gap-2 rounded-md bg-white px-6 py-3.5 text-sm font-semibold text-[#191919] transition-all duration-200 hover:rounded-xl hover:bg-white/95"
              >
                Get started — it&apos;s free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#showcase"
                className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:rounded-xl hover:bg-white/10"
              >
                Try interactive demo
              </a>
            </div>
          </motion.div>

          {/* 3-Card Interactive Switcher */}
          <div id="showcase" className="mt-16 grid gap-4 text-left md:grid-cols-3">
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
                      layoutId="hero-tab-bar"
                      className="absolute bottom-0 left-0 h-0.5 w-full bg-purple-400"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Interactive Stage */}
          <div className="mt-6 overflow-hidden rounded-2xl border border-white/15 bg-[#15121A] shadow-2xl">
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
                    <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#5C5C58]">
                      Questions
                    </div>
                    <div className="space-y-2">
                      {[
                        "1. First, what's your name?",
                        "2. How satisfied are you?",
                        "3. Which feature do you love?",
                        "4. Work email address",
                      ].map((item, i) => (
                        <div
                          key={item}
                          className={`flex items-center gap-2 rounded-lg border p-2.5 text-xs font-medium ${
                            i === 1
                              ? "border-[#0445AF] bg-[#EBF1FC]"
                              : "border-[#E5E4DF] bg-white"
                          }`}
                        >
                          <GripVertical className="h-3.5 w-3.5 text-[#8C8C86]" />
                          <span className="truncate">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col justify-center bg-[#1E1B24] p-8 text-white md:col-span-8">
                    <span className="text-xs font-medium text-purple-300">
                      LIVE PREVIEW · QUESTION 2
                    </span>
                    <h3 className="mt-2 text-2xl font-medium">
                      How satisfied are you with Feelform?
                    </h3>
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
                      <div className="text-xs text-[#5C5C58]">Avg Rating</div>
                      <div className="mt-1 text-3xl font-bold">4.8 ★</div>
                    </div>
                  </div>
                  <div className="mx-auto mt-4 w-full max-w-3xl rounded-xl border border-[#E5E4DF] bg-white p-5">
                    <div className="text-sm font-semibold">
                      Which feature do you use most?
                    </div>
                    <div className="mt-4 space-y-3 text-xs font-medium">
                      {[
                        { label: "One-at-a-time Respondent Flow", pct: 58 },
                        { label: "Drag-and-drop Builder", pct: 29 },
                        { label: "Results & CSV Export", pct: 13 },
                      ].map((row) => (
                        <div key={row.label} className="space-y-1">
                          <div className="flex justify-between">
                            <span>{row.label}</span>
                            <span className="text-[#5C5C58]">{row.pct}%</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-[#F0EFEA]">
                            <div
                              className="h-full rounded-full bg-[#191919]"
                              style={{ width: `${row.pct}%` }}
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

      {/* Light Editorial Feature Grid */}
      <section id="features" className="bg-[#F7F7F5] py-20 text-[#191919]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2
              className="text-4xl font-normal tracking-tight sm:text-5xl"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Designed for thoughtful creators and effortless responses
            </h2>
            <p className="mt-3 text-base text-[#5C5C58]">
              Every interaction is crafted to feel calm, fast, and accessible on desktop and mobile.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Layers,
                title: "8 Essential Question Types",
                body: "Short text, Long text, Multiple choice, Dropdown, Email, Number, Yes/No, and Star/Number Ratings—all validated on client and server.",
              },
              {
                icon: Keyboard,
                title: "Keyboard-First Navigation",
                body: "Respondents breeze through with Enter, Shift+Enter for multiline notes, and arrow steppers—with full reduced-motion support.",
              },
              {
                icon: BarChart3,
                title: "Shareable Links & Analytics",
                body: "Publish to a clean public URL with zero login required, inspect individual submissions, and export formulas-safe CSVs.",
              },
            ].map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="rounded-2xl border border-[#E5E4DF] bg-white p-7 shadow-xs"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F0EFEA] text-[#191919]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C5C58]">
                    {feat.body}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Demo Templates Section */}
      <section id="templates" className="bg-white py-20 text-[#191919]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2
                className="text-4xl font-normal tracking-tight"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Try a live published form
              </h2>
              <p className="mt-2 text-sm text-[#5C5C58]">
                These forms are live in your database—submit a response and see it appear in Results.
              </p>
            </div>
            <Link
              href="/forms"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0445AF] hover:underline"
            >
              Open Creator Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {[
              {
                title: "Product Feedback",
                slug: "product-feedback-demo",
                desc: "Welcome screen, star rating, multiple choice, long text, and email.",
              },
              {
                title: "Event Registration",
                slug: "event-registration-demo",
                desc: "Short text, email, track dropdown, yes/no lunch RSVP, and guest count.",
              },
            ].map((tpl) => (
              <Link
                key={tpl.slug}
                href={`/f/${tpl.slug}`}
                className="group flex items-center justify-between rounded-2xl border border-[#E5E4DF] bg-[#F7F7F5] p-6 transition-all hover:border-[#191919] hover:bg-white"
              >
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4EA] px-2.5 py-0.5 text-xs font-medium text-[#137333]">
                    <Check className="h-3 w-3" />
                    Published Demo
                  </span>
                  <h3 className="mt-3 text-lg font-semibold">{tpl.title}</h3>
                  <p className="mt-1 text-sm text-[#5C5C58]">{tpl.desc}</p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5E4DF] bg-white transition-transform group-hover:translate-x-1">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA & Footer */}
      <footer className="border-t border-white/10 bg-[#191919] py-16 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div>
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-xs font-bold text-[#191919]">
                F
              </span>
              <span className="font-semibold">Feelform</span>
            </div>
            <p className="mt-2 text-xs text-white/60">
              Original conversational form builder · Educational project, not affiliated with Typeform.
            </p>
          </div>
          <Link
            href="/forms"
            className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#191919] transition-all hover:rounded-xl"
          >
            Go to Workspace
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </footer>

      <FeelformAssistantWidget />
    </div>
  );
}
