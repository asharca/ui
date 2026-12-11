"use client";

import { Apple, ArrowRight, Check, Plus, Search, Undo2, X } from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { EASE_OUT, SPRING_LAYOUT, SPRING_PANEL, SPRING_SWAP } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { ChatThread, Composer, composerText, useChatPlayback } from "./chat";
import { appWindow, getBot, site, type Bot } from "./data";
import { BotMascot } from "./mascot";
import { PressLink } from "./ui";

export function Hero() {
  const reduce = useReducedMotion();
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="orbit-grid pointer-events-none absolute inset-x-0 top-0 h-[720px]" />
      <div className="relative mx-auto max-w-6xl px-5 pt-16 text-center sm:px-8 sm:pt-24">
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
        >
          <Link
            href={site.announcement.href}
            className="group inline-flex items-center gap-2 rounded-full bg-white/[0.04] py-1 pl-1 pr-3 text-[13px] text-muted-foreground ring-1 ring-inset ring-white/10 transition-colors hover:bg-white/[0.07] hover:text-foreground"
          >
            <span className="rounded-full bg-white px-2 py-0.5 text-[12px] font-medium text-black">{site.announcement.label}</span>
            <span>{site.announcement.cta}</span>
            <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
        <h1
          id="hero-title"
          className="mx-auto mt-7 max-w-4xl text-[48px] font-semibold leading-[0.98] tracking-[-0.05em] text-foreground sm:text-[76px] lg:text-[92px]"
        >
          <HeadlineWord delay={0.05}>Hire</HeadlineWord> <HeroMascot />{" "}
          <HeadlineWord delay={0.18}>your first</HeadlineWord> <HeadlineWord delay={0.26}>bot</HeadlineWord>
        </h1>
        <motion.p
          initial={{ opacity: 0, y: reduce ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.35 }}
          className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-muted-foreground sm:text-[19px]"
        >
          Orbit bots sign in to your tools, do the work on their own computers, and report back. Like teammates, minus the onboarding.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.45 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <PressLink href="/download/#macos" size="lg">
            <Apple size={17} aria-hidden="true" />
            Download for Mac
          </PressLink>
          <PressLink href="/pricing/#sales" size="lg" variant="dark">
            Talk to sales
          </PressLink>
        </motion.div>
      </div>
      <div className="relative mx-auto mt-16 max-w-6xl px-3 sm:mt-20 sm:px-8">
        <AppWindow />
      </div>
    </section>
  );
}

