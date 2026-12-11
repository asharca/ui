"use client";

import { ArrowLeft, ArrowRight, Ban, Eye, PenLine, ShieldCheck, UserCheck } from "lucide-react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import Link from "next/link";
import { useRef, useState, type PointerEvent } from "react";
import { useHoverCapable } from "@/lib/hooks/use-hover-capable";
import { EASE_OUT } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { ChatThread, Composer, composerText, useChatPlayback } from "./chat";
import { bots, getBot, tools, type Bot, type ChatStep, type PermissionLevel } from "./data";
import { BotMascot } from "./mascot";
import { PressLink, Reveal, ToolTile } from "./ui";

export const permissionMeta: Record<PermissionLevel, { label: string; className: string; icon: typeof Eye }> = {
  write: { label: "Can act", className: "text-success bg-emerald-400/10 ring-emerald-400/20", icon: PenLine },
  read: { label: "Read only", className: "text-sky-300 bg-sky-400/10 ring-sky-400/20", icon: Eye },
  approval: { label: "Needs approval", className: "text-amber-300 bg-amber-400/10 ring-amber-400/20", icon: UserCheck },
  blocked: { label: "Blocked", className: "text-rose-300 bg-rose-400/10 ring-rose-400/20", icon: Ban },
};

export function BotProfile({ slug }: { slug: string }) {
  const bot = getBot(slug);
  return (
    <>
      <ProfileHero bot={bot} />
      <TypicalDay bot={bot} />
      <section aria-label={`How ${bot.name} works`} className="mx-auto grid max-w-6xl gap-4 px-5 pt-24 sm:px-8 lg:grid-cols-2">
        <Rules bot={bot} />
        <Tools bot={bot} />
      </section>
      <SampleChat bot={bot} />
      <OtherBots current={bot.slug} />
    </>
  );
}

