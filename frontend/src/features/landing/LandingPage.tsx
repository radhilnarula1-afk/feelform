"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  GripVertical,
  Menu,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import type { PublicForm } from "@/shared/types/api";
import { FyLogo } from "@/shared/ui/FyLogo";
import { FormRunner } from "@/features/respondent/FormRunner";
import { FeelformAssistantWidget } from "./FeelformAssistantWidget";
import { LandingShowcaseSections } from "./LandingShowcaseSections";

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

const NAV_MENUS = [
  {
    label: "Platform",
    items: [
      { title: "Form Builder", desc: "Drag-and-drop 8 question types", href: "/forms" },
      { title: "Interactive Flow", desc: "One-question-at-a-time runner", href: "#showcase" },
      { title: "Results & AI Insights", desc: "Charts, CSV export & Groq summaries", href: "#features" },
    ],
  },
  {
    label: "Solutions",
    items: [
      { title: "Product Feedback", desc: "Collect ratings & qualitative notes", href: "/f/product-feedback-demo" },
      { title: "Event Registration", desc: "RSVPs, tracks & guest counts", href: "/f/event-registration-demo" },
    ],
  },
  {
    label: "Resources",
    items: [
      { title: "Live Templates", desc: "Try published forms instantly", href: "#templates" },
      { title: "Creator Workspace", desc: "Manage, publish & share forms", href: "/forms" },
    ],
  },
] as const;

export function LandingPage() {
  const [activeTab, setActiveTab] = useState(0);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
              href="/forms"
              className="font-semibold text-purple-300 underline decoration-purple-400/50 underline-offset-4 hover:text-white"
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

      {/* Sticky Typeform-Style Navbar with Block Fy Logo */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#1E1B24]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Left: Block Fy Logo + Wordmark + Dropdown Nav */}
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5">
              <FyLogo size={32} />
              <span className="text-[17px] font-semibold tracking-tight">
                Feelform
              </span>
            </Link>

            <nav className="hidden items-center gap-1 lg:flex">
              {NAV_MENUS.map((menu) => {
                const isOpen = openDropdown === menu.label;
                return (
                  <div
                    key={menu.label}
                    className="relative"
                    onMouseEnter={() => setOpenDropdown(menu.label)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenDropdown(isOpen ? null : menu.label)
                      }
                      className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-[14px] font-medium text-white/85 transition-colors hover:bg-white/[0.06] hover:text-white"
                    >
                      <span>{menu.label}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-150 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.15 }}
                          className="absolute left-0 top-full z-50 mt-1 w-64 rounded-xl border border-white/15 bg-[#1B1821]/95 p-2 shadow-2xl backdrop-blur-xl"
                        >
                          {menu.items.map((item) => (
                            <Link
                              key={item.title}
                              href={item.href}
                              onClick={() => setOpenDropdown(null)}
                              className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-white/[0.08]"
                            >
                              <div className="text-[13px] font-semibold text-white">
                                {item.title}
                              </div>
                              <div className="mt-0.5 text-[11.5px] text-[#B5B0BE]">
                                {item.desc}
                              </div>
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              <a
                href="#templates"
                className="rounded-md px-3 py-2 text-[14px] font-medium text-white/85 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                Templates
              </a>
            </nav>
          </div>

          {/* Right: Workspace + Secondary Bordered CTA + Primary White CTA */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/forms"
              className="hidden px-3 py-1.5 text-[14px] font-medium text-white/85 transition-colors hover:text-white sm:inline-block"
            >
              Workspace
            </Link>
            <Link
              href="/f/product-feedback-demo"
              className="hidden rounded-[6px] px-3.5 py-1.5 text-[14px] font-medium text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.4)] transition-all duration-200 hover:rounded-[10px] hover:bg-white/[0.08] md:inline-block"
            >
              Live demo
            </Link>
            <Link
              href="/forms"
              className="rounded-[6px] bg-white px-3.5 py-1.5 text-[14px] font-semibold text-[#191919] transition-all duration-200 hover:rounded-[10px] hover:bg-white/90"
            >
              Sign up
            </Link>
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-md p-2 text-white/80 hover:bg-white/10 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#1B1821] px-4 py-4 lg:hidden">
            <div className="space-y-2 text-sm">
              <Link
                href="/forms"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 font-medium hover:bg-white/10"
              >
                Creator Workspace
              </Link>
              <a
                href="#showcase"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 font-medium hover:bg-white/10"
              >
                Platform Showcase
              </a>
              <a
                href="#templates"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-lg px-3 py-2 font-medium hover:bg-white/10"
              >
                Live Templates
              </a>
            </div>
          </div>
        )}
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

      {/* Motion-rich 3D Showcase, Dark Flow & Marquee Sections */}
      <LandingShowcaseSections />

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
            <div className="flex items-center justify-center gap-2.5 sm:justify-start">
              <FyLogo size={28} />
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
