"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  Copy,
  LayoutGrid,
  LayoutTemplate,
  Menu,
  PhoneCall,
  Sparkles,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { FyLogo } from "@/shared/ui/FyLogo";

type MenuKey = "Platform" | "Solutions" | "Resources";

const PLATFORM_ITEMS: {
  title: string;
  desc: string;
  href: string;
  badge?: string;
}[] = [
  { title: "Platform overview", desc: "What is Feelform?", href: "#showcase" },
  { title: "Feelform AI", desc: "Your AI know-pilot", href: "/forms" },
  { title: "Feelform MCP", desc: "Use Feelform from your AI tools", href: "/mcp", badge: "NEW" },
  { title: "Growth Flow", desc: "Automated workflows for GTM teams", href: "#features", badge: "NEW" },
  { title: "Research Flow", desc: "AI-moderated research studies", href: "/forms", badge: "NEW" },
  { title: "Contacts & Automations", desc: "Automated workflows to grow your business", href: "/forms" },
  { title: "Video engagement", desc: "Interactive video forms", href: "#features" },
  { title: "Analytics and reporting", desc: "Answers you can act on", href: "/forms" },
  { title: "Integrations", desc: "Connect all your apps", href: "/forms" },
];

const PLATFORM_TOOLS = [
  "Form builder",
  "Survey maker",
  "Quiz maker",
  "Test maker",
  "Poll builder",
  "Application form builder",
  "Landing page builder",
  "NPS form builder",
  "Registration form builder",
  "Short form builder",
];

