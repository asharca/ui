"use client";

import { BadgeCheck, Ban, Check, Clock, Lock, Pause, Play, ShieldCheck } from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EASE_OUT, SPRING_LAYOUT, SPRING_PANEL } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { permissionMeta } from "./bot-profile";
import { bots, getBot, security, tools } from "./data";
import { BotMascot } from "./mascot";
import { Reveal, SectionHeader, ToolTile } from "./ui";

export function SecurityPage() {
  return (
    <>
      <SecurityHero />
      <Pillars />
      <Principles />
      <Boundaries />
      <AuditLog />
    </>
  );
}

function SecurityHero() {
  const reduce = useReducedMotion();
  return (
    <section aria-labelledby="security-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="orbit-grid pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-6xl px-5 pt-20 text-center sm:px-8 sm:pt-28">
        <div className="relative mx-auto size-36">
          {[0, 1, 2].map((ring) => (
            <motion.span
              key={ring}
              aria-hidden="true"
              className="absolute inset-0 rounded-full ring-1 ring-white/15"
              initial={{ scale: 1, opacity: 0 }}
              animate={reduce ? { opacity: 0.4, scale: 1 + ring * 0.25 } : { scale: [1, 1.9], opacity: [0.5, 0] }}
              transition={reduce ? { duration: 0 } : { duration: 3, repeat: Infinity, delay: ring, ease: "easeOut" }}
            />
          ))}
          <motion.div
            initial={{ scale: reduce ? 1 : 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 16 }}
            className="relative flex size-36 items-center justify-center rounded-full bg-card ring-1 ring-white/10"
          >
            <BotMascot color="#ffffff" size={84} mood="focus" />
            <span className="absolute -bottom-1 -right-1 inline-flex size-11 items-center justify-center rounded-full bg-[#34d399] text-black ring-4 ring-black">
              <ShieldCheck size={22} strokeWidth={2.2} aria-hidden="true" />
            </span>
          </motion.div>
        </div>
        <h1 id="security-title" className="mx-auto mt-10 max-w-3xl text-[44px] font-semibold leading-[1] text-foreground sm:text-[68px]">
          Bots you can trust with the keys
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-muted-foreground">
          Every bot works in its own locked-down machine, inside boundaries you set, with every action on the record.
        </p>
        <ul className="mt-8 flex flex-wrap justify-center gap-2">
          {security.certifications.map((item, index) => (
            <motion.li
              key={item}
              initial={{ opacity: 0, y: reduce ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : 0.2 + index * 0.05, duration: 0.35, ease: EASE_OUT }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.04] px-3 py-1.5 text-[13px] text-foreground/85 ring-1 ring-inset ring-white/10"
            >
              <BadgeCheck size={14} aria-hidden="true" className="text-success" />
              {item}
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Pillars() {
  return (
    <section aria-labelledby="architecture-title" className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
      <SectionHeader id="architecture-title" eyebrow="Architecture" title="Secure by how it's built" />
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {security.pillars.map((pillar, index) => (
          <Reveal key={pillar.id} delay={index * 0.06} className="h-full">
            <article className="flex h-full flex-col rounded-3xl bg-card p-2 ring-1 ring-white/10">
              <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-[18px] bg-[#09090b] ring-1 ring-inset ring-white/[0.05]">
                {pillar.id === "soc2" ? <AuditSeal /> : pillar.id === "encryption" ? <Cipher /> : <VmGrid />}
              </div>
              <div className="px-4 pb-5 pt-5">
                <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-subtle-foreground">{pillar.stat}</p>
                <h3 className="mt-1.5 text-[19px] font-semibold tracking-[-0.02em] text-foreground">{pillar.title}</h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted-foreground">{pillar.body}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function AuditSeal() {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 120 120" className="size-28" aria-hidden="true">
      <motion.circle
        cx="60"
        cy="60"
        r="48"
        fill="none"
        stroke="rgb(255 255 255 / 0.15)"
        strokeWidth="2"
        strokeDasharray="4 6"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        style={{ transformOrigin: "60px 60px" }}
      />
      <circle cx="60" cy="60" r="36" fill="#161618" stroke="rgb(255 255 255 / 0.12)" />
      <motion.path
        d="M44 61l11 11 22-24"
        fill="none"
        stroke="#34d399"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduce ? 1 : 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.3 }}
      />
    </svg>
  );
}

const PLAIN = "refund $84.00 #4821";
const CIPHER_CHARS = "0123456789abcdef";

function Cipher() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const [locked, setLocked] = useState(false);
  const [cipher, setCipher] = useState("9f3a c1e0 77b2 4d18 e6");

  useEffect(() => {
    if (!inView || reduce) return;
    const flip = setInterval(() => setLocked((value) => !value), 2400);
    const scramble = setInterval(() => {
      setCipher(
        Array.from({ length: 22 }, (_, index) => ((index + 1) % 5 === 0 ? " " : CIPHER_CHARS[Math.floor(Math.random() * 16)])).join(""),
      );
    }, 140);
    return () => {
      clearInterval(flip);
      clearInterval(scramble);
    };
  }, [inView, reduce]);

  const showCipher = reduce || locked;
  return (
    <div ref={ref} className="flex w-full flex-col items-center gap-3 px-5">
      <motion.span
        animate={{ rotate: showCipher ? 0 : -12, scale: showCipher ? 1 : 0.92 }}
        transition={SPRING_LAYOUT}
        className={cn(
          "inline-flex size-10 items-center justify-center rounded-full ring-1 transition-colors",
          showCipher ? "bg-white text-black ring-white" : "bg-white/[0.05] text-muted-foreground ring-white/10",
        )}
      >
        <Lock size={17} aria-hidden="true" />
      </motion.span>
      <p className="w-full truncate rounded-xl bg-white/[0.03] px-3 py-2 text-center font-mono text-[13px] ring-1 ring-inset ring-white/[0.06]">
        <span className={showCipher ? "text-success" : "text-foreground/85"}>{showCipher ? cipher : PLAIN}</span>
      </p>
      <p className="text-[11.5px] text-subtle-foreground">{showCipher ? "AES-256-GCM · workspace key" : "In memory, inside the bot's VM"}</p>
    </div>
  );
}

function VmGrid() {
  const reduce = useReducedMotion();
  return (
    <ul className="grid grid-cols-3 gap-2.5" aria-hidden="true">
      {bots.slice(0, 6).map((bot, index) => (
        <motion.li
          key={bot.slug}
          initial={{ opacity: 0, scale: reduce ? 1 : 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ ...SPRING_PANEL, delay: reduce ? 0 : index * 0.06 }}
          className="relative flex size-14 items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.02]"
        >
          <BotMascot color={bot.color} size={28} />
          <span className="absolute left-1.5 top-1 font-mono text-[8px] text-subtle-foreground">vm{index + 1}</span>
        </motion.li>
      ))}
    </ul>
  );
}

function Principles() {
  const reduce = useReducedMotion();
  return (
    <section aria-label="Security principles" className="mx-auto max-w-6xl px-5 pt-6 sm:px-8">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {security.principles.map((principle, index) => (
          <motion.li
            key={principle.title}
            initial={{ opacity: 0, y: reduce ? 0 : 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease: EASE_OUT, delay: index * 0.05 }}
            className="rounded-3xl bg-card p-6 ring-1 ring-white/10"
          >
            <Check size={18} strokeWidth={2.5} aria-hidden="true" className="text-foreground" />
            <h3 className="mt-4 text-[16px] font-medium text-foreground">{principle.title}</h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{principle.body}</p>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

function Boundaries() {
  const reduce = useReducedMotion();
  const [slug, setSlug] = useState(bots[0].slug);
  const bot = getBot(slug);

  return (
    <section id="boundaries" aria-labelledby="boundaries-title" className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
      <SectionHeader
        id="boundaries-title"
        eyebrow="Permission boundaries"
        title="Every bot gets its own fence"
        body="Choose per app what a bot may do alone, what needs a human, and what it can never touch."
      />
      <Reveal className="mt-12">
        <div className="grid overflow-hidden rounded-3xl bg-card ring-1 ring-white/10 lg:grid-cols-[260px_1fr]">
          <fieldset className="flex min-w-0 gap-1 overflow-x-auto border-b border-white/[0.06] p-2 lg:flex-col lg:border-b-0 lg:border-r">
            <legend className="sr-only">Choose a bot</legend>
            {bots.map((item) => {
              const active = item.slug === slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSlug(item.slug)}
                  className="relative flex shrink-0 items-center gap-3 rounded-2xl px-3 py-2.5 text-left"
                >
                  {active ? (
                    <motion.span
                      layoutId="boundary-bot"
                      transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                      className="absolute inset-0 rounded-2xl bg-white/[0.07] ring-1 ring-inset ring-white/[0.06]"
                    />
                  ) : null}
                  <BotMascot color={item.color} size={28} />
                  <span className="relative">
                    <span className={cn("block text-[14px] font-medium", active ? "text-foreground" : "text-foreground/75")}>{item.name}</span>
                    <span className="hidden text-[12px] text-subtle-foreground lg:block">{item.role}</span>
                  </span>
                </button>
              );
            })}
          </fieldset>
          <div className="p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[15px] font-medium text-foreground">{bot.name}'s boundaries</p>
              <ul className="flex flex-wrap gap-1.5" aria-label="Legend">
                {(Object.keys(permissionMeta) as (keyof typeof permissionMeta)[]).map((level) => {
                  const meta = permissionMeta[level];
                  return (
                    <li key={level} className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] ring-1 ring-inset", meta.className)}>
                      <meta.icon size={11} aria-hidden="true" /> {meta.label}
                    </li>
                  );
                })}
              </ul>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.ul
                key={bot.slug}
                initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduce ? 0 : -6, transition: { duration: 0.12 } }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
                className="mt-5 space-y-2"
              >
                {bot.permissions.map((permission, index) => {
                  const meta = permissionMeta[permission.level];
                  return (
                    <motion.li
                      key={permission.tool}
                      initial={{ opacity: 0, x: reduce ? 0 : -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: reduce ? 0 : index * 0.05, duration: 0.3, ease: EASE_OUT }}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl p-3 ring-1 ring-inset",
                        permission.level === "blocked" ? "bg-rose-400/[0.03] ring-rose-400/10" : "bg-white/[0.03] ring-white/[0.06]",
                      )}
                    >
                      <ToolTile id={permission.tool} size={34} className={permission.level === "blocked" ? "opacity-40 grayscale" : undefined} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-medium text-foreground">{tools[permission.tool].name}</p>
                        <p className="truncate text-[12.5px] text-subtle-foreground">{permission.scope}</p>
                      </div>
                      <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[12px] ring-1 ring-inset", meta.className)}>
                        <meta.icon size={12} aria-hidden="true" /> {meta.label}
                      </span>
                    </motion.li>
                  );
                })}
              </motion.ul>
            </AnimatePresence>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

type LogEntry = { id: number; at: number | null; event: (typeof security.log)[number] };

const LOG_ROWS = 8;
const LOG_INTERVAL_MS = 1800;

function formatTime(at: number | null) {
  if (at === null) return "--:--:--";
  return new Date(at).toLocaleTimeString("en-GB", { hour12: false });
}

function AuditLog() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);
  // Server markup has no clock, so the first rows get their times after mount.
  const [entries, setEntries] = useState<LogEntry[]>(() =>
    security.log.slice(0, 6).map((event, index) => ({ id: index, at: null, event })),
  );
  const nextId = useRef(6);

  useEffect(() => {
    const now = Date.now();
    setEntries((rows) => rows.map((row, index) => ({ ...row, at: now - (index + 1) * 7000 })));
  }, []);

  useEffect(() => {
    if (!inView || paused) return;
    const timer = setInterval(() => {
      const id = nextId.current++;
      const event = security.log[id % security.log.length];
      setEntries((rows) => [{ id, at: Date.now(), event }, ...rows].slice(0, LOG_ROWS));
    }, LOG_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [inView, paused]);

  return (
    <section id="audit-log" aria-labelledby="audit-title" className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
      <SectionHeader
        id="audit-title"
        eyebrow="Audit log"
        title="Every action, on the record"
        body="Clicks, queries, messages and denials stream into a log you can search, export and send to your SIEM."
      />
      <Reveal className="mt-12">
        <div ref={ref} className="overflow-hidden rounded-3xl bg-card ring-1 ring-white/10">
          <div className="flex items-center gap-3 border-b border-white/[0.06] px-5 py-3.5">
            <span className="relative inline-flex size-2">
              {!paused && !reduce ? <span className="absolute inset-0 animate-ping rounded-full bg-success opacity-70" /> : null}
              <span className={cn("relative size-2 rounded-full", paused ? "bg-white/30" : "bg-success")} />
            </span>
            <p className="text-[14px] font-medium text-foreground">{paused ? "Paused" : "Live"}</p>
            <p className="hidden text-[12.5px] text-subtle-foreground sm:block">workspace: acme · all bots</p>
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              aria-pressed={paused}
              className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full bg-white/[0.05] px-3 text-[12.5px] text-foreground ring-1 ring-inset ring-white/10 transition-colors hover:bg-white/10"
            >
              {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
              {paused ? "Resume" : "Pause"}
            </button>
          </div>
          <div className="hidden grid-cols-[96px_170px_1fr_120px] gap-4 border-b border-white/[0.06] px-5 py-2.5 text-[11.5px] font-medium uppercase tracking-[0.1em] text-subtle-foreground md:grid">
            <span>Time</span>
            <span>Bot</span>
            <span>Action</span>
            <span className="text-right">Result</span>
          </div>
          <ol className="relative h-[452px] overflow-hidden">
            <AnimatePresence initial={false}>
              {entries.map((entry) => {
                const bot = getBot(entry.event.bot);
                return (
                  <motion.li
                    key={entry.id}
                    layout={reduce ? false : "position"}
                    initial={{ opacity: 0, y: reduce ? 0 : -12, backgroundColor: "rgb(255 255 255 / 0.06)" }}
                    animate={{ opacity: 1, y: 0, backgroundColor: "rgb(255 255 255 / 0)" }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    transition={{ ...SPRING_PANEL, backgroundColor: { duration: 1.2 } }}
                    className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 border-b border-white/[0.04] px-5 py-3 text-[13px] md:grid-cols-[96px_170px_1fr_120px]"
                  >
                    <span className="tabular order-3 inline-flex items-center gap-1.5 font-mono text-[12px] text-subtle-foreground md:order-none">
                      <Clock size={11} aria-hidden="true" className="md:hidden" />
                      {formatTime(entry.at)}
                    </span>
                    <span className="order-1 flex min-w-0 items-center gap-2 md:order-none">
                      <BotMascot color={bot.color} size={20} blink={false} />
                      <span className="truncate text-foreground/90">{bot.name}</span>
                    </span>
                    <span className="order-4 col-span-2 flex min-w-0 items-center gap-2 text-foreground/80 md:order-none md:col-span-1">
                      <ToolTile id={entry.event.tool} size={18} />
                      <span className="truncate">{entry.event.action}</span>
                    </span>
                    <span className="order-2 text-right md:order-none">
                      <ResultPill result={entry.event.result} />
                    </span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ol>
        </div>
      </Reveal>
    </section>
  );
}

function ResultPill({ result }: { result: "ok" | "held" | "denied" }) {
  const styles = {
    ok: { label: "Allowed", className: "text-success bg-emerald-400/10 ring-emerald-400/20", icon: Check },
    held: { label: "Held", className: "text-amber-300 bg-amber-400/10 ring-amber-400/20", icon: Clock },
    denied: { label: "Denied", className: "text-rose-300 bg-rose-400/10 ring-rose-400/20", icon: Ban },
  }[result];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] ring-1 ring-inset", styles.className)}>
      <styles.icon size={11} aria-hidden="true" /> {styles.label}
    </span>
  );
}
