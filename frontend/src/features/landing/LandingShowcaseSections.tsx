"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  Mail,
  PlaySquare,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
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
  const px = useMotionValue(50);
  const py = useMotionValue(50);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [5, -5]), {
    stiffness: 160,
    damping: 24,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-6, 6]), {
    stiffness: 160,
    damping: 24,
  });

  const sheen = useMotionTemplate`radial-gradient(460px circle at ${px}% ${py}%, rgba(255, 255, 255, 0.14), transparent 65%)`;

  return (
    <div style={{ perspective: 1400 }} className={className}>
      <motion.div
        ref={ref}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        onMouseMove={(e) => {
          const rect = ref.current?.getBoundingClientRect();
          if (!rect) return;
          const nx = (e.clientX - rect.left) / rect.width;
          const ny = (e.clientY - rect.top) / rect.height;
          x.set(nx - 0.5);
          y.set(ny - 0.5);
          px.set(nx * 100);
          py.set(ny * 100);
        }}
        onMouseLeave={() => {
          x.set(0);
          y.set(0);
          px.set(50);
          py.set(50);
        }}
        className="relative h-full w-full"
      >
        {children}
        <motion.div
          aria-hidden
          style={{ background: sheen }}
          className="pointer-events-none absolute inset-0 z-30 rounded-2xl"
        />
      </motion.div>
    </div>
  );
}

function GlowIcon({ icon: Icon }: { icon: typeof TrendingUp }) {
  return (
    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_8px_24px_rgba(0,0,0,0.35)]">
      <Icon className="h-4 w-4 text-purple-200" />
    </div>
  );
}

