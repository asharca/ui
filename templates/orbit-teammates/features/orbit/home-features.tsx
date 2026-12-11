"use client";

import { Check, CircleCheck, Lock, MousePointer2, RotateCcw, Sparkles } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, type ReactNode, type RefObject } from "react";
import { EASE_OUT, SPRING_LAYOUT, SPRING_PANEL, SPRING_SWAP } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { features, getBot } from "./data";
import { BotMascot } from "./mascot";
import { Reveal, SectionHeader, ToolTile, useSequence } from "./ui";

export function FeatureCards() {
  return (
    <section aria-labelledby="features-title" className="mx-auto max-w-6xl px-5 pt-32 sm:px-8">
      <SectionHeader
        id="features-title"
        eyebrow="What bots can do"
        title="Built to carry real work"
        body="Not a chat box with plugins. Each bot has a computer, a memory and a seat in your meetings."
      />
      <div className="mt-14 grid gap-4 md:grid-cols-5">
        <Reveal className="md:col-span-3">
          <ComputerCard />
        </Reveal>
        <Reveal className="md:col-span-2" delay={0.08}>
          <RecordCard />
        </Reveal>
        <Reveal className="md:col-span-2">
          <CallCard />
        </Reveal>
        <Reveal className="md:col-span-3" delay={0.08}>
          <MemoryCard />
        </Reveal>
      </div>
    </section>
  );
}

function CardShell({
  title,
  body,
  stageRef,
  onReplay,
  children,
}: {
  title: string;
  body: string;
  stageRef: RefObject<HTMLDivElement | null>;
  onReplay: () => void;
  children: ReactNode;
}) {
  return (
    <article className="group flex h-full flex-col rounded-3xl bg-card p-2 ring-1 ring-white/10">
      <div ref={stageRef} className="relative h-[280px] overflow-hidden rounded-[18px] bg-[#09090b] ring-1 ring-inset ring-white/[0.05]">
        {children}
        <button
          type="button"
          onClick={onReplay}
          aria-label={`Replay: ${title}`}
          className="absolute right-2.5 top-2.5 z-20 inline-flex size-8 items-center justify-center rounded-full bg-black/60 text-subtle-foreground opacity-0 ring-1 ring-white/10 backdrop-blur transition-opacity hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100"
        >
          <RotateCcw size={14} aria-hidden="true" />
        </button>
      </div>
      <div className="px-4 pb-4 pt-5">
        <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-foreground">{title}</h3>
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted-foreground">{body}</p>
      </div>
    </article>
  );
}

/* ---------- 1. Its own computer: the bot signs itself in ---------- */

const CURSOR = [
  { x: "78%", y: "80%" },
  { x: "62%", y: "47%" },
  { x: "62%", y: "62%" },
  { x: "50%", y: "76%" },
  { x: "86%", y: "88%" },
];