function HeadlineWord({ children, delay }: { children: string; delay: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      initial={{ opacity: 0, y: reduce ? 0 : "0.25em", filter: reduce ? "blur(0px)" : "blur(8px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.7, ease: EASE_OUT, delay }}
      className="inline-block"
    >
      {children}
    </motion.span>
  );
}

/** The white mascot that pops into the headline, glances around and smiles on hover. */
function HeroMascot() {
  const reduce = useReducedMotion();
  const [look, setLook] = useState(0);
  const [happy, setHappy] = useState(false);

  useEffect(() => {
    if (reduce) return;
    const path = [0, -1, -1, 0, 1, 1, 0, 0];
    let index = 0;
    const timer = setInterval(() => {
      index = (index + 1) % path.length;
      setLook(path[index]);
    }, 900);
    return () => clearInterval(timer);
  }, [reduce]);

  return (
    <motion.span
      initial={{ scale: reduce ? 1 : 0, rotate: reduce ? 0 : -40, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 14, delay: 0.12 }}
      whileHover={reduce ? undefined : { scale: 1.08, rotate: 6 }}
      onHoverStart={() => setHappy(true)}
      onHoverEnd={() => setHappy(false)}
      className="relative mx-[0.04em] inline-block size-[0.86em] translate-y-[0.06em] align-baseline"
    >
      <span aria-hidden="true" className="absolute inset-[-12%] rounded-full bg-white/20 blur-2xl" />
      <BotMascot color="#ffffff" size="100%" mood={happy ? "happy" : "idle"} look={look} className="relative" />
    </motion.span>
  );
}

const ORDER = [...appWindow.pinned, ...appWindow.recent];
const AUTO_ADVANCE_MS = 4200;

/** A macOS-style Orbit window whose bots work through their tasks live. */
export function AppWindow() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -20% 0px" });
  const reduce = useReducedMotion();
  const [activeSlug, setActiveSlug] = useState(appWindow.pinned[0]);
  const [auto, setAuto] = useState(true);
  const [finished, setFinished] = useState<string | null>(null);
  const bot = getBot(activeSlug);

  const choose = (slug: string) => {
    setAuto(false);
    setActiveSlug(slug);
  };

  const onDone = useCallback(() => setFinished(activeSlug), [activeSlug]);

  // Until someone picks a bot, the window tours each one in turn.
  useEffect(() => {
    if (!auto || reduce || !inView || finished !== activeSlug) return;
    const timer = setTimeout(() => {
      setActiveSlug(ORDER[(ORDER.indexOf(activeSlug) + 1) % ORDER.length]);
    }, AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [auto, reduce, inView, finished, activeSlug]);

  return (
    <div ref={ref} className="relative">
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ backgroundColor: bot.color }}
        transition={{ duration: 0.8, ease: EASE_OUT }}
        className="pointer-events-none absolute inset-x-[12%] -top-10 h-56 rounded-full opacity-25 blur-[100px]"
      />
      <motion.div
        initial={{ opacity: 0, y: reduce ? 0 : 40, scale: reduce ? 1 : 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.5 }}
        className="relative overflow-hidden rounded-2xl bg-card shadow-[0_40px_120px_-20px_rgb(0_0_0/0.9)] ring-1 ring-white/10"
      >
        <div className="flex h-11 items-center gap-2 border-b border-white/[0.06] bg-[#0a0a0c] px-4">
          <span aria-hidden="true" className="flex gap-2">
            <span className="size-3 rounded-full bg-[#ff5f57]" />
            <span className="size-3 rounded-full bg-[#febc2e]" />
            <span className="size-3 rounded-full bg-[#28c840]" />
          </span>
          <p className="flex-1 text-center text-[12.5px] font-medium text-subtle-foreground">Orbit</p>
          <Search size={14} aria-hidden="true" className="text-subtle-foreground" />
        </div>
        <div className="grid h-[540px] grid-rows-[auto_1fr] md:grid-cols-[232px_1fr] md:grid-rows-1">
          <Sidebar activeSlug={activeSlug} onChoose={choose} />
          <ChatPane key={bot.slug} bot={bot} active={inView} onDone={onDone} />
        </div>
      </motion.div>
      <FloatingUpdates active={inView} />
      <RefundCard />
    </div>
  );
}

function Sidebar({ activeSlug, onChoose }: { activeSlug: string; onChoose: (slug: string) => void }) {
  const reduce = useReducedMotion();
  const group = (title: string, slugs: string[], recent: boolean) => (
    <div>
      <p className="hidden px-2.5 pb-1.5 pt-3 text-[11px] font-medium uppercase tracking-[0.12em] text-subtle-foreground md:block">{title}</p>
      <ul className="flex gap-1 md:flex-col">
        {slugs.map((slug) => {
          const bot = getBot(slug);
          const active = slug === activeSlug;
          return (
            <li key={slug} className="relative shrink-0">
              {active ? (
                <motion.span
                  layoutId="window-active-bot"
                  transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                  className="absolute inset-0 rounded-xl bg-white/[0.07] ring-1 ring-inset ring-white/[0.06]"
                />
              ) : null}
              <button
                type="button"
                aria-pressed={active}
                aria-label={`${bot.name}, ${bot.role}`}
                onClick={() => onChoose(slug)}
                className="relative flex w-full items-center gap-2.5 rounded-xl p-1.5 text-left md:px-2.5 md:py-2"
              >
                <BotMascot color={bot.color} size={recent ? 26 : 30} />
                <span className="hidden min-w-0 flex-1 md:block">
                  <span className={cn("block truncate text-[13px] font-medium", active ? "text-foreground" : "text-foreground/80")}>{bot.name}</span>
                  <span className="block truncate text-[11.5px] text-subtle-foreground">{recent ? bot.preview : bot.role}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
  return (
    <nav
      aria-label="Bots in this workspace"
      className="orbit-scroll flex items-center gap-1 overflow-x-auto border-b border-white/[0.06] bg-[#0b0b0d] px-2 py-1.5 md:flex-col md:items-stretch md:gap-2 md:overflow-y-auto md:border-b-0 md:border-r md:px-2 md:py-2"
    >
      {group("Pinned", appWindow.pinned, false)}
      <span aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-white/10 md:hidden" />
      {group("Recent", appWindow.recent, true)}
      <Link
        href="/bots/"
        className="ml-1 hidden items-center gap-2 rounded-xl px-2.5 py-2 text-[12.5px] text-subtle-foreground transition-colors hover:text-foreground md:mt-auto md:flex"
      >
        <span className="inline-flex size-6 items-center justify-center rounded-full border border-dashed border-white/20">
          <Plus size={13} aria-hidden="true" />
        </span>
        Hire a bot
      </Link>
    </nav>
  );
}

function ChatPane({ bot, active, onDone }: { bot: Bot; active: boolean; onDone: () => void }) {
  const playback = useChatPlayback(bot.thread, active);
  const reduce = useReducedMotion();
  const statusIndex = Math.min(bot.status.length - 1, Math.floor((playback.step / bot.thread.length) * bot.status.length));
  const status = playback.done ? "Finished · waiting for the next job" : `${bot.status[statusIndex]}…`;

  useEffect(() => {
    if (playback.done) onDone();
  }, [playback.done, onDone]);

  return (
    <section aria-label={`Conversation with ${bot.name}`} className="flex min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3 sm:px-5">
        <motion.span
          initial={{ scale: reduce ? 1 : 0.4, rotate: reduce ? 0 : -25 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 16 }}
        >
          <BotMascot color={bot.color} size={34} mood={playback.done ? "happy" : "focus"} />
        </motion.span>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-medium text-foreground">{bot.name}</p>
          <div className="flex items-center gap-1.5 text-[12px] text-subtle-foreground">
            <span className="relative inline-flex size-1.5">
              {!playback.done && !reduce ? (
                <span className="absolute inset-0 animate-ping rounded-full opacity-75" style={{ background: bot.color }} />
              ) : null}
              <span className="relative size-1.5 rounded-full" style={{ background: playback.done ? "#52525b" : bot.color }} />
            </span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={status}
                initial={{ opacity: 0, y: reduce ? 0 : 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduce ? 0 : -6, transition: { duration: 0.12 } }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="truncate"
              >
                {status}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
        <span className="hidden rounded-full bg-white/[0.05] px-2.5 py-1 text-[11.5px] text-muted-foreground ring-1 ring-inset ring-white/[0.06] sm:inline">
          {bot.role}
        </span>
      </header>
      <ChatThread bot={bot} steps={bot.thread} playback={playback} className="min-h-0 flex-1" />
      <div className="p-3 sm:p-4">
        <Composer bot={bot} text={composerText(bot.thread, playback)} />
      </div>
    </section>
  );
}

function FloatingUpdates({ active }: { active: boolean }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active || reduce) return;
    const timer = setInterval(() => setIndex((value) => (value + 1) % appWindow.updates.length), 3800);
    return () => clearInterval(timer);
  }, [active, reduce]);

  const update = appWindow.updates[index];
  const bot = getBot(update.bot);
  return (
    <div className="pointer-events-none absolute -right-6 top-24 hidden w-[290px] xl:block" aria-hidden="true">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={index}
          initial={{ opacity: 0, x: reduce ? 0 : 40, scale: reduce ? 1 : 0.92, filter: "blur(6px)" }}
          animate={{ opacity: 1, x: 0, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: reduce ? 0 : -16, scale: reduce ? 1 : 0.96, filter: "blur(4px)", transition: { duration: 0.2 } }}
          transition={SPRING_PANEL}
          className="flex items-center gap-3 rounded-2xl bg-elevated/90 p-3 shadow-2xl shadow-black/60 ring-1 ring-white/10 backdrop-blur-xl"
        >
          <BotMascot color={bot.color} size={34} mood="happy" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center justify-between text-[12px] text-subtle-foreground">
              <span className="font-medium text-foreground/80">{bot.name}</span>
              <span>{update.time}</span>
            </p>
            <p className="truncate text-[13px] text-foreground">{update.text}</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

type RefundState = "pending" | "approved" | "declined";

function RefundCard() {
  const reduce = useReducedMotion();
  const [state, setState] = useState<RefundState>("pending");
  const { refund } = appWindow;
  const bot = getBot(refund.bot);

  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...SPRING_PANEL, delay: reduce ? 0 : 1.6 }}
      className="relative mx-auto mt-4 w-full max-w-[320px] rounded-2xl bg-elevated/95 p-3.5 shadow-2xl shadow-black/70 ring-1 ring-white/10 backdrop-blur-xl xl:absolute xl:-left-10 xl:bottom-20 xl:mt-0"
    >
      <div className="flex items-center gap-2.5">
        <BotMascot color={bot.color} size={30} mood={state === "approved" ? "happy" : "idle"} />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] text-subtle-foreground">
            <span className="font-medium text-foreground/80">{bot.name}</span> needs approval
          </p>
          <p className="text-[13.5px] font-medium text-foreground">
            Refund <span className="tabular">{refund.amount}</span> to {refund.customer}
          </p>
        </div>
      </div>
      <p className="mt-2 text-[12px] text-subtle-foreground">
        Order {refund.order} · {refund.reason} · over your $50 limit
      </p>
      <div className="mt-3 h-9">
        <AnimatePresence mode="wait" initial={false}>
          {state === "pending" ? (
            <motion.div
              key="actions"
              initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: reduce ? 1 : 0.96, transition: { duration: 0.12 } }}
              className="grid grid-cols-2 gap-2"
            >
              <button
                type="button"
                onClick={() => setState("declined")}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-white/[0.06] text-[13px] text-foreground ring-1 ring-inset ring-white/10 transition-colors hover:bg-white/10"
              >
                <X size={14} aria-hidden="true" /> Decline
              </button>
              <motion.button
                type="button"
                whileTap={reduce ? undefined : { scale: 0.96 }}
                onClick={() => setState("approved")}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-white text-[13px] font-medium text-black"
              >
                <Check size={14} strokeWidth={2.5} aria-hidden="true" /> Approve
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              role="status"
              initial={{ opacity: 0, y: reduce ? 0 : 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRING_SWAP}
              className="flex h-9 items-center justify-between rounded-full bg-white/[0.04] pl-3 pr-1 text-[13px] ring-1 ring-inset ring-white/[0.08]"
            >
              <span className={cn("inline-flex items-center gap-1.5", state === "approved" ? "text-success" : "text-muted-foreground")}>
                {state === "approved" ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
                {state === "approved" ? `Refund sent to ${refund.customer.split(" ")[0]}` : "Declined, Support will reply"}
              </span>
              <button
                type="button"
                onClick={() => setState("pending")}
                className="inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[12px] text-subtle-foreground transition-colors hover:text-foreground"
              >
                <Undo2 size={12} aria-hidden="true" /> Undo
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