function ProfileHero({ bot }: { bot: Bot }) {
  const reduce = useReducedMotion();
  const canHover = useHoverCapable();
  const [look, setLook] = useState(0);
  const [happy, setHappy] = useState(false);

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!canHover) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setLook(((event.clientX - rect.left) / rect.width - 0.5) * 2);
  };

  return (
    <section
      aria-labelledby="bot-title"
      onPointerMove={onPointerMove}
      onPointerLeave={() => setLook(0)}
      className="relative overflow-hidden"
    >
      <div aria-hidden="true" className="orbit-grid pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-10 h-72 w-[min(720px,90%)] -translate-x-1/2 rounded-full opacity-25 blur-[110px]"
        style={{ background: bot.color }}
      />
      <div className="relative mx-auto max-w-6xl px-5 pt-10 sm:px-8">
        <Link href="/bots/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={15} aria-hidden="true" /> All bots
        </Link>
        <div className="flex flex-col items-center pt-10 text-center sm:pt-14">
          <motion.button
            type="button"
            aria-label={`Say hi to ${bot.name}`}
            aria-pressed={happy}
            onClick={() => setHappy((value) => !value)}
            initial={{ scale: reduce ? 1 : 0.4, rotate: reduce ? 0 : -30, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            whileHover={reduce ? undefined : { scale: 1.05 }}
            whileTap={reduce ? undefined : { scale: 0.92 }}
            transition={{ type: "spring", stiffness: 340, damping: 14 }}
            className="relative rounded-full"
          >
            <BotMascot color={bot.color} size={148} look={look} mood={happy ? "happy" : "idle"} />
          </motion.button>
          <p className="mt-8 inline-flex items-center gap-2 rounded-full bg-white/[0.05] px-3 py-1 text-[13px] text-muted-foreground ring-1 ring-inset ring-white/10">
            <span className="size-1.5 rounded-full" style={{ background: bot.color }} />
            {bot.role} bot
          </p>
          <h1 id="bot-title" className="mt-4 text-[48px] font-semibold leading-[1] text-foreground sm:text-[72px]">
            {bot.name}
          </h1>
          <p className="mt-4 max-w-xl text-[18px] leading-relaxed text-muted-foreground sm:text-[20px]">{bot.tagline}</p>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-subtle-foreground">{bot.summary}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <PressLink href="/pricing/" size="lg">
              Hire {bot.name}
            </PressLink>
            <PressLink href="#sample-chat" size="lg" variant="dark">
              Try a sample chat
            </PressLink>
          </div>
        </div>
        <dl className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/[0.07] ring-1 ring-white/10 sm:grid-cols-4">
          {bot.report.lines.map((line) => (
            <div key={line.label} className="bg-card px-5 py-4">
              <dt className="text-[12.5px] text-subtle-foreground">{line.label}</dt>
              <dd className="tabular mt-1 text-[22px] font-semibold tracking-tight text-foreground">{line.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-center text-[12.5px] text-subtle-foreground">From {bot.name}'s last {bot.report.title.toLowerCase()}</p>
      </div>
    </section>
  );
}

function TypicalDay({ bot }: { bot: Bot }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });

  return (
    <section aria-labelledby="day-title" className="mx-auto max-w-3xl px-5 pt-28 sm:px-8">
      <Reveal className="text-center">
        <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-subtle-foreground">A typical day</p>
        <h2 id="day-title" className="mt-3 text-[32px] font-semibold leading-[1.05] text-foreground sm:text-[44px]">
          What {bot.name} does while you work
        </h2>
      </Reveal>
      <div className="relative mt-14">
        <span aria-hidden="true" className="absolute bottom-2 left-[13px] top-2 w-px bg-white/10 sm:left-[111px]" />
        <motion.span
          aria-hidden="true"
          style={{ scaleY: reduce ? 1 : progress, background: bot.color }}
          className="absolute bottom-2 left-[13px] top-2 w-px origin-top sm:left-[111px]"
        />
        <ol ref={ref} className="relative space-y-8 pl-10 sm:pl-0">
        {bot.day.map((item, index) => (
          <motion.li
            key={item.time}
            initial={{ opacity: 0, y: reduce ? 0 : 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 0.5, ease: EASE_OUT, delay: index * 0.03 }}
            className="relative grid gap-1 sm:grid-cols-[88px_1fr] sm:gap-12"
          >
              <span className="tabular text-[14px] font-medium text-subtle-foreground sm:pt-0.5 sm:text-right">{item.time}</span>
              <span
                aria-hidden="true"
                className="absolute -left-[33px] top-1.5 size-3 rounded-full ring-4 ring-black sm:left-[105px]"
                style={{ background: bot.color }}
              />
              <div>
                <h3 className="text-[17px] font-medium text-foreground">{item.title}</h3>
                <p className="mt-1 text-[14.5px] leading-relaxed text-muted-foreground">{item.detail}</p>
              </div>
          </motion.li>
        ))}
        </ol>
      </div>
    </section>
  );
}

function Rules({ bot }: { bot: Bot }) {
  const reduce = useReducedMotion();
  return (
    <Reveal className="h-full">
      <div className="h-full rounded-3xl bg-card p-6 ring-1 ring-white/10 sm:p-8">
        <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-foreground">Rules it follows</h2>
        <p className="mt-1.5 text-[14.5px] text-muted-foreground">Set by you, enforced on every run. Edit them any time.</p>
        <ul className="mt-6 space-y-2.5">
          {bot.rules.map((rule, index) => (
            <motion.li
              key={rule}
              initial={{ opacity: 0, x: reduce ? 0 : -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.07, duration: 0.4, ease: EASE_OUT }}
              className="flex items-start gap-3 rounded-2xl bg-white/[0.03] p-3.5 text-[14.5px] text-foreground/90 ring-1 ring-inset ring-white/[0.06]"
            >
              <ShieldCheck size={17} aria-hidden="true" className="mt-0.5 shrink-0" style={{ color: bot.color }} />
              {rule}
            </motion.li>
          ))}
        </ul>
      </div>
    </Reveal>
  );
}

function Tools({ bot }: { bot: Bot }) {
  return (
    <Reveal className="h-full" delay={0.06}>
      <div className="h-full rounded-3xl bg-card p-6 ring-1 ring-white/10 sm:p-8">
        <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-foreground">Connected tools</h2>
        <p className="mt-1.5 text-[14.5px] text-muted-foreground">It signs in like a person, with only the access you grant.</p>
        <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
          {bot.tools.map((tool) => {
            const permission = bot.permissions.find((item) => item.tool === tool);
            const meta = permissionMeta[permission?.level ?? "write"];
            return (
              <li key={tool} className="flex items-center gap-3 rounded-2xl bg-white/[0.03] p-3 ring-1 ring-inset ring-white/[0.06]">
                <ToolTile id={tool} size={34} />
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-foreground">{tools[tool].name}</p>
                  <p className={cn("mt-1 inline-flex items-center gap-1 rounded-full px-1.5 py-px text-[11px] ring-1 ring-inset", meta.className)}>
                    <meta.icon size={11} aria-hidden="true" />
                    {permission ? meta.label : "Connected"}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        <Link href="/security/#boundaries" className="mt-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          How permission boundaries work <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </Reveal>
  );
}

function SampleChat({ bot }: { bot: Bot }) {
  const reduce = useReducedMotion();
  const [selected, setSelected] = useState<number | null>(null);
  const intro: ChatStep = { kind: "bot", text: `Hi, I'm ${bot.name}. Pick a question below and watch me work.` };
  const steps: ChatStep[] =
    selected === null ? [intro] : [intro, { kind: "user", text: bot.samples[selected].prompt }, ...bot.samples[selected].reply];

  return (
    <section id="sample-chat" aria-labelledby="sample-title" className="mx-auto max-w-3xl px-5 pt-28 sm:px-8">
      <Reveal className="text-center">
        <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-subtle-foreground">Sample chat</p>
        <h2 id="sample-title" className="mt-3 text-[32px] font-semibold leading-[1.05] text-foreground sm:text-[44px]">
          Ask {bot.name} something
        </h2>
      </Reveal>
      <Reveal className="mt-10">
        <div className="overflow-hidden rounded-3xl bg-card ring-1 ring-white/10">
          <div className="flex items-center gap-3 border-b border-white/[0.06] px-5 py-3.5">
            <BotMascot color={bot.color} size={30} />
            <p className="text-[14px] font-medium text-foreground">{bot.name}</p>
            <span className="ml-auto rounded-full bg-white/[0.05] px-2.5 py-1 text-[11.5px] text-subtle-foreground ring-1 ring-inset ring-white/[0.06]">
              Sample data
            </span>
          </div>
          <SampleConversation key={selected ?? "intro"} bot={bot} steps={steps} />
          <div className="border-t border-white/[0.06] p-4">
            <fieldset className="min-w-0">
              <legend className="mb-2.5 text-[12px] text-subtle-foreground">Suggested questions</legend>
              <div className="flex flex-wrap gap-2">
              {bot.samples.map((sample, index) => (
                <motion.button
                  key={sample.prompt}
                  type="button"
                  aria-pressed={selected === index}
                  whileTap={reduce ? undefined : { scale: 0.96 }}
                  onClick={() => setSelected(index)}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-[13px] ring-1 ring-inset transition-colors",
                    selected === index
                      ? "bg-white text-black ring-white"
                      : "bg-white/[0.04] text-foreground/85 ring-white/10 hover:bg-white/[0.08]",
                  )}
                >
                  {sample.prompt}
                </motion.button>
              ))}
              </div>
            </fieldset>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function SampleConversation({ bot, steps }: { bot: Bot; steps: ChatStep[] }) {
  const playback = useChatPlayback(steps, true, 1);
  return (
    <>
      <ChatThread bot={bot} steps={steps} playback={playback} className="h-[380px]" />
      <div className="px-4 pb-4">
        <Composer bot={bot} text={composerText(steps, playback)} />
      </div>
    </>
  );
}

function OtherBots({ current }: { current: string }) {
  const others = bots.filter((bot) => bot.slug !== current);
  const reduce = useReducedMotion();
  return (
    <section aria-labelledby="others-title" className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
      <Reveal>
        <h2 id="others-title" className="text-[24px] font-semibold tracking-[-0.02em] text-foreground">
          More of the team
        </h2>
      </Reveal>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {others.map((bot, index) => (
          <motion.li
            key={bot.slug}
            initial={{ opacity: 0, y: reduce ? 0 : 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease: EASE_OUT, delay: index * 0.04 }}
          >
              <Link
                href={`/bots/${bot.slug}/`}
                className="group flex flex-col items-center gap-3 rounded-2xl bg-card px-3 py-5 text-center ring-1 ring-white/10 transition-colors hover:bg-[#111114] hover:ring-white/20"
              >
                <span className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-6deg] motion-reduce:transform-none">
                  <BotMascot color={bot.color} size={44} />
                </span>
                <span>
                  <span className="block text-[14px] font-medium text-foreground">{bot.name}</span>
                  <span className="block text-[12px] text-subtle-foreground">{bot.role}</span>
                </span>
              </Link>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
