"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Eye, EyeOff, KeyRound, LoaderCircle, Mail, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Avatar, CompanyMark } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { HarborLogo } from "@/components/ui/harbor-logo";
import { ScoreRing } from "@/components/ui/score-ring";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

export function LoginView() {
  return (
    <div className="grid min-h-dvh bg-surface lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
      <div className="flex flex-col px-6 py-6 sm:px-10 lg:px-14">
        <Link href="/" className="self-start" aria-label="Harbor home">
          <HarborLogo />
        </Link>
        <div className="flex flex-1 items-center justify-center py-10">
          <SignInForm />
        </div>
        <p className="text-[12px] text-ink-subtle">This demo signs in locally. No credentials leave your browser.</p>
      </div>
      <PreviewPanel />
    </div>
  );
}

function SignInForm() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [email, setEmail] = useState("maya@harbor.app");
  const [password, setPassword] = useState("");
  const [reveal, setReveal] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [status, setStatus] = useState<"idle" | "loading">("idle");

  const errors = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? "" : "Enter a valid work email.",
    password: password.length >= 6 ? "" : "Password must be at least 6 characters.",
  };

  const enter = () => {
    setStatus("loading");
    window.setTimeout(() => router.push("/"), 650);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTouched({ email: true, password: true });
    if (errors.email || errors.password) return;
    enter();
  };

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_OUT }}
      className="w-full max-w-[380px]"
    >
      <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.035em] text-ink">Welcome back</h1>
      <p className="mt-1.5 text-[14.5px] text-ink-muted">Sign in to pick up where Harbor left off.</p>

      <div className="mt-8 grid gap-2.5">
        <Button size="lg" onClick={enter} disabled={status === "loading"} className="w-full">
          <GoogleMark />
          Continue with Google
        </Button>
        <Button size="lg" onClick={enter} disabled={status === "loading"} className="w-full">
          <KeyRound className="size-4" />
          Continue with SSO
        </Button>
      </div>

      <div className="my-6 flex items-center gap-3 text-[12px] text-ink-subtle">
        <span className="h-px flex-1 bg-line" />
        or with email
        <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Work email" htmlFor="email" error={touched.email ? errors.email : ""}>
          <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, email: true }))}
            aria-invalid={Boolean(touched.email && errors.email)}
            aria-describedby={touched.email && errors.email ? "email-error" : undefined}
            className={inputClass(Boolean(touched.email && errors.email))}
          />
        </Field>
        <Field
          label="Password"
          htmlFor="password"
          error={touched.password ? errors.password : ""}
          aside={
            <button type="button" className="text-[12.5px] font-medium text-accent hover:text-accent-hover">
              Forgot password?
            </button>
          }
        >
          <KeyRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
          <input
            id="password"
            type={reveal ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, password: true }))}
            placeholder="At least 6 characters"
            aria-invalid={Boolean(touched.password && errors.password)}
            aria-describedby={touched.password && errors.password ? "password-error" : undefined}
            className={cn(inputClass(Boolean(touched.password && errors.password)), "pr-10")}
          />
          <button
            type="button"
            onClick={() => setReveal((value) => !value)}
            className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-ink-subtle hover:bg-ink/5 hover:text-ink"
            aria-label={reveal ? "Hide password" : "Show password"}
            aria-pressed={reveal}
          >
            {reveal ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </Field>

        <label className="flex items-center gap-2 text-[13px] text-ink-muted">
          <input type="checkbox" defaultChecked className="size-4 rounded accent-accent" />
          Keep me signed in on this device
        </label>

        <Button type="submit" variant="primary" size="lg" disabled={status === "loading"} className="mt-1 w-full">
          <AnimatePresence mode="wait" initial={false}>
            {status === "loading" ? (
              <motion.span key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                <LoaderCircle className="size-4 animate-spin" />
                Opening your workspace…
              </motion.span>
            ) : (
              <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                Sign in
                <ArrowRight className="size-4" />
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-ink-muted">
        New to Harbor?{" "}
        <button type="button" onClick={enter} className="font-medium text-accent hover:text-accent-hover">
          Explore the demo workspace
        </button>
      </p>
    </motion.div>
  );
}

function inputClass(invalid: boolean) {
  return cn(
    "h-11 w-full rounded-xl border bg-surface pl-10 pr-3 text-[14.5px] text-ink shadow-card outline-none transition-[border-color,box-shadow] placeholder:text-ink-subtle focus:ring-4",
    invalid ? "border-risk/60 focus:border-risk focus:ring-risk/10" : "border-line focus:border-accent/60 focus:ring-accent/10",
  );
}

function Field({ label, htmlFor, error, aside, children }: { label: string; htmlFor: string; error: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={htmlFor} className="text-[13px] font-medium text-ink">
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">{children}</div>
      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            id={`${htmlFor}-error`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className="overflow-hidden pt-1.5 text-[12.5px] text-risk"
          >
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path fill="#4285F4" d="M22.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h5.9a5.05 5.05 0 0 1-2.19 3.31v2.75h3.54c2.07-1.9 3.25-4.71 3.25-8.09Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.54-2.75c-.98.66-2.24 1.05-3.74 1.05-2.87 0-5.3-1.94-6.17-4.55H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.83 14.09A6.6 6.6 0 0 1 5.48 12c0-.73.13-1.43.35-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l3.65-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.96 10.96 0 0 0 12 1 11 11 0 0 0 2.18 7.07l3.65 2.84C6.7 7.31 9.13 5.38 12 5.38Z" />
    </svg>
  );
}

// ── Preview ─────────────────────────────────────────────────────────────────

type PreviewTab = "briefing" | "health" | "replies";
const TABS: { id: PreviewTab; label: string }[] = [
  { id: "briefing", label: "Briefing" },
  { id: "health", label: "Deal health" },
  { id: "replies", label: "Replies" },
];
const ROTATE_MS = 5200;

function PreviewPanel() {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<PreviewTab>("briefing");
  const [paused, setPaused] = useState(false);
  const autoplay = !reduce && !paused;

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-arm timer on tab change
  useEffect(() => {
    if (!autoplay) return;
    const timer = window.setTimeout(() => {
      setTab((current) => TABS[(TABS.findIndex((entry) => entry.id === current) + 1) % TABS.length]?.id ?? "briefing");
    }, ROTATE_MS);
    return () => window.clearTimeout(timer);
  }, [autoplay, tab]);

  return (
    <aside className="relative hidden overflow-hidden bg-canvas lg:flex lg:flex-col lg:justify-center lg:px-12 xl:px-20" aria-label="Product preview">
      <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <pattern id="login-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="var(--color-line-strong)" />
          </pattern>
          <radialGradient id="login-fade" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="login-mask">
            <rect width="100%" height="100%" fill="url(#login-fade)" />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#login-grid)" mask="url(#login-mask)" />
      </svg>
      <svg className="pointer-events-none absolute -bottom-6 left-0 h-40 w-full" viewBox="0 0 800 160" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 90 C 140 50, 260 130, 400 90 S 660 50, 800 90 L800 160 L0 160 Z" fill="rgb(0 112 243 / 0.05)" />
        <path d="M0 120 C 160 90, 280 150, 420 118 S 680 92, 800 120 L800 160 L0 160 Z" fill="rgb(0 112 243 / 0.06)" />
      </svg>

      <div className="relative mx-auto w-full max-w-[540px]">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-surface px-2.5 py-1 text-[12px] font-medium text-accent-ink shadow-card">
          <Sparkles className="size-3.5" />
          Harbor AI
        </p>
        <h2 className="mt-4 text-[34px] font-semibold leading-[1.1] tracking-[-0.04em] text-ink">Your CRM, already on it.</h2>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-muted">
          Harbor plans your day, scores every deal and drafts the replies — so you walk into the morning knowing exactly where to start.
        </p>

        <section
          aria-label="Workspace preview"
          className="mt-8 overflow-hidden rounded-2xl border border-line bg-surface shadow-raised"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <div className="flex items-center gap-1 border-b border-line px-2 py-2" role="tablist" aria-label="Preview">
            {TABS.map((entry) => {
              const active = entry.id === tab;
              return (
                <button
                  key={entry.id}
                  type="button"
                  role="tab"
                  id={`preview-tab-${entry.id}`}
                  aria-selected={active}
                  aria-controls="preview-panel"
                  onClick={() => setTab(entry.id)}
                  className={cn("relative h-8 overflow-hidden rounded-lg px-3 text-[13px] font-medium transition-colors", active ? "text-ink" : "text-ink-subtle hover:text-ink")}
                >
                  {active ? (
                    <motion.span layoutId="preview-tab" className="absolute inset-0 rounded-lg bg-ink/[0.05]" transition={SPRING_LAYOUT}>
                      {autoplay ? (
                        <motion.span
                          key={tab}
                          className="absolute inset-x-2 bottom-0.5 h-0.5 origin-left rounded-full bg-accent/70"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: ROTATE_MS / 1000, ease: "linear" }}
                        />
                      ) : null}
                    </motion.span>
                  ) : null}
                  <span className="relative">{entry.label}</span>
                </button>
              );
            })}
            <span className="ml-auto mr-2 flex items-center gap-1.5 text-[11.5px] text-ink-subtle">
              <span className="size-1.5 animate-pulse-soft rounded-full bg-good" />
              Live
            </span>
          </div>
          <div id="preview-panel" role="tabpanel" aria-labelledby={`preview-tab-${tab}`} className="relative h-[300px] p-5">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.16 } }}
                transition={{ duration: 0.32, ease: EASE_OUT }}
                className="h-full"
              >
                {tab === "briefing" ? <BriefingPreview /> : tab === "health" ? <HealthPreview /> : <RepliesPreview />}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>
      </div>
    </aside>
  );
}