export function NavbarMegaMenu() {
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [mcpDrawerOpen, setMcpDrawerOpen] = useState(false);
  const [mcpCopied, setMcpCopied] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCopyMcp = () => {
    void navigator.clipboard.writeText("https://api.feelform.app/mcp");
    setMcpCopied(true);
    setTimeout(() => setMcpCopied(false), 1800);
  };

  return (
    <header
      className="sticky top-0 z-40 border-b border-white/10 bg-[#221A26]/95 backdrop-blur-md"
      onMouseLeave={() => setOpenMenu(null)}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Left: Logo + Top-Level Menu */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5">
            <FyLogo size={32} />
            <span className="text-[17px] font-semibold tracking-tight text-white">
              Feelform
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {(["Platform", "Solutions", "Resources"] as const).map((key) => {
              const isOpen = openMenu === key;
              return (
                <button
                  key={key}
                  type="button"
                  onMouseEnter={() => setOpenMenu(key)}
                  onClick={() => setOpenMenu(isOpen ? null : key)}
                  className={`inline-flex items-center gap-1 rounded-md px-3 py-2 text-[14px] font-medium transition-colors ${
                    isOpen ? "text-white" : "text-white/80 hover:text-white"
                  }`}
                >
                  <span>{key}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              );
            })}

            <Link
              href="/forms"
              className="rounded-md px-3 py-2 text-[14px] font-medium text-white/80 transition-colors hover:text-white"
            >
              Pricing
            </Link>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                setMcpDrawerOpen((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold transition-all ${
                mcpDrawerOpen
                  ? "border-purple-300 bg-purple-500/25 text-white"
                  : "border-white/15 bg-white/[0.06] text-purple-200 hover:border-purple-300/40 hover:text-white"
              }`}
            >
              <Sparkles className="h-3 w-3 text-purple-300" />
              MCP
              <span className="rounded-full bg-gradient-to-r from-purple-500 to-fuchsia-500 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                NEW
              </span>
            </button>
          </nav>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/mcp"
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium text-purple-200 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <Sparkles className="h-3.5 w-3.5 text-purple-300" />
            <span>Feelform MCP</span>
          </Link>
          <Link
            href="/forms"
            className="hidden px-3 py-1.5 text-[14px] font-medium text-white/85 transition-colors hover:text-white sm:inline-block"
          >
            Workspace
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

      {/* Full-Width Typeform-Style Mega Menu */}
      <AnimatePresence>
        {openMenu && (
          <motion.div
            key={openMenu}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full hidden border-b border-white/10 bg-[#221A26] py-8 shadow-2xl lg:block"
          >
            <div className="mx-auto max-w-5xl px-6">
              {openMenu === "Platform" && (
                <div className="grid grid-cols-12 gap-8">
                  {/* Col 1: PLATFORM */}
                  <div className="col-span-4 border-r border-white/10 pr-6">
                    <div className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      <LayoutGrid className="h-3.5 w-3.5" />
                      PLATFORM
                    </div>
                    <div className="space-y-3">
                      {PLATFORM_ITEMS.map((item) => (
                        <Link
                          key={item.title}
                          href={item.href}
                          onClick={() => setOpenMenu(null)}
                          className="group block rounded-md py-0.5"
                        >
                          <div className="flex items-center gap-2 text-[13px] font-semibold text-white group-hover:text-purple-200">
                            <span>{item.title}</span>
                            {item.badge && (
                              <span className="rounded-full bg-gradient-to-r from-purple-500 to-fuchsia-500 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <div className="text-[11.5px] text-white/55">{item.desc}</div>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Col 2: TOOLS */}
                  <div className="col-span-4 border-r border-white/10 pr-6">
                    <div className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      <Wrench className="h-3.5 w-3.5" />
                      TOOLS
                    </div>
                    <div className="space-y-2.5">
                      {PLATFORM_TOOLS.map((tool) => (
                        <Link
                          key={tool}
                          href="/forms"
                          onClick={() => setOpenMenu(null)}
                          className="block text-[13px] font-medium text-white/90 transition-colors hover:text-purple-200"
                        >
                          {tool}
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Col 3: TEMPLATES & RESEARCH FLOW */}
                  <div className="col-span-4 space-y-6">
                    <div>
                      <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">
                        <LayoutTemplate className="h-3.5 w-3.5" />
                        TEMPLATES
                      </div>
                      <Link
                        href="/forms"
                        onClick={() => setOpenMenu(null)}
                        className="block rounded-xl border border-white/10 bg-gradient-to-br from-purple-500/20 via-white/10 to-white/5 p-3.5 hover:border-purple-300/40"
                      >
                        <div className="rounded-lg bg-white p-3 text-[#191919]">
                          <div className="text-[10px] font-semibold text-purple-700">
                            Feelform Templates
                          </div>
                          <div className="mt-1 text-xs font-medium">
                            What&apos;s the best email to reach you on?
                          </div>
                          <div className="mt-2 inline-block rounded bg-[#191919] px-2 py-0.5 text-[10px] font-semibold text-white">
                            Continue
                          </div>
                        </div>
                      </Link>
                      <p className="mt-2.5 text-xs text-white/75">
                        Free form, survey, and quiz templates
                      </p>
                      <Link
                        href="/forms"
                        onClick={() => setOpenMenu(null)}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-white underline underline-offset-4 hover:text-purple-200"
                      >
                        Choose one
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>

                    <div>
                      <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">
                        <Sparkles className="h-3.5 w-3.5" />
                        RESEARCH FLOW
                      </div>
                      <Link
                        href="/forms"
                        onClick={() => setOpenMenu(null)}
                        className="block rounded-xl border border-white/10 bg-gradient-to-br from-[#2B2034] to-[#17121C] p-3.5 hover:border-purple-300/40"
                      >
                        <div className="text-xs font-semibold text-white">
                          AI-moderated user studies
                        </div>
                        <p className="mt-1 text-[11px] text-white/60">
                          Run in-depth AI-moderated studies in hours
                        </p>
                        <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-purple-300">
                          Learn more
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {openMenu === "Solutions" && (
                <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-4 border-r border-white/10 pr-6">
                    <div className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      <Sparkles className="h-3.5 w-3.5" />
                      BY USE CASE
                    </div>
                    <div className="space-y-3">
                      {[
                        { title: "Lead generation", desc: "Qualify & route inbound leads" },
                        { title: "Customer feedback", desc: "Measure NPS & product sentiment" },
                        { title: "Event registration", desc: "Collect RSVPs & session preferences" },
                        { title: "Employee engagement", desc: "Pulse checks & onboarding surveys" },
                      ].map((item) => (
                        <Link
                          key={item.title}
                          href="/forms"
                          onClick={() => setOpenMenu(null)}
                          className="group block"
                        >
                          <div className="text-[13px] font-semibold text-white group-hover:text-purple-200">
                            {item.title}
                          </div>
                          <div className="text-[11.5px] text-white/55">{item.desc}</div>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-4 border-r border-white/10 pr-6">
                    <div className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      <Users className="h-3.5 w-3.5" />
                      BY TEAM
                    </div>
                    <div className="space-y-2.5">
                      {["Marketing", "Product", "HR & People", "Customer Success", "Founders & GTM"].map(
                        (team) => (
                          <Link
                            key={team}
                            href="/forms"
                            onClick={() => setOpenMenu(null)}
                            className="block text-[13px] font-medium text-white/90 hover:text-purple-200"
                          >
                            {team}
                          </Link>
                        )
                      )}
                    </div>
                  </div>

                  <div className="col-span-4 space-y-3">
                    <div className="mb-4 text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      LIVE PUBLISHED DEMOS
                    </div>
                    <Link
                      href="/f/product-feedback-demo"
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-xl border border-white/10 bg-white/[0.04] p-3.5 hover:bg-white/[0.08]"
                    >
                      <div className="text-xs font-semibold text-white">Product Feedback</div>
                      <div className="mt-1 text-[11px] text-white/60">
                        Try the live conversational survey
                      </div>
                    </Link>
                    <Link
                      href="/f/event-registration-demo"
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-xl border border-white/10 bg-white/[0.04] p-3.5 hover:bg-white/[0.08]"
                    >
                      <div className="text-xs font-semibold text-white">Event Registration</div>
                      <div className="mt-1 text-[11px] text-white/60">
                        Try the live RSVP &amp; track selector
                      </div>
                    </Link>
                  </div>
                </div>
              )}

              {openMenu === "Resources" && (
                <div className="grid grid-cols-12 gap-8">
                  {/* Col 1: SUPPORT */}
                  <div className="col-span-4 border-r border-white/10 pr-6">
                    <div className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      <PhoneCall className="h-3.5 w-3.5" />
                      SUPPORT
                    </div>
                    <div className="space-y-4">
                      {[
                        { title: "Help center", desc: "Find quick answers", href: "/forms" },
                        { title: "Community", desc: "Share and interact", href: "/forms" },
                        { title: "Contact us", desc: "Speak to our team", href: "/forms" },
                      ].map((item) => (
                        <Link
                          key={item.title}
                          href={item.href}
                          onClick={() => setOpenMenu(null)}
                          className="group block"
                        >
                          <div className="text-[13px] font-semibold text-white group-hover:text-purple-200">
                            {item.title}
                          </div>
                          <div className="text-[11.5px] text-white/55">{item.desc}</div>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Col 2: COMPANY */}
                  <div className="col-span-4 border-r border-white/10 pr-6">
                    <div className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      <Building2 className="h-3.5 w-3.5" />
                      COMPANY
                    </div>
                    <div className="space-y-4">
                      {[
                        { title: "Partners", desc: "Browse or join", href: "/forms" },
                        { title: "Careers", desc: "Join our team", href: "/forms" },
                        { title: "Webinars", desc: "Learn and get inspired", href: "#showcase" },
                      ].map((item) => (
                        <Link
                          key={item.title}
                          href={item.href}
                          onClick={() => setOpenMenu(null)}
                          className="group block"
                        >
                          <div className="text-[13px] font-semibold text-white group-hover:text-purple-200">
                            {item.title}
                          </div>
                          <div className="text-[11.5px] text-white/55">{item.desc}</div>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Col 3: BLOG */}
                  <div className="col-span-4">
                    <div className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      <BookOpen className="h-3.5 w-3.5" />
                      BLOG
                    </div>
                    <Link
                      href="#showcase"
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-xl border border-white/10 bg-white p-3"
                    >
                      <div className="flex gap-2">
                        <div className="w-8 rounded bg-[#f1f0f4]" />
                        <div className="flex-1 rounded bg-purple-100/80 p-3">
                          <div className="h-2 w-16 rounded bg-purple-400/50" />
                          <div className="mt-2 h-2 w-24 rounded bg-purple-300/60" />
                        </div>
                      </div>
                    </Link>
                    <p className="mt-3 text-xs text-white/80">
                      Our guides, latest news, and more.
                    </p>
                    <Link
                      href="#showcase"
                      onClick={() => setOpenMenu(null)}
                      className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-white underline underline-offset-4 hover:text-purple-200"
                    >
                      Browse blog
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-Down MCP Pop-Up Drawer */}
      <AnimatePresence>
        {mcpDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full z-50 border-b border-purple-300/20 bg-[#2a222b] py-6 shadow-2xl"
            style={{
              backgroundImage:
                "radial-gradient(circle at 80% 0%, rgba(185,109,213,0.22), transparent 55%)",
            }}
          >
            <div className="mx-auto flex max-w-5xl flex-col justify-between gap-6 px-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#c98fe6]">
                  <Sparkles className="h-3.5 w-3.5" />
                  FEELFORM MCP SERVER
                </div>
                <h3
                  className="mt-1.5 text-2xl font-normal text-white"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  Connect Claude, ChatGPT, or Cursor to Feelform
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-white/75">
                  Create forms, analyze responses, and automate workflows directly from your AI assistant.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 sm:min-w-[340px]">
                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/20 bg-white/[0.08] px-3 py-2">
                  <code className="truncate font-mono text-xs text-white">
                    https://api.feelform.app/mcp
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyMcp}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                      mcpCopied ? "bg-[#eccffa] text-[#2a222b]" : "bg-white text-[#191919]"
                    }`}
                  >
                    {mcpCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {mcpCopied ? "Copied!" : "Copy"}
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <Link
                    href="/mcp"
                    onClick={() => setMcpDrawerOpen(false)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#eccffa] hover:underline"
                  >
                    Open full Feelform MCP page
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setMcpDrawerOpen(false)}
                    className="text-xs text-white/60 hover:text-white"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-[#1B1821] px-4 py-4 lg:hidden">
          <div className="space-y-2 text-sm text-white">
            <Link
              href="/mcp"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between rounded-lg px-3 py-2 font-medium text-purple-200 hover:bg-white/10"
            >
              <span>Feelform MCP</span>
              <span className="rounded-full bg-purple-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                NEW
              </span>
            </Link>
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
            <Link
              href="/forms"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2 font-medium hover:bg-white/10"
            >
              Templates &amp; Forms
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