function ViewportAudioVideo({
  src,
  poster,
}: {
  src: string;
  poster?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [userMuted, setUserMuted] = useState(false);
  const [needsInteraction, setNeedsInteraction] = useState(false);
  const [inFullView, setInFullView] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const fullyVisible = entry.isIntersecting && entry.intersectionRatio >= 0.9;
        setInFullView(fullyVisible);
        if (fullyVisible) {
          el.muted = userMuted;
          el.play().catch(() => {
            // Browser blocked unmuted autoplay before gesture; play muted and prompt tap
            el.muted = true;
            setNeedsInteraction(true);
            el.play().catch(() => {});
          });
        } else {
          el.pause();
          el.muted = true;
        }
      },
      { threshold: [0, 0.5, 0.9, 1.0] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [userMuted]);

  const toggleSound = () => {
    const el = videoRef.current;
    if (!el) return;
    if (needsInteraction || userMuted) {
      setUserMuted(false);
      setNeedsInteraction(false);
      el.muted = false;
      el.play().catch(() => {});
    } else {
      setUserMuted(true);
      el.muted = true;
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        loop
        playsInline
        preload="metadata"
        onClick={toggleSound}
        className="aspect-[16/10] w-full cursor-pointer object-cover"
      />
      <button
        type="button"
        onClick={toggleSound}
        aria-label={userMuted || needsInteraction ? "Enable sound" : "Mute sound"}
        className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/65 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md transition-colors hover:bg-black/85"
      >
        {userMuted || needsInteraction ? (
          <>
            <VolumeX className="h-3.5 w-3.5 text-white/80" />
            <span>{needsInteraction ? "Tap for sound" : "Muted"}</span>
          </>
        ) : (
          <>
            <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>{inFullView ? "Sound on" : "Paused"}</span>
          </>
        )}
      </button>
    </div>
  );
}

const FLOW_STEPS = [
  {
    id: "capture",
    num: "01",
    label: "Conversational Capture",
    title: "One question at a time, zero cognitive load",
    desc: "Respondents focus on a single prompt with keyboard navigation, auto-advance on choices, and smooth vertical motion.",
    preview: [
      { k: "Question 1", v: "What's your work email?", ok: true },
      { k: "Input", v: "alex@company.com", ok: true },
      { k: "Progress", v: "1 / 4 · 25% complete", ok: true },
    ],
  },
  {
    id: "validate",
    num: "02",
    label: "Validate & Persist",
    title: "Dual-layer validation into SQLite or Supabase",
    desc: "Client-side Zod checks give instant feedback while FastAPI & Pydantic re-validate every answer before committing.",
    preview: [
      { k: "Email check", v: "RFC 5322 valid", ok: true },
      { k: "Rating range", v: "5 ∈ [1..5] verified", ok: true },
      { k: "Transaction", v: "Committed to DB (12ms)", ok: true },
    ],
  },
  {
    id: "analyze",
    num: "03",
    label: "Analyze with Groq",
    title: "Instant distributions, CSVs & AI takeaways",
    desc: "View completion rates, choice percentages, and one-click Groq AI summaries grounded directly in your responses.",
    preview: [
      { k: "Completion", v: "94.2% across 128 runs", ok: true },
      { k: "Avg Rating", v: "4.8 / 5.0 stars", ok: true },
      { k: "Groq Insight", v: "\"Keyboard UX praised by 78%\"", ok: true },
    ],
  },
] as const;

const TESTIMONIALS = [
  {
    brand: "Atelier Studio",
    quote: "Atelier doubled completion rates and drove 3.6x more qualified leads.",
    metric: "2.1x completion",
    gradient:
      "radial-gradient(circle at 30% 0, #c0e4de 10%, #f7edfc 80%)",
    dark: false,
  },
  {
    brand: "Veloce Ops",
    quote: "We scaled customer onboarding and cut manual intake time by 75%.",
    metric: "75% faster",
    gradient:
      "radial-gradient(circle farthest-corner at 26% 0%, #eeecee33 10%, #fcf0ca 84%), radial-gradient(circle farthest-corner at 100% 0%, #eeecee33 10%, #c6b8fe 87%), linear-gradient(to bottom, #eccffa, #eccffa)",
    dark: false,
  },
  {
    brand: "Northstar Labs",
    quote: "Turning static surveys into one-question flows lifted responses overnight.",
    metric: "4.9★ UX rating",
    gradient:
      "radial-gradient(circle at 75% 0%, #eccffa 12%, #f7edfc 85%)",
    dark: false,
  },
  {
    brand: "Kinetix Fit",
    quote: "Class feedback went from a chore to a 20-second mobile habit for members.",
    metric: "89% mobile finish",
    gradient:
      "linear-gradient(135deg, #2a222b 0%, #432352 55%, #22162b 100%)",
    dark: true,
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
  const [storyIdx, setStoryIdx] = useState(0);
  const [storyPaused, setStoryPaused] = useState(false);
  const [activeFlowStep, setActiveFlowStep] = useState(0);

  // Pro mouse-tracking specular reflection across the dark Apple-grade Flow section
  const sectionRef = useRef<HTMLElement>(null);
  const mouseX = useMotionValue(700);
  const mouseY = useMotionValue(300);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });
  const arcOffsetX = useTransform(smoothX, [0, 1400], [-90, 90]);
  const arcOffsetY = useTransform(smoothY, [0, 1200], [-14, 14]);
  const sectionSpotlight = useMotionTemplate`radial-gradient(720px circle at ${smoothX}px ${smoothY}px, rgba(168, 85, 247, 0.14), rgba(255, 255, 255, 0.04) 35%, transparent 70%)`;

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveFlowStep((prev) => (prev + 1) % FLOW_STEPS.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (storyPaused) return;
    const timer = setInterval(() => {
      setStoryIdx((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [storyPaused]);

  const currentFlow = FLOW_STEPS[activeFlowStep];

  return (
    <>
      {/* 1. LIGHT SECTION: INTELLIGENT FORMS */}
      <section id="features" className="bg-white py-24 text-[#191919]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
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
                <div className="relative overflow-hidden rounded-3xl border border-[#E5E4DF] bg-[#F3F2F6] shadow-2xl">
                  <video
                    src="/videos/intelligent-forms.mp4"
                    poster="/images/fitness-form.jpg"
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="aspect-[16/10] w-full object-cover"
                  />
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
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5E4DF] bg-[#F7F7F5] text-[#191919]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#191919]">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#5C5C58]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2 & 3. DARK APPLE-GRADE FLOW SECTION WITH MOUSE SPECULAR LIGHT REFLECTION */}
      <section
        ref={sectionRef}
        onMouseMove={(e) => {
          const rect = sectionRef.current?.getBoundingClientRect();
          if (!rect) return;
          mouseX.set(e.clientX - rect.left);
          mouseY.set(e.clientY - rect.top);
        }}
        className="relative overflow-hidden bg-[#110F14] pb-44 pt-28 text-white"
      >
        {/* Dynamic Mouse-Following Light Reflection */}
        <motion.div
          aria-hidden
          style={{ background: sectionSpotlight }}
          className="pointer-events-none absolute inset-0 z-0"
        />

        {/* Subtle Hairline Top Specular Edge */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-[11px] font-medium tracking-wide text-white/80">
              <ShieldCheck className="h-3.5 w-3.5 text-purple-300" />
              Precision Architecture
            </span>
            <h2
              className="mt-4 text-4xl font-normal tracking-tight text-white sm:text-6xl"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              When the form ends, the flow begins
            </h2>
          </div>

          {/* Interactive "How It Works" Apple-Style Segmented Pipeline */}
          <div className="mt-12 rounded-3xl border border-white/12 bg-white/[0.03] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-8">
            <div className="grid gap-3 md:grid-cols-3">
              {FLOW_STEPS.map((step, idx) => {
                const active = activeFlowStep === idx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveFlowStep(idx)}
                    className={`relative rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? "border-white/25 bg-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                        : "border-white/5 bg-transparent hover:border-white/15 hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="font-mono text-purple-300">{step.num}</span>
                      <span className="text-white/50">{step.label}</span>
                    </div>
                    <div className="mt-2 text-sm font-semibold text-white">
                      {step.title}
                    </div>
                    {active && (
                      <motion.div
                        layoutId="flow-step-underline"
                        className="mt-3 h-0.5 w-full rounded-full bg-gradient-to-r from-purple-400 to-white"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentFlow.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="mt-6 grid items-center gap-6 rounded-2xl border border-white/10 bg-[#0A090C]/90 p-5 sm:grid-cols-12 sm:p-6"
              >
                <div className="sm:col-span-6">
                  <p className="text-sm leading-relaxed text-white/75">
                    {currentFlow.desc}
                  </p>
                </div>
                <div className="space-y-2 sm:col-span-6">
                  {currentFlow.preview.map((row) => (
                    <div
                      key={row.k}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs"
                    >
                      <span className="text-white/55">{row.k}</span>
                      <span className="flex items-center gap-1.5 font-medium text-white">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        {row.v}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Growth Flow Row (Visual Left, Copy Right) */}
          <div className="mt-20 grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <TiltCard>
                <div className="relative mx-auto max-w-lg rounded-3xl border border-white/15 bg-white/[0.04] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_30px_80px_rgba(0,0,0,0.5)] backdrop-blur-xl">
                  <ViewportAudioVideo
                    src="/videos/growth-flow.mp4"
                    poster="/images/founder-growth.jpg"
                  />
                </div>
              </TiltCard>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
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
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/70">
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
                  <p className="mt-1 text-xs leading-relaxed text-white/65">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Research Flow Row (Copy Left, Visual Right) */}
          <div className="mt-24 grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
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
              <p className="mt-4 text-sm leading-relaxed text-white/70">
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
                <div className="relative mx-auto max-w-lg rounded-3xl border border-white/15 bg-white/[0.04] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_30px_80px_rgba(0,0,0,0.5)] backdrop-blur-xl">
                  <video
                    src="/videos/research-flow.mp4"
                    poster="/images/research-flow.jpg"
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="aspect-[16/10] w-full rounded-2xl border border-white/15 object-cover"
                  />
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
                  <p className="mt-1 text-xs leading-relaxed text-white/65">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cursor-Reactive Curved Purple Horizon Transition into #F7F7F5 */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-40 overflow-hidden"
        >
          <motion.div
            style={{ x: arcOffsetX, y: arcOffsetY }}
            className="absolute -bottom-24 left-[-15%] right-[-15%] h-48 rounded-[100%] bg-[#F7F7F5] shadow-[0_-24px_64px_22px_rgba(147,51,234,0.62),0_-6px_28px_8px_rgba(168,85,247,0.45)] blur-[10px]"
          />
          <motion.div
            style={{ x: arcOffsetX }}
            className="absolute -bottom-28 left-[-15%] right-[-15%] h-44 rounded-[100%] bg-[#F7F7F5]"
          />
        </div>
      </section>

      {/* 4. TYPEFORM-EXACT EXPANDING GRADIENT CARDS + 2-ROW MARQUEE */}
      <section className="bg-[#faf9fb] py-24 text-[#2a222b]">
        <div className="mx-auto max-w-[1328px] px-4 sm:px-10">
          <div className="text-center">
            <h2
              className="text-3xl font-normal tracking-tight text-[#2a222b] sm:text-5xl"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Join 150,000+ businesses driving revenue with Feelform
            </h2>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {["Calendly", "Slack", "Notion", "Stripe", "Webflow"].map((brand) => (
                <span
                  key={brand}
                  className="rounded-2xl bg-[#eeecee] px-5 py-2.5 text-sm font-semibold text-[#2a222b] transition-colors hover:bg-[#e5e1e5]"
                >
                  {brand}
                </span>
              ))}
            </div>
          </div>

          {/* Asymmetrical Expanding Gradient Cards (Typeform .s_bs-socialproof) */}
          <div
            className="mt-14"
            onMouseEnter={() => setStoryPaused(true)}
            onMouseLeave={() => setStoryPaused(false)}
          >
            <div className="flex flex-col gap-5 md:flex-row">
              {TESTIMONIALS.map((item, idx) => {
                const isActive = idx === storyIdx;
                return (
                  <button
                    key={item.brand}
                    type="button"
                    onClick={() => setStoryIdx(idx)}
                    style={{
                      background: isActive ? item.gradient : "#eeecee",
                    }}
                    className={`group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-[24px] p-7 text-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? "md:flex-[2.15] shadow-[0_20px_50px_rgba(42,34,43,0.1)]"
                        : "md:flex-1 hover:bg-[#eccffa]/55"
                    } ${isActive && item.dark ? "text-white" : "text-[#2a222b]"}`}
                  >
                    {/* Subtle Typeform shine overlay */}
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      style={{
                        background:
                          "radial-gradient(circle at 80% 20%, rgba(255,255,255,0.45), transparent 60%)",
                      }}
                    />
                    <div className="relative z-10 flex w-full items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold uppercase tracking-wider ${
                          isActive && item.dark ? "text-purple-200" : "text-[#2a222b]"
                        }`}
                      >
                        {item.brand}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isActive && item.dark
                            ? "bg-white/15 text-purple-100"
                            : "bg-white/80 text-[#2a222b]"
                        }`}
                      >
                        {item.metric}
                      </span>
                    </div>
                    <p
                      className={`relative z-10 mt-6 font-normal leading-snug transition-all duration-300 ${
                        isActive ? "text-xl sm:text-2xl" : "text-sm sm:text-base"
                      }`}
                    >
                      {item.quote}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Pagination Dots */}
            <div className="mt-6 flex items-center justify-center gap-2">
              {TESTIMONIALS.map((t, i) => (
                <button
                  key={t.brand}
                  type="button"
                  aria-label={`Story ${i + 1}`}
                  onClick={() => setStoryIdx(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === storyIdx ? "w-6 bg-[#191818]" : "w-2 bg-[#191818]/20 hover:bg-[#191818]/40"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Typeform-Exact 2-Row Opposite-Direction Integration Marquee */}
          <div className="mt-20 overflow-hidden rounded-[40px] border border-[#e5e1e5] bg-white py-16 sm:rounded-[80px]">
            <h3
              className="px-4 text-center text-3xl font-normal tracking-tight text-[#2a222b] sm:text-4xl"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Sync data directly into your tech stack
            </h3>

            <div className="mt-10 space-y-4 overflow-hidden">
              <motion.div
                animate={{ x: ["0%", "-50%"] }}
                transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
                className="flex w-max gap-4 hover:[animation-play-state:paused]"
              >
                {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((tool, i) => (
                  <span
                    key={`${tool}-${i}`}
                    className="flex h-[80px] w-[200px] shrink-0 items-center justify-center rounded-[24px] bg-[#faf9fb] px-8 py-4 text-sm font-semibold text-[#2a222b] transition-all duration-300 hover:rounded-[32px] hover:bg-[#e5e1e5]"
                  >
                    {tool}
                  </span>
                ))}
              </motion.div>

              <motion.div
                animate={{ x: ["-50%", "0%"] }}
                transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                className="flex w-max gap-4"
              >
                {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((tool, i) => (
                  <span
                    key={`${tool}-r2-${i}`}
                    className="flex h-[80px] w-[200px] shrink-0 items-center justify-center rounded-[24px] bg-[#faf9fb] px-8 py-4 text-sm font-semibold text-[#2a222b] transition-all duration-300 hover:rounded-[32px] hover:bg-[#e5e1e5]"
                  >
                    {tool}
                  </span>
                ))}
              </motion.div>
            </div>

            <div className="mt-10 text-center">
              <Link
                href="/forms"
                className="inline-flex items-center gap-2 rounded-lg border border-[#2a222b]/25 px-5 py-2.5 text-xs font-semibold text-[#2a222b] transition-all duration-200 hover:rounded-2xl hover:bg-[#faf9fb]"
              >
                Open Creator Workspace
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FINAL DARK SERIF CTA */}
      <section className="relative overflow-hidden bg-[#110F14] py-24 text-center text-white">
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