const stagger = (index: number) => ({
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.12 + index * 0.09, duration: 0.3, ease: EASE_OUT },
});

function BriefingPreview() {
  const items = [
    { tone: "bg-good", text: "Northwind is ready to sign — Marcus asked for a 3-year price lock." },
    { tone: "bg-risk", text: "Atlas Freight has gone quiet for 14 days and the close date slipped." },
    { tone: "bg-warn", text: "2 unread threads need answers. Drafts are ready." },
  ];
  return (
    <div className="flex h-full flex-col">
      <p className="flex items-center gap-2 text-[12px] font-semibold text-accent-ink">
        <span className="grid size-5 place-items-center rounded-md bg-accent text-white">
          <Sparkles className="size-3" />
        </span>
        Morning briefing
      </p>
      <motion.p {...stagger(0)} className="mt-3 text-[17px] font-medium leading-snug tracking-[-0.02em] text-ink">
        4 priorities today, 3 deals to rescue, and $372K closing in the next two weeks.
      </motion.p>
      <ul className="mt-4 flex flex-col gap-2">
        {items.map((item, index) => (
          <motion.li key={item.text} {...stagger(index + 1)} className="flex items-start gap-2.5 rounded-xl border border-line bg-sunken px-3 py-2.5 text-[13px] text-ink">
            <span className={cn("mt-[7px] size-1.5 shrink-0 rounded-full", item.tone)} />
            {item.text}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function HealthPreview() {
  const deals = [
    { company: "Kestrel Bank", color: "#6366f1", name: "Renewal + AI add-on", value: "$142K", score: 74 },
    { company: "Lumen Health", color: "#10b981", name: "Clinical ops expansion", value: "$184K", score: 62 },
    { company: "Atlas Freight", color: "#f97316", name: "Dispatch workspace", value: "$72K", score: 18 },
  ];
  return (
    <ul className="flex h-full flex-col gap-2.5">
      {deals.map((deal, index) => (
        <motion.li key={deal.company} {...stagger(index)} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 shadow-card">
          <CompanyMark name={deal.company} color={deal.color} size={32} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] text-ink-subtle">{deal.company}</span>
            <span className="block truncate text-[13.5px] font-medium text-ink">{deal.name}</span>
          </span>
          <span className="text-[13.5px] font-semibold tabular text-ink">{deal.value}</span>
          <ScoreRing score={deal.score} size={42} />
        </motion.li>
      ))}
      <motion.p {...stagger(3)} className="mt-auto flex items-center gap-1.5 text-[12.5px] text-ink-muted">
        <Sparkles className="size-3.5 text-accent" />
        Next step for Atlas: re-engage Tom with a phased rollout option.
      </motion.p>
    </ul>
  );
}

const DRAFT = "Hi Marcus — we can lock today's pricing for the full 3-year term, and onboarding can start the week of January 6. I'll send the updated order form this afternoon.";

function RepliesPreview() {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? DRAFT.length : 0);
  useEffect(() => {
    if (reduce) return;
    const timer = window.setInterval(() => setShown((value) => (value >= DRAFT.length ? value : value + 3)), 24);
    return () => window.clearInterval(timer);
  }, [reduce]);
  return (
    <div className="flex h-full flex-col gap-3">
      <motion.div {...stagger(0)} className="flex gap-2.5">
        <Avatar name="Marcus Webb" size={28} />
        <div className="rounded-2xl rounded-tl-md border border-line bg-surface px-3 py-2 text-[13px] text-ink shadow-card">
          Two asks before we sign: can you lock pricing for 3 years, and can onboarding start Jan 6?
        </div>
      </motion.div>
      <motion.div {...stagger(1)} className="ml-auto max-w-[88%] rounded-2xl rounded-tr-md border border-accent/20 bg-accent-soft/60 px-3 py-2.5">
        <p className="mb-1 flex items-center gap-1.5 text-[11.5px] font-semibold text-accent-ink">
          <Sparkles className="size-3" />
          Harbor draft
        </p>
        <p className="min-h-[60px] text-[13px] leading-relaxed text-ink">
          {DRAFT.slice(0, shown)}
          {shown < DRAFT.length ? <span className="ml-0.5 inline-block h-3.5 w-0.5 translate-y-0.5 animate-pulse-soft bg-accent" /> : null}
        </p>
      </motion.div>
      <motion.div {...stagger(2)} className="mt-auto flex justify-end gap-2">
        <span className="inline-flex h-8 items-center rounded-lg border border-line bg-surface px-3 text-[12.5px] font-medium text-ink-muted">Edit</span>
        <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent px-3 text-[12.5px] font-medium text-white">Send reply</span>
      </motion.div>
    </div>
  );
}
