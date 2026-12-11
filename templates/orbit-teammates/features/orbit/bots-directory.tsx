"use client";

import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { EASE_OUT, SPRING_LAYOUT, SPRING_PANEL } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { bots, directoryFilters, tools, type Bot } from "./data";
import { BotMascot } from "./mascot";
import { Reveal, ToolTile } from "./ui";

type Filter = (typeof directoryFilters)[number];

export function BotsDirectory() {
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("All");
  const shown = filter === "All" ? bots : bots.filter((bot) => bot.role === filter);

  return (
    <section aria-labelledby="bots-title" className="mx-auto max-w-6xl px-5 pt-20 sm:px-8 sm:pt-28">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-subtle-foreground">Bot directory</p>
        <h1 id="bots-title" className="mt-3 text-[44px] font-semibold leading-[1] text-foreground sm:text-[64px]">
          Meet the bench
        </h1>
        <p className="mt-5 text-[17px] leading-relaxed text-muted-foreground">
          Each bot knows one job well, brings its own computer, and follows the rules you set. Hire one, or the whole team.
        </p>
      </Reveal>

      <div className="mt-10 flex justify-center">
        <fieldset className="flex min-w-0 max-w-full gap-1 overflow-x-auto rounded-full bg-card p-1 ring-1 ring-inset ring-white/10 [scrollbar-width:none]">
          <legend className="sr-only">Filter bots by team</legend>
          {directoryFilters.map((item) => {
            const active = filter === item;
            const count = item === "All" ? bots.length : bots.filter((bot) => bot.role === item).length;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item)}
                className={cn(
                  "relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors",
                  active ? "text-black" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="directory-filter"
                    transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                    className="absolute inset-0 rounded-full bg-white"
                  />
                ) : null}
                <span className="relative">{item}</span>
                <span className={cn("tabular relative text-[11.5px]", active ? "text-black/50" : "text-subtle-foreground")}>{count}</span>
              </button>
            );
          })}
        </fieldset>
      </div>

      <p className="sr-only" role="status">
        Showing {shown.length} {shown.length === 1 ? "bot" : "bots"}
      </p>

      <motion.ul layout={!reduce} className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((bot, index) => (
            <motion.li
              key={bot.slug}
              layout={!reduce}
              initial={{ opacity: 0, scale: reduce ? 1 : 0.94, y: reduce ? 0 : 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: reduce ? 1 : 0.94, transition: { duration: 0.15 } }}
              transition={{ ...SPRING_PANEL, delay: reduce ? 0 : index * 0.03 }}
            >
              <BotCard bot={bot} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </section>
  );
}

function BotCard({ bot }: { bot: Bot }) {
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      href={`/bots/${bot.slug}/`}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-card p-6 ring-1 ring-white/10 transition-colors hover:bg-[#111114] hover:ring-white/20"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-30"
        style={{ background: bot.color }}
      />
      <div className="relative flex items-start justify-between">
        <motion.span
          animate={hovered && !reduce ? { y: -4, rotate: -6, scale: 1.05 } : { y: 0, rotate: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 14 }}
        >
          <BotMascot color={bot.color} size={64} mood={hovered ? "happy" : "idle"} />
        </motion.span>
        <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[12px] text-muted-foreground ring-1 ring-inset ring-white/[0.08]">
          {bot.role}
        </span>
      </div>
      <h2 className="relative mt-6 text-[22px] font-semibold tracking-[-0.02em] text-foreground">{bot.name}</h2>
      <p className="relative mt-1 text-[14.5px] text-muted-foreground">{bot.tagline}</p>
      <ul className="relative mt-5 flex flex-wrap gap-1.5" aria-label="Capabilities">
        {bot.capabilities.map((capability) => (
          <li key={capability} className="rounded-full bg-white/[0.04] px-2.5 py-1 text-[12px] text-foreground/80 ring-1 ring-inset ring-white/[0.06]">
            {capability}
          </li>
        ))}
      </ul>
      <div className="relative mt-auto flex items-center justify-between pt-7">
        <span className="flex -space-x-1.5">
          <span className="sr-only">Works in {bot.tools.map((tool) => tools[tool].name).join(", ")}</span>
          {bot.tools.map((tool) => (
            <ToolTile key={tool} id={tool} size={24} className="ring-2 ring-card" />
          ))}
        </span>
        <span className="inline-flex items-center gap-1 text-[13px] text-muted-foreground transition-colors group-hover:text-foreground">
          Meet {bot.name.split(" ")[0]}
          <motion.span
            animate={{ x: hovered && !reduce ? 3 : 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="inline-flex"
          >
            <ArrowRight size={14} aria-hidden="true" />
          </motion.span>
        </span>
      </div>
    </Link>
  );
}
