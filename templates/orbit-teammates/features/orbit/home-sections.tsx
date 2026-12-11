"use client";

import { Apple, ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useId, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/motion/tabs";
import { EASE_OUT, SPRING_PANEL } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { bots, faqs, getBot, jobPicks, playbooks, roles, type Bot, type Role } from "./data";
import { BotMascot } from "./mascot";
import { PlanCards } from "./pricing";
import { GlowOrb, PressLink, Reveal, SectionHeader, ToolChip } from "./ui";

/* ---------- Job picker ---------- */

export function JobPicker() {
  const [role, setRole] = useState<Role>("Sales");
  const bot = getBot(jobPicks[role]);

  return (
    <section aria-labelledby="jobs-title" className="mx-auto max-w-6xl px-5 pt-32 sm:px-8">
      <SectionHeader
        id="jobs-title"
        eyebrow="Job picker"
        title="Pick a job, meet the bot"
        body="Every bot arrives knowing its job. Here's what each one leaves on your desk before you've had coffee."
      />
      <Reveal className="relative mt-12">
        <GlowOrb color={bot.color} className="left-1/2 top-24 h-72 w-[70%] -translate-x-1/2" />
        <Tabs value={role} onValueChange={(value) => setRole(value as Role)} className="relative">
          <TabsList aria-label="Jobs" className="mx-auto flex ring-1 ring-inset ring-white/10">
            {roles.map((item) => (
              <TabsTrigger key={item} value={item} className="px-4 py-2">
                {item}
              </TabsTrigger>
            ))}
          </TabsList>
          {roles.map((item) => (
            <TabsContent key={item} value={item} className="mt-8 rounded-3xl">
              <JobPanel bot={getBot(jobPicks[item])} />
            </TabsContent>
          ))}
        </Tabs>
      </Reveal>
    </section>
  );
}

function JobPanel({ bot }: { bot: Bot }) {
  const reduce = useReducedMotion();
  return (
    <div className="grid gap-4 rounded-3xl bg-card/80 p-2 ring-1 ring-white/10 backdrop-blur lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col p-6 sm:p-8">
        <motion.div
          initial={{ scale: reduce ? 1 : 0.3, rotate: reduce ? 0 : -30, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 360, damping: 15 }}
          className="relative w-fit"
        >
          <span aria-hidden="true" className="absolute inset-0 rounded-full opacity-40 blur-2xl" style={{ background: bot.color }} />
          <BotMascot color={bot.color} size={96} className="relative" />
        </motion.div>
        <p className="mt-6 text-[13px] font-medium uppercase tracking-[0.12em]" style={{ color: bot.color }}>
          {bot.role}
        </p>
        <h3 className="mt-1 text-[30px] font-semibold tracking-[-0.03em] text-foreground">{bot.name}</h3>
        <p className="mt-2 max-w-md text-[15.5px] leading-relaxed text-muted-foreground">{bot.summary}</p>
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tools">
          {bot.tools.map((tool, index) => (
            <motion.li
              key={tool}
              initial={{ opacity: 0, y: reduce ? 0 : 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : 0.1 + index * 0.05, duration: 0.3, ease: EASE_OUT }}
            >
              <ToolChip id={tool} />
            </motion.li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3 lg:mt-auto lg:pt-8">
          <PressLink href={`/bots/${bot.slug}/`} variant="light">
            Meet {bot.name} <ArrowRight size={15} aria-hidden="true" />
          </PressLink>
        </div>
      </div>
      <div className="flex flex-col gap-3 rounded-[20px] bg-[#09090b] p-5 ring-1 ring-inset ring-white/[0.05] sm:p-6">
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-medium text-foreground">{bot.report.title}</p>
          <p className="tabular text-[12px] text-subtle-foreground">Today, 8:02 AM</p>
        </div>
        <dl className="grid grid-cols-2 gap-2">
          {bot.report.lines.map((line, index) => (
            <motion.div
              key={line.label}
              initial={{ opacity: 0, y: reduce ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRING_PANEL, delay: reduce ? 0 : 0.08 + index * 0.06 }}
              className="rounded-xl bg-white/[0.03] p-3 ring-1 ring-inset ring-white/[0.06]"
            >
              <dt className="text-[12px] text-subtle-foreground">{line.label}</dt>
              <dd className="tabular mt-1 text-[20px] font-semibold tracking-tight text-foreground">{line.value}</dd>
            </motion.div>
          ))}
        </dl>
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT, delay: reduce ? 0 : 0.35 }}
          className="flex gap-2.5 rounded-xl bg-white/[0.03] p-3 ring-1 ring-inset ring-white/[0.06]"
        >
          <BotMascot color={bot.color} size={24} mood="happy" />
          <p className="text-[13px] leading-relaxed text-foreground/85">{bot.report.note}</p>
        </motion.div>
        <div className="mt-1">
          <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-subtle-foreground">Today's schedule</p>
          <ol className="mt-2.5 space-y-2">
            {bot.day.slice(0, 4).map((item, index) => (
              <motion.li
                key={item.time}
                initial={{ opacity: 0, x: reduce ? 0 : -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, ease: EASE_OUT, delay: reduce ? 0 : 0.4 + index * 0.06 }}
                className="flex items-center gap-3 text-[13px]"
              >
                <span className="tabular w-11 shrink-0 text-subtle-foreground">{item.time}</span>
                <span className="size-1.5 shrink-0 rounded-full" style={{ background: index === 0 ? bot.color : "rgb(255 255 255 / 0.2)" }} />
                <span className="truncate text-foreground/85">{item.title}</span>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

/* ---------- Pricing preview ---------- */

export function PricingPreview() {
  return (
    <section aria-labelledby="pricing-preview-title" className="mx-auto max-w-6xl px-5 pt-32 sm:px-8">
      <SectionHeader
        id="pricing-preview-title"
        eyebrow="Pricing"
        title="Cheaper than a contractor. Faster too."
        body="Start with one bot for free. Add more when the work proves it."
      />
      <div className="mt-12">
        <PlanCards billing="monthly" compact />
      </div>
      <Reveal className="mt-8 text-center">
        <Link href="/pricing/#compare" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          Compare every feature <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </Reveal>
    </section>
  );
}

/* ---------- Playbooks ---------- */

export function Playbooks() {
  const reduce = useReducedMotion();
  return (
    <section aria-labelledby="playbooks-title" className="mx-auto max-w-6xl px-5 pt-32 sm:px-8">
      <SectionHeader
        id="playbooks-title"
        eyebrow="Playbooks"
        title="Bots work better in pairs"
        body="Start from a playbook your team can run this week."
      />
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {playbooks.map((playbook, index) => (
          <Reveal key={playbook.title} delay={index * 0.06} className="h-full">
            <motion.article
              whileHover="hover"
              className="flex h-full flex-col rounded-3xl bg-card p-6 ring-1 ring-white/10 transition-colors hover:bg-[#111114]"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[12px] text-muted-foreground ring-1 ring-inset ring-white/[0.08]">
                  {playbook.team}
                </span>
                <div className="flex -space-x-2.5">
                  {playbook.bots.map((slug, botIndex) => {
                    const bot = getBot(slug);
                    return (
                      <motion.span
                        key={slug}
                        variants={{ hover: reduce ? {} : { y: -5, rotate: botIndex === 0 ? -8 : 8 } }}
                        transition={{ type: "spring", stiffness: 400, damping: 14, delay: botIndex * 0.04 }}
                        className="rounded-full ring-4 ring-card"
                      >
                        <BotMascot color={bot.color} size={34} label={bot.name} />
                      </motion.span>
                    );
                  })}
                </div>
              </div>
              <h3 className="mt-6 text-[20px] font-semibold tracking-[-0.02em] text-foreground">{playbook.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">{playbook.body}</p>
              <ol className="mt-6 space-y-2.5 border-t border-white/[0.06] pt-5">
                {playbook.steps.map((step, stepIndex) => (
                  <li key={step} className="flex items-center gap-3 text-[13.5px] text-foreground/85">
                    <span className="tabular inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[11px] text-muted-foreground">
                      {stepIndex + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </motion.article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const reduce = useReducedMotion();
  const baseId = useId();

  return (
    <section aria-labelledby="faq-title" className="mx-auto max-w-3xl px-5 pt-32 sm:px-8">
      <SectionHeader id="faq-title" eyebrow="FAQ" title="Questions, answered" />
      <Reveal className="mt-12">
        <ul className="divide-y divide-white/[0.07] rounded-3xl bg-card px-2 ring-1 ring-white/10">
          {faqs.map((faq, index) => {
            const expanded = open === index;
            const panelId = `${baseId}-panel-${index}`;
            const buttonId = `${baseId}-button-${index}`;
            return (
              <li key={faq.q}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => setOpen(expanded ? null : index)}
                    className="flex w-full items-center justify-between gap-4 rounded-2xl px-4 py-5 text-left text-[16px] font-medium text-foreground"
                  >
                    {faq.q}
                    <motion.span
                      animate={{ rotate: expanded ? 45 : 0 }}
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 25 }}
                      className={cn(
                        "inline-flex size-7 shrink-0 items-center justify-center rounded-full ring-1 ring-inset transition-colors",
                        expanded ? "bg-white text-black ring-white" : "text-muted-foreground ring-white/15",
                      )}
                    >
                      <Plus size={15} aria-hidden="true" />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {expanded ? (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0, transition: { duration: reduce ? 0 : 0.18, ease: EASE_OUT } }}
                      transition={reduce ? { duration: 0 } : { height: SPRING_PANEL, opacity: { duration: 0.25 } }}
                      className="overflow-hidden"
                    >
                      <p className="px-4 pb-5 text-[15px] leading-relaxed text-muted-foreground">{faq.a}</p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </section>
  );
}

/* ---------- Bottom CTA ---------- */

export function BottomCta() {
  const reduce = useReducedMotion();
  return (
    <section aria-labelledby="cta-title" className="mx-auto max-w-6xl px-5 pt-32 sm:px-8">
      <div className="relative overflow-hidden rounded-[32px] bg-card px-6 py-16 text-center ring-1 ring-white/10 sm:py-24">
        <div aria-hidden="true" className="orbit-grid pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-64 w-[60%] -translate-x-1/2 rounded-full bg-white/10 blur-[100px]" />
        <ul className="relative flex items-end justify-center gap-1 sm:gap-3" aria-label="The Orbit bots">
          {bots.map((bot, index) => (
            <motion.li
              key={bot.slug}
              initial={{ opacity: 0, y: reduce ? 0 : 40, scale: reduce ? 1 : 0.6 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ type: "spring", stiffness: 380, damping: 14, delay: reduce ? 0 : index * 0.07 }}
              whileHover={reduce ? undefined : { y: -10, rotate: index % 2 ? 8 : -8 }}
            >
              <Link href={`/bots/${bot.slug}/`} aria-label={bot.name} className="block rounded-full">
                <BotMascot color={bot.color} size={index === 3 ? 72 : index % 2 ? 48 : 56} />
              </Link>
            </motion.li>
          ))}
        </ul>
        <h2 id="cta-title" className="relative mt-10 text-[40px] font-semibold leading-[1] text-foreground sm:text-[64px]">
          Your team just got bigger
        </h2>
        <p className="relative mx-auto mt-5 max-w-md text-[16px] leading-relaxed text-muted-foreground sm:text-[17px]">
          Download Orbit, hire your first bot, and hand it something real before lunch.
        </p>
        <div className="relative mt-9 flex flex-wrap justify-center gap-3">
          <PressLink href="/download/#macos" size="lg">
            <Apple size={17} aria-hidden="true" /> Download for Mac
          </PressLink>
          <PressLink href="/pricing/#sales" size="lg" variant="dark">
            Talk to sales
          </PressLink>
        </div>
      </div>
    </section>
  );
}