function ComputerCard() {
  const { computer } = features;
  const { ref, step, replay, reduce } = useSequence(4, { interval: 1100, hold: 3200 });
  const bot = getBot("outbound");
  const signedIn = step >= 4;
  const cursor = CURSOR[Math.min(step, CURSOR.length - 1)];

  return (
    <CardShell title={computer.title} body={computer.body} stageRef={ref} onReplay={replay}>
      <div className="absolute inset-x-5 top-5 bottom-0 overflow-hidden rounded-t-xl bg-[#111113] ring-1 ring-white/[0.07]">
        <div className="flex h-8 items-center gap-2 border-b border-white/[0.06] px-3">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="size-2 rounded-full bg-white/15" />
            <span className="size-2 rounded-full bg-white/15" />
            <span className="size-2 rounded-full bg-white/15" />
          </span>
          <span className="mx-auto inline-flex items-center gap-1.5 rounded-md bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-subtle-foreground">
            <Lock size={10} aria-hidden="true" /> app.{computer.app.toLowerCase()}.com/{signedIn ? "deals" : "login"}
          </span>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          {signedIn ? (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: reduce ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
              className="p-4"
            >
              <p className="flex items-center gap-2 text-[13px] text-foreground">
                <ToolTile id="hubspot" size={20} /> Welcome back, {bot.name}
              </p>
              <ul className="mt-3 space-y-2">
                {["Acme · Discovery", "Northwind · Proposal", "Globex · Pilot"].map((deal, index) => (
                  <motion.li
                    key={deal}
                    initial={{ opacity: 0, x: reduce ? 0 : -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: reduce ? 0 : 0.15 + index * 0.1, duration: 0.35, ease: EASE_OUT }}
                    className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2 text-[12px] text-muted-foreground ring-1 ring-inset ring-white/[0.05]"
                  >
                    {deal}
                    <span className="h-1.5 rounded-full bg-[#a78bfa]/70" style={{ width: `${48 - index * 12}px` }} />
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ) : (
            <motion.div key="login" exit={{ opacity: 0, transition: { duration: 0.15 } }} className="mx-auto max-w-[240px] px-4 pt-5">
              <p className="text-center text-[13px] font-medium text-foreground">Sign in to {computer.app}</p>
              <div className="mt-3 space-y-2">
                <Field label="Email" filled={step >= 1}>
                  <TypedText text={computer.email} show={step >= 1} reduce={reduce} />
                </Field>
                <Field label="Password" filled={step >= 2}>
                  <TypedText text="••••••••••" show={step >= 2} reduce={reduce} />
                </Field>
                <motion.div
                  animate={{ scale: step === 3 && !reduce ? 0.95 : 1 }}
                  transition={SPRING_SWAP}
                  className={cn(
                    "flex h-8 items-center justify-center rounded-lg text-[12px] font-medium transition-colors",
                    step >= 3 ? "bg-white text-black" : "bg-white/10 text-muted-foreground",
                  )}
                >
                  Sign in
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={cursor}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 18 }}
        className="pointer-events-none absolute inset-0 z-10"
      >
        <MousePointer2 size={18} className="fill-white text-black drop-shadow" />
      </motion.div>
      <div className="absolute bottom-3 left-3 z-10 flex items-center gap-2 rounded-full bg-black/70 py-1 pl-1 pr-3 text-[11.5px] text-muted-foreground ring-1 ring-white/10 backdrop-blur">
        <BotMascot color={bot.color} size={20} mood={signedIn ? "happy" : "focus"} />
        {bot.name}'s computer
      </div>
    </CardShell>
  );
}

function Field({ label, filled, children }: { label: string; filled: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        "flex h-8 items-center rounded-lg bg-white/[0.03] px-2.5 text-[11.5px] ring-1 ring-inset transition-colors",
        filled ? "ring-white/25" : "ring-white/[0.08]",
      )}
    >
      <span className="w-14 shrink-0 text-subtle-foreground">{label}</span>
      <span className="min-w-0 flex-1 truncate text-foreground">{children}</span>
    </div>
  );
}

function TypedText({ text, show, reduce }: { text: string; show: boolean; reduce: boolean }) {
  return (
    <motion.span
      className="inline-block whitespace-nowrap"
      initial={false}
      animate={{ clipPath: show ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
      transition={reduce ? { duration: 0 } : { duration: 0.7, ease: "linear" }}
    >
      {text}
    </motion.span>
  );
}

/* ---------- 2. Show it once: a recorded workflow becomes a skill ---------- */

function RecordCard() {
  const { record } = features;
  const { ref, step, replay, reduce } = useSequence(record.steps.length + 1, { interval: 850, hold: 3000 });
  const saved = step > record.steps.length;
  const bot = getBot("finance");

  return (
    <CardShell title={record.title} body={record.body} stageRef={ref} onReplay={replay}>
      <div className="absolute inset-0 p-5">
        <div className="flex items-center gap-2">
          <AnimatePresence mode="wait" initial={false}>
            {saved ? (
              <motion.span
                key="saved"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[11.5px] font-medium text-success ring-1 ring-inset ring-emerald-400/20"
              >
                <Check size={12} strokeWidth={3} aria-hidden="true" /> Saved
              </motion.span>
            ) : (
              <motion.span
                key="rec"
                exit={{ opacity: 0, scale: 0.9 }}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-500/10 px-2.5 py-1 text-[11.5px] font-medium text-red-300 ring-1 ring-inset ring-red-400/20"
              >
                <motion.span
                  animate={reduce ? undefined : { opacity: [1, 0.25, 1] }}
                  transition={{ duration: 1.1, repeat: Infinity }}
                  className="size-1.5 rounded-full bg-red-400"
                />
                Recording
              </motion.span>
            )}
          </AnimatePresence>
          <span className="tabular text-[11.5px] text-subtle-foreground">00:{String(Math.min(step, record.steps.length) * 7).padStart(2, "0")}</span>
        </div>
        <ol className="mt-4 space-y-1.5">
          {record.steps.map((label, index) => {
            const shown = step > index;
            return (
              <motion.li
                key={label}
                initial={false}
                animate={{ opacity: shown ? 1 : 0.25, x: shown || reduce ? 0 : -6 }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
                className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[12.5px] text-foreground/90"
              >
                <span
                  className={cn(
                    "inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[10.5px] font-medium transition-colors",
                    shown ? "bg-white text-black" : "bg-white/[0.06] text-subtle-foreground",
                  )}
                >
                  {shown ? <Check size={11} strokeWidth={3} aria-hidden="true" /> : index + 1}
                </span>
                {label}
              </motion.li>
            );
          })}
        </ol>
        <AnimatePresence>
          {saved ? (
            <motion.div
              initial={{ opacity: 0, y: reduce ? 0 : 16, scale: reduce ? 1 : 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={SPRING_PANEL}
              className="absolute inset-x-4 bottom-4 flex items-center gap-2.5 rounded-xl bg-elevated p-2.5 ring-1 ring-white/10"
            >
              <BotMascot color={bot.color} size={28} mood="happy" />
              <div className="min-w-0">
                <p className="text-[11px] text-subtle-foreground">New skill</p>
                <p className="truncate text-[13px] font-medium text-foreground">{record.skill}</p>
              </div>
              <Sparkles size={14} aria-hidden="true" className="ml-auto text-[#f472b6]" />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </CardShell>
  );
}

/* ---------- 3. Bring a bot to the call: live notes ---------- */

const PEOPLE = [
  { initials: "MR", from: "#3f3f46", to: "#18181b" },
  { initials: "JL", from: "#44403c", to: "#1c1917" },
];

function CallCard() {
  const { call } = features;
  const total = call.notes.length + call.actions.length;
  const { ref, step, replay, reduce } = useSequence(total, { interval: 1000, hold: 3000 });
  const bot = getBot("outbound");

  return (
    <CardShell title={call.title} body={call.body} stageRef={ref} onReplay={replay}>
      <div className="absolute inset-0 flex flex-col gap-3 p-4">
        <div className="grid grid-cols-3 gap-2">
          {PEOPLE.map((person) => (
            <div
              key={person.initials}
              className="flex aspect-[4/3] items-center justify-center rounded-lg text-[12px] font-medium text-white/70"
              style={{ background: `linear-gradient(145deg, ${person.from}, ${person.to})` }}
            >
              {person.initials}
            </div>
          ))}
          <div className="relative flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-lg bg-[#a78bfa]/10 ring-1 ring-inset ring-[#a78bfa]/40">
            <BotMascot color={bot.color} size={26} mood="focus" />
            <Waveform active={!reduce} color={bot.color} />
          </div>
        </div>
        <div className="min-h-0 flex-1 rounded-xl bg-white/[0.03] p-3 ring-1 ring-inset ring-white/[0.06]">
          <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-subtle-foreground">
            Live notes
            {step < total ? <span className="size-1.5 animate-pulse rounded-full bg-red-400 motion-reduce:animate-none" /> : null}
          </p>
          <ul className="mt-2 space-y-1">
            {call.notes.map((note, index) =>
              step > index ? (
                <motion.li
                  key={note}
                  initial={{ opacity: 0, y: reduce ? 0 : 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                  className="truncate text-[12px] text-foreground/85"
                >
                  <span className="text-subtle-foreground">· </span>
                  {note}
                </motion.li>
              ) : null,
            )}
            {call.actions.map((action, index) =>
              step > call.notes.length + index ? (
                <motion.li
                  key={action}
                  initial={{ opacity: 0, scale: reduce ? 1 : 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={SPRING_SWAP}
                  className="flex items-center gap-1.5 text-[12px] text-success"
                >
                  <CircleCheck size={12} aria-hidden="true" /> {action}
                </motion.li>
              ) : null,
            )}
          </ul>
        </div>
      </div>
    </CardShell>
  );
}

function Waveform({ active, color }: { active: boolean; color: string }) {
  return (
    <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
      {[0.6, 1, 0.45, 0.85, 0.55].map((height, index) => (
        <motion.span
          key={height}
          animate={active ? { scaleY: [height, 0.3, 1, height] } : { scaleY: height }}
          transition={{ duration: 0.9 + index * 0.15, repeat: Infinity, ease: "easeInOut" }}
          className="h-3 w-[2px] origin-bottom rounded-full"
          style={{ background: color }}
        />
      ))}
    </span>
  );
}

/* ---------- 4. Gets sharper: a correction becomes a rule ---------- */

function MemoryCard() {
  const { memory } = features;
  const { ref, step, replay, reduce } = useSequence(3, { interval: 1300, hold: 3400 });
  const bot = getBot("finance");
  const first = memory.weeks[0].value;
  const last = memory.weeks[memory.weeks.length - 1].value;

  return (
    <CardShell title={memory.title} body={memory.body} stageRef={ref} onReplay={replay}>
      <div className="absolute inset-0 grid gap-4 p-5 sm:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col gap-2.5">
          <AnimatePresence initial={false}>
            {step >= 1 ? (
              <motion.p
                key="user"
                initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={SPRING_PANEL}
                className="self-end rounded-2xl rounded-br-md bg-white px-3 py-2 text-[12.5px] leading-snug text-black"
              >
                {memory.rule}
              </motion.p>
            ) : null}
            {step >= 2 ? (
              <motion.div
                key="bot"
                initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={SPRING_PANEL}
                className="flex items-start gap-2"
              >
                <BotMascot color={bot.color} size={22} mood="happy" />
                <div>
                  <p className="text-[12.5px] text-foreground/90">Got it. I'll do that from now on.</p>
                  <motion.span
                    initial={{ opacity: 0, scale: reduce ? 1 : 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ ...SPRING_SWAP, delay: reduce ? 0 : 0.35 }}
                    className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#f472b6]/10 px-2 py-0.5 text-[11px] font-medium text-[#f9a8d4] ring-1 ring-inset ring-[#f472b6]/30"
                  >
                    <Sparkles size={11} aria-hidden="true" /> Saved to memory
                  </motion.span>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
        <div className="hidden flex-col rounded-xl bg-white/[0.03] p-3 ring-1 ring-inset ring-white/[0.06] sm:flex">
          <p className="text-[11px] text-subtle-foreground">First-pass accuracy</p>
          <p className="text-[22px] font-semibold tracking-tight text-foreground">
            <CountUp value={step >= 3 ? last : first} />%
          </p>
          <div className="mt-auto flex h-24 items-end gap-1.5">
            {memory.weeks.map((week, index) => {
              const grown = step >= 3 || index === 0;
              return (
                <div key={week.label} className="flex flex-1 flex-col items-center gap-1">
                  <motion.span
                    initial={false}
                    animate={{ scaleY: grown ? week.value / 100 : 0.08 }}
                    transition={reduce ? { duration: 0 } : { ...SPRING_LAYOUT, delay: grown ? index * 0.07 : 0 }}
                    className="block h-20 w-full origin-bottom rounded-md"
                    style={{ background: index === memory.weeks.length - 1 ? bot.color : "rgb(255 255 255 / 0.14)" }}
                  />
                  <span className="text-[10px] text-subtle-foreground">{week.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </CardShell>
  );
}

/** Springs a whole number toward `value`. */
export function CountUp({ value, format = (n: number) => String(Math.round(n)) }: { value: number; format?: (n: number) => string }) {
  const reduce = useReducedMotion();
  const spring = useSpring(value, { stiffness: 90, damping: 20 });
  const text = useTransform(spring, (latest) => format(latest));
  useEffect(() => {
    if (reduce) spring.jump(value);
    else spring.set(value);
  }, [value, reduce, spring]);
  return <motion.span className="tabular">{text}</motion.span>;
}
