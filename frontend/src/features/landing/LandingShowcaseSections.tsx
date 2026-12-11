"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Database,
  Mail,
  Mic,
  MousePointer2,
  PlaySquare,
  Sparkles,
  Star,
  TrendingUp,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";

function TiltCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [7, -7]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), {
    stiffness: 180,
    damping: 22,
  });

  return (
    <div style={{ perspective: 1200 }} className={className}>
      <motion.div
        ref={ref}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        onMouseMove={(e) => {
          const rect = ref.current?.getBoundingClientRect();
          if (!rect) return;
          x.set((e.clientX - rect.left) / rect.width - 0.5);
          y.set((e.clientY - rect.top) / rect.height - 0.5);
        }}
        onMouseLeave={() => {
          x.set(0);
          y.set(0);
        }}
        className="w-full h-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

function GlowIcon({ icon: Icon }: { icon: typeof TrendingUp }) {
  return (
    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-400/30 bg-[#251E2E] text-white shadow-[0_0_24px_rgba(168,85,247,0.45)]">
      <Icon className="h-4 w-4 text-purple-200" />
    </div>
  );
}

const TESTIMONIALS = [
  {
    brand: "Atelier Studio",
    quote: "Atelier doubled completion rates and drove 3.6x more qualified leads.",
    metric: "2.1x completion",
  },
  {
    brand: "Veloce Ops",
    quote: "We scaled customer onboarding and cut manual intake time by 75%.",
    metric: "75% faster",
  },
  {
    brand: "Northstar Labs",
    quote: "Turning static surveys into one-question flows lifted responses overnight.",
    metric: "4.9★ UX rating",
  },
  {
    brand: "Kinetix Fit",
    quote: "Class feedback went from a chore to a 20-second mobile habit for members.",
    metric: "89% mobile finish",
  },
];

const MARQUEE_ROW_1 = [
  "Calendly",
  "Intercom",
  "Slack",
  "Stripe",
  "Webflow",
  "Notion",
  "Zapier",
  "HubSpot",
];

const MARQUEE_ROW_2 = [
  "Zapier",
  "Webflow",
  "Stripe",
  "HubSpot",
  "Calendly",
  "Slack",
  "Notion",
  "Intercom",
];

export function LandingShowcaseSections() {
  const [demoStars, setDemoStars] = useState(4);
  const [storyIdx, setStoryIdx] = useState(0);

  return (
    <>
      {/* 1. LIGHT SECTION: INTELLIGENT FORMS */}
      <section id="features" className="bg-white py-24 text-[#191919]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-5"
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-purple-600">
                Intelligent Forms
              </span>
              <h2 className="mt-3 text-4xl font-semibold tracking-tight text-[#191919] sm:text-5xl">
                Build forms at the drop of a prompt
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#5C5C58]">
                Craft conversational experiences that adapt to every response. Brand easily,
                reorder with drag-and-drop, and collect higher-quality answers.
              </p>
              <div className="mt-7">
                <Link
                  href="/forms"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#231F28] px-5 py-3 text-sm font-semibold text-white transition-all hover:rounded-xl hover:bg-black"
                >
                  Explore forms
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>

            {/* Right 3D Interactive Stage */}
            <div className="lg:col-span-7">
              <TiltCard>
                <div className="relative overflow-hidden rounded-3xl border border-[#E5E4DF] bg-gradient-to-br from-[#F3F2F6] via-[#EAE8EE] to-[#DFDCE6] p-6 sm:p-10 shadow-inner">
                  {/* Floating AI Prompt Bubble */}
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                    className="relative z-20 ml-auto mb-3 max-w-[240px] rounded-xl border border-white/80 bg-white/75 px-3.5 py-2.5 text-xs font-medium text-[#191919] shadow-lg backdrop-blur-md"
                  >
                    Build a feedback form for my fitness studio
                  </motion.div>

                  {/* Center Tilted Form + Editorial Photo Card */}
                  <div className="relative mx-auto flex max-w-md items-center gap-3">
                    {/* Floating Brand + Typography Badges */}
                    <div className="hidden flex-col gap-2 sm:flex">
                      <div className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold italic tracking-tight shadow-md">
                        FitCo
                      </div>
                      <div className="rounded-xl bg-white px-4 py-2.5 text-center text-base font-serif font-semibold shadow-md">
                        Aa
                      </div>
                    </div>

                    {/* Main Split Card */}
                    <div className="relative flex flex-1 overflow-hidden rounded-2xl bg-[#6B5B2B] text-white shadow-2xl">
                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <p className="text-xs font-medium text-white/80">
                            Question 1
                          </p>
                          <h3 className="mt-1 text-base font-semibold leading-snug">
                            Rate your recent class
                          </h3>
                          <div className="mt-3 flex gap-1">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={() => setDemoStars(s)}
                                aria-label={`Rate ${s} stars`}
                                className="transition-transform hover:scale-110"
                              >
                                <Star
                                  className={`h-4 w-4 ${
                                    s <= demoStars
                                      ? "fill-[#D9E855] text-[#D9E855]"
                                      : "text-white/40"
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                        <span className="mt-4 inline-block w-fit rounded bg-[#D9E855] px-2.5 py-1 text-[10px] font-bold text-[#191919]">
                          OK ✓
                        </span>
                      </div>
                      <div className="relative w-36 shrink-0 sm:w-44">
                        <img
                          src="/images/fitness-form.jpg"
                          alt="Fitness studio member"
                          className="h-52 w-full object-cover"
                        />
                      </div>

                      {/* Animated Pointer */}
                      <motion.div
                        animate={{ x: [0, 8, 0], y: [0, -5, 0] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                        className="pointer-events-none absolute bottom-10 left-28 z-30 drop-shadow-md"
                      >
                        <MousePointer2 className="h-5 w-5 fill-white text-[#191919]" />
                      </motion.div>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>
          </div>

          {/* 3-Column Feature Strip */}
          <div className="mt-14 grid gap-8 border-t border-[#E5E4DF] pt-10 md:grid-cols-3">
            {[
              {
                icon: TrendingUp,
                title: "High Response Rate",
                desc: "Build forms people actually finish with focused one-question-at-a-time pacing.",
              },
              {
                icon: PlaySquare,
                title: "Deeper Insights",
                desc: "Capture structured choices, ratings, and rich open-ended feedback in one place.",
              },
              {
                icon: BarChart3,
                title: "Advanced Analytics",
                desc: "Inspect completion rates, option distributions, and AI-powered response summaries.",
              },
            ].map((item) => (
              <div key={item.title} className="flex gap-4">
                <GlowIcon icon={item.icon} />
                <div>
                  <h3 className="text-sm font-semibold text-[#191919]">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C5C58]">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2 & 3. DARK PLUM FLOW SECTIONS ("the flow begins...") */}
      <section className="relative overflow-hidden bg-[#221B24] py-24 text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-40 top-40 h-96 w-96 rounded-full bg-purple-600/20 blur-[120px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 bottom-40 h-96 w-96 rounded-full bg-purple-500/15 blur-[120px]"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <h2
            className="text-center text-4xl font-normal tracking-tight text-white/95 sm:text-5xl"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            the flow begins...
          </h2>

          {/* Growth Flow Row (Visual Left, Copy Right) */}
          <div className="mt-16 grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <TiltCard>
                <div className="relative mx-auto max-w-md py-6">
                  {/* Top Floating Glass Chip */}
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="relative z-20 ml-auto mb-[-18px] mr-2 w-52 rounded-xl border border-white/20 bg-[#2C2233]/90 p-3 text-xs shadow-xl backdrop-blur-xl"
                  >
                    <div className="font-semibold text-white">Sign up for more classes!</div>
                    <div className="mt-2 rounded bg-[#D9E855] py-1 text-center text-[10px] font-bold text-[#191919]">
                      Get membership
                    </div>
                  </motion.div>

                  {/* Main Growth Card */}
                  <div className="relative flex overflow-hidden rounded-2xl border border-white/15 bg-[#63562B] shadow-[0_25px_70px_rgba(168,85,247,0.22)]">
                    <div className="flex flex-1 flex-col justify-center p-5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
                        FitCo
                      </span>
                      <p className="mt-2 text-sm font-medium leading-snug text-white">
                        Share your email for a free virtual class
                      </p>
                      <Link
                        href="/forms"
                        className="mt-4 inline-block w-fit rounded-md bg-[#D9E855] px-4 py-1.5 text-xs font-bold text-[#191919] transition-transform hover:scale-105"
                      >
                        Submit
                      </Link>
                    </div>
                    <div className="w-40 shrink-0 sm:w-44">
                      <img
                        src="/images/founder-growth.jpg"
                        alt="Studio coach"
                        className="h-56 w-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Bottom Floating Glass Chip */}
                  <motion.div
                    animate={{ y: [0, 5, 0] }}
                    transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
                    className="relative z-20 -mt-6 ml-2 flex w-56 items-center gap-2.5 rounded-xl border border-white/20 bg-[#2C2233]/90 p-3 text-xs shadow-xl backdrop-blur-xl"
                  >
                    <UserPlus className="h-4 w-4 text-purple-300" />
                    <div>
                      <div className="font-medium text-white">Contact added to</div>
                      <span className="mt-0.5 inline-block rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold">
                        PROSPECT LIST
                      </span>
                    </div>
                  </motion.div>
                </div>
              </TiltCard>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
                  Growth Flow
                </span>
                <span className="rounded-full bg-purple-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  New
                </span>
              </div>
              <h3 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Be proactive with customer data
              </h3>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#B5B0BE]">
                Capture leads, enrich submissions with structured validation, and turn
                every completed form into actionable customer momentum.
              </p>
              <div className="mt-6">
                <Link
                  href="/forms"
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#191919] transition-all hover:rounded-xl"
                >
                  Explore Growth Flow
                </Link>
              </div>
            </motion.div>
          </div>

          <div className="mt-12 grid gap-8 border-t border-white/10 pt-10 md:grid-cols-3">
            {[
              {
                icon: UserPlus,
                title: "Instant Lead Capture",
                desc: "Collect emails, ratings, and preferences cleanly without login friction.",
              },
              {
                icon: Database,
                title: "Structured Persistence",
                desc: "Every submission is validated server-side and stored in SQLite or Supabase Postgres.",
              },
              {
                icon: Mail,
                title: "Customer Engagement",
                desc: "Export clean CSVs or generate instant Groq AI insights from your responses.",
              },
            ].map((item) => (
              <div key={item.title} className="flex gap-4">
                <GlowIcon icon={item.icon} />
                <div>
                  <h4 className="text-sm font-semibold text-white">{item.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#B5B0BE]">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Research Flow Row (Copy Left, Visual Right) */}
          <div className="mt-24 grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-5"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
                  Research Flow
                </span>
                <span className="rounded-full bg-purple-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  New
                </span>
              </div>
              <h3 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Run fast research, moderated by AI
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#B5B0BE]">
                Make data-backed product decisions in minutes. Collect structured responses
                and let Groq AI distill themes and recommended actions.
              </p>
              <div className="mt-6">
                <Link
                  href="/forms"
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#191919] transition-all hover:rounded-xl"
                >
                  Explore Research Flow
                </Link>
              </div>
            </motion.div>

            <div className="lg:col-span-7">
              <TiltCard>
                <div className="relative mx-auto max-w-md py-6">
                  {/* Top Floating Glass Chip */}
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                    className="relative z-20 ml-auto mb-[-18px] mr-2 w-52 rounded-xl border border-white/20 bg-[#2C2233]/90 p-3 text-xs shadow-xl backdrop-blur-xl"
                  >
                    <div className="flex items-center gap-2 font-semibold text-white">
                      <Users className="h-3.5 w-3.5 text-purple-300" />
                      Recruit participants
                    </div>
                    <div className="mt-2 rounded bg-[#D9E855]/90 px-2 py-1 text-[10px] font-bold text-[#191919]">
                      2,000 VERIFIED
                    </div>
                  </motion.div>

                  {/* Main Research Video Card */}
                  <div className="relative flex overflow-hidden rounded-2xl border border-white/15 bg-[#EEF2FF] text-[#191919] shadow-[0_25px_70px_rgba(168,85,247,0.22)]">
                    <div className="flex flex-1 flex-col justify-center p-5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
                        Feelform AI
                      </span>
                      <p className="mt-2 text-base font-medium leading-snug">
                        How familiar are you with e-bikes?
                      </p>
                      <div className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-purple-600/15 px-3 py-1 text-xs font-medium text-purple-800">
                        <Mic className="h-3 w-3" />
                        <span>Listening</span>
                        <span className="flex items-end gap-0.5">
                          {[8, 14, 10].map((h, i) => (
                            <motion.span
                              key={i}
                              animate={{ height: [4, h, 4] }}
                              transition={{
                                duration: 0.9,
                                repeat: Infinity,
                                delay: i * 0.15,
                              }}
                              className="w-0.5 rounded-full bg-purple-700"
                            />
                          ))}
                        </span>
                      </div>
                    </div>
                    <div className="w-40 shrink-0 sm:w-44">
                      <img
                        src="/images/research-video.jpg"
                        alt="Research participant on video interview"
                        className="h-56 w-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Bottom Floating Glass Chip */}
                  <motion.div
                    animate={{ y: [0, 5, 0] }}
                    transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
                    className="relative z-20 -mt-5 ml-2 flex w-48 items-center gap-2 rounded-xl border border-white/20 bg-[#2C2233]/90 px-3 py-2.5 text-xs font-medium text-white shadow-xl backdrop-blur-xl"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-purple-300" />
                    Finalize study design
                  </motion.div>
                </div>
              </TiltCard>
            </div>
          </div>

          <div className="mt-12 grid gap-8 border-t border-white/10 pt-10 md:grid-cols-3">
            {[
              {
                icon: Zap,
                title: "Fast Insights",
                desc: "Go from raw submissions to executive takeaways in seconds with Groq AI.",
              },
              {
                icon: PlaySquare,
                title: "Qualitative & Quantitative",
                desc: "Combine rating scales and choice breakdowns with rich open-text answers.",
              },
              {
                icon: Users,
                title: "Frictionless Sharing",
                desc: "Share public /f/[slug] links anywhere—desktop, tablet, or mobile.",
              },
            ].map((item) => (
              <div key={item.title} className="flex gap-4">
                <GlowIcon icon={item.icon} />
                <div>
                  <h4 className="text-sm font-semibold text-white">{item.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#B5B0BE]">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. LIGHT TESTIMONIAL CAROUSEL + INFINITE INTEGRATION MARQUEE */}
      <section className="bg-[#F7F7F5] py-24 text-[#191919]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Built for teams driving higher response rates
            </h2>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {["Calendly", "Slack", "Notion", "Stripe", "Webflow"].map((brand) => (
                <span
                  key={brand}
                  className="rounded-xl border border-[#E5E4DF] bg-white px-5 py-2.5 text-sm font-semibold text-[#191919] shadow-xs"
                >
                  {brand}
                </span>
              ))}
            </div>
          </div>

          {/* Lavender-Glow Testimonial Cards */}
          <div className="mt-14">
            <div className="grid gap-5 md:grid-cols-3">
              {[0, 1, 2].map((offset) => {
                const item = TESTIMONIALS[(storyIdx + offset) % TESTIMONIALS.length];
                return (
                  <motion.div
                    key={`${item.brand}-${storyIdx}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: offset * 0.06 }}
                    className="relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E4DF] bg-gradient-to-tr from-[#F4F3F6] via-white to-purple-200/60 p-7 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#191919]">
                        {item.brand}
                      </span>
                      <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-purple-800">
                        {item.metric}
                      </span>
                    </div>
                    <p
                      className="mt-6 text-2xl font-normal leading-snug text-[#191919]"
                      style={{ fontFamily: "var(--font-serif)" }}
                    >
                      {item.quote}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                aria-label="Previous story"
                onClick={() =>
                  setStoryIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
                }
                className="rounded-full border border-[#E5E4DF] bg-white p-2 text-[#191919] hover:bg-[#F0EFEA]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex gap-1.5">
                {TESTIMONIALS.map((t, i) => (
                  <button
                    key={t.brand}
                    type="button"
                    aria-label={`Story ${i + 1}`}
                    onClick={() => setStoryIdx(i)}
                    className={`h-2 rounded-full transition-all ${
                      i === storyIdx ? "w-5 bg-[#191919]" : "w-2 bg-[#D0CFC9]"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label="Next story"
                onClick={() => setStoryIdx((i) => (i + 1) % TESTIMONIALS.length)}
                className="rounded-full border border-[#E5E4DF] bg-white p-2 text-[#191919] hover:bg-[#F0EFEA]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Infinite Tech Stack Marquee */}
          <div className="mt-20 overflow-hidden rounded-3xl border border-[#E5E4DF] bg-white py-14 shadow-xs">
            <h3 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">
              Integrate with your tech stack
            </h3>

            <div className="mt-8 space-y-3 overflow-hidden">
              <motion.div
                animate={{ x: ["0%", "-50%"] }}
                transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
                className="flex w-max gap-3"
              >
                {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((tool, i) => (
                  <span
                    key={`${tool}-${i}`}
                    className="rounded-xl border border-[#E5E4DF] bg-[#F7F7F5] px-7 py-3.5 text-sm font-semibold text-[#191919]"
                  >
                    {tool}
                  </span>
                ))}
              </motion.div>

              <motion.div
                animate={{ x: ["-50%", "0%"] }}
                transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
                className="flex w-max gap-3"
              >
                {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((tool, i) => (
                  <span
                    key={`${tool}-r2-${i}`}
                    className="rounded-xl border border-[#E5E4DF] bg-[#F7F7F5] px-7 py-3.5 text-sm font-semibold text-[#191919]"
                  >
                    {tool}
                  </span>
                ))}
              </motion.div>
            </div>

            <div className="mt-8 text-center">
              <Link
                href="/forms"
                className="inline-flex items-center gap-2 rounded-lg border border-[#191919]/25 px-5 py-2.5 text-xs font-semibold text-[#191919] transition-colors hover:bg-[#F7F7F5]"
              >
                Open Creator Workspace
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FINAL DARK SERIF CTA */}
      <section className="relative overflow-hidden bg-[#221B24] py-24 text-center text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/20 blur-[120px]"
        />
        <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6">
          <h2
            className="text-4xl font-normal leading-tight tracking-tight sm:text-6xl"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            AI forms and automation.
            <br />
            All in Feelform.
          </h2>
          <div className="mt-8">
            <Link
              href="/forms"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-sm font-semibold text-[#191919] transition-all duration-200 hover:rounded-xl hover:bg-white/95"
            >
              Get started—it&apos;s free
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
