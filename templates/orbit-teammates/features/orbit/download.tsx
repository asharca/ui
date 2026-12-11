"use client";

import { Apple, ChevronDown, Download, Info, Monitor, Terminal } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useState, type ReactNode } from "react";
import { EASE_OUT, SPRING_PANEL } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { bots, platforms, releases, setupSteps, site, type Platform } from "./data";
import { BotMascot } from "./mascot";
import { PressButton, Reveal, SectionHeader } from "./ui";

const OS_ICON = { macos: Apple, windows: Monitor, linux: Terminal } as const;

/** Best guess at the visitor's installer. Intel Macs can't be told apart reliably, so Macs get Apple Silicon. */
function detectPlatform(): Platform["id"] {
  const agent = navigator.userAgent;
  if (/Windows/i.test(agent)) return "windows";
  if (/Linux/i.test(agent) && !/Android/i.test(agent)) return "linux";
  return "mac-arm";
}

export function DownloadPage() {
  const [recommended, setRecommended] = useState<Platform["id"]>("mac-arm");
  useEffect(() => setRecommended(detectPlatform()), []);
  const primary = platforms.find((platform) => platform.id === recommended) ?? platforms[0];

  return (
    <>
      <DownloadHero primary={primary} />
      <section aria-labelledby="platforms-title" className="mx-auto max-w-6xl px-5 pt-20 sm:px-8">
        <h2 id="platforms-title" className="sr-only">
          All platforms
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {platforms.map((platform, index) => (
            <Reveal key={platform.id} delay={index * 0.05} className="h-full">
              <PlatformCard platform={platform} recommended={platform.id === recommended} />
            </Reveal>
          ))}
        </div>
      </section>
      <Setup />
      <Releases />
    </>
  );
}

function DownloadHero({ primary }: { primary: Platform }) {
  const reduce = useReducedMotion();
  const Icon = OS_ICON[primary.os];
  return (
    <section aria-labelledby="download-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="orbit-grid pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-6xl px-5 pt-20 text-center sm:px-8 sm:pt-28">
        <div className="relative mx-auto flex h-28 w-64 items-end justify-center" aria-hidden="true">
          {bots.slice(0, 5).map((bot, index) => {
            const offset = index - 2;
            return (
              <motion.span
                key={bot.slug}
                className="absolute bottom-0"
                style={{ left: `calc(50% + ${offset * 44}px - 26px)` }}
                initial={{ y: reduce ? 0 : 60, opacity: 0 }}
                animate={reduce ? { y: 0, opacity: 1 } : { y: [60, -Math.abs(offset) * 4 - 14, -Math.abs(offset) * 4], opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.1 + Math.abs(offset) * 0.08, ease: EASE_OUT }}
              >
                <BotMascot color={bot.color} size={offset === 0 ? 60 : 52} mood={offset === 0 ? "happy" : "idle"} />
              </motion.span>
            );
          })}
        </div>
        <h1 id="download-title" className="mt-10 text-[44px] font-semibold leading-[1] text-foreground sm:text-[68px]">
          Download Orbit
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-[17px] leading-relaxed text-muted-foreground">
          One app for every bot on your team. Hire, review and approve from your desktop.
        </p>
        <div className="mt-9 flex flex-col items-center gap-3">
          <InstallerAction platform={primary} size="lg" label={`Download for ${primary.name}`} icon={<Icon size={17} aria-hidden="true" />} />
          <p className="tabular text-[13px] text-subtle-foreground">
            Version {site.version} · {primary.detail} · {primary.size}
          </p>
        </div>
      </div>
    </section>
  );
}

function PlatformCard({ platform, recommended }: { platform: Platform; recommended: boolean }) {
  const Icon = OS_ICON[platform.os];
  const anchor = platform.id === "mac-arm" ? "macos" : platform.id === "mac-intel" ? undefined : platform.id;
  return (
    <article
      id={anchor}
      className={cn(
        "relative flex h-full flex-col rounded-3xl p-6 ring-1 transition-colors",
        recommended ? "bg-[#111114] ring-white/30" : "bg-card ring-white/10",
      )}
    >
      <div className="flex items-start justify-between">
        <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-white/[0.06] text-foreground ring-1 ring-inset ring-white/10">
          <Icon size={20} aria-hidden="true" />
        </span>
        {recommended ? (
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={SPRING_PANEL}
            className="rounded-full bg-white px-2.5 py-0.5 text-[11.5px] font-medium text-black"
          >
            For this device
          </motion.span>
        ) : null}
      </div>
      <h3 className="mt-5 text-[19px] font-semibold tracking-[-0.02em] text-foreground">{platform.name}</h3>
      <p className="text-[14px] text-muted-foreground">{platform.detail}</p>
      <dl className="mt-5 space-y-1.5 border-t border-white/[0.06] pt-4 text-[13px]">
        <div className="flex justify-between gap-3">
          <dt className="text-subtle-foreground">File</dt>
          <dd className="truncate font-mono text-[12px] text-foreground/80">{platform.file}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-subtle-foreground">Size</dt>
          <dd className="tabular text-foreground/80">{platform.size}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="shrink-0 text-subtle-foreground">Needs</dt>
          <dd className="text-right text-foreground/80">{platform.requirement}</dd>
        </div>
      </dl>
      <div className="mt-auto pt-6">
        <InstallerAction platform={platform} label="Download" variant={recommended ? "light" : "dark"} block icon={<Download size={15} aria-hidden="true" />} />
      </div>
    </article>
  );
}

/**
 * Links to the installer when `href` is set in data.ts. Without one, the
 * button says so instead of pretending a download started.
 */
function InstallerAction({
  platform,
  label,
  icon,
  size = "md",
  variant = "light",
  block = false,
}: {
  platform: Platform;
  label: string;
  icon: ReactNode;
  size?: "md" | "lg";
  variant?: "light" | "dark";
  block?: boolean;
}) {
  const reduce = useReducedMotion();
  const noteId = useId();
  const [noted, setNoted] = useState(false);
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors",
    size === "lg" ? "h-12 px-6 text-[15px]" : "h-10 px-5 text-sm",
    variant === "light" ? "bg-white text-black hover:bg-white/90" : "bg-elevated text-foreground ring-1 ring-inset ring-white/10 hover:bg-[#1d1d20]",
    block && "w-full",
  );

  if (platform.href) {
    return (
      <motion.a href={platform.href} download={platform.file} whileTap={reduce ? undefined : { scale: 0.96 }} className={classes}>
        {icon}
        {label}
      </motion.a>
    );
  }

  return (
    <div className={cn("relative", block && "w-full")}>
      <PressButton
        size={size}
        variant={variant}
        aria-describedby={noted ? noteId : undefined}
        aria-expanded={noted}
        onClick={() => setNoted((value) => !value)}
        className={cn(block && "w-full")}
      >
        {icon}
        {label}
      </PressButton>
      <AnimatePresence initial={false}>
        {noted ? (
          <motion.p
            id={noteId}
            role="status"
            initial={{ opacity: 0, y: reduce ? 0 : -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, height: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="overflow-hidden text-left"
          >
            <span className="mt-2.5 flex gap-2 rounded-xl bg-white/[0.04] p-3 text-[12.5px] leading-relaxed text-muted-foreground ring-1 ring-inset ring-white/[0.08]">
              <Info size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
              <span>
                No installer is attached to this template yet. Add your release URL as <code className="font-mono text-foreground/80">href</code> for{" "}
                <code className="font-mono text-foreground/80">{platform.id}</code> in <code className="font-mono text-foreground/80">features/orbit/data.ts</code>.
              </span>
            </span>
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Setup() {
  const reduce = useReducedMotion();
  return (
    <section id="setup" aria-labelledby="setup-title" className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
      <SectionHeader id="setup-title" eyebrow="Quick setup" title="From download to done in four steps" />
      <ol className="relative mt-12 grid gap-4 md:grid-cols-4">
        {setupSteps.map((step, index) => (
          <motion.li
            key={step.id}
            id={step.id}
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 0.5, ease: EASE_OUT, delay: index * 0.08 }}
            className="relative rounded-3xl bg-card p-6 ring-1 ring-white/10 target:ring-white/40"
          >
            <span className="tabular inline-flex size-8 items-center justify-center rounded-full bg-white text-[13px] font-semibold text-black">
              {index + 1}
            </span>
            <h3 className="mt-5 text-[17px] font-medium text-foreground">{step.title}</h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{step.body}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

function Releases() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(releases[0].version);
  const baseId = useId();

  return (
    <section id="releases" aria-labelledby="releases-title" className="mx-auto max-w-3xl px-5 pt-28 sm:px-8">
      <SectionHeader id="releases-title" eyebrow="Release notes" title="What's new" />
      <Reveal className="mt-12">
        <ol className="space-y-3">
          {releases.map((release, index) => {
            const expanded = open === release.version;
            const panelId = `${baseId}-${index}`;
            return (
              <li key={release.version} className="overflow-hidden rounded-3xl bg-card ring-1 ring-white/10">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => setOpen(expanded ? "" : release.version)}
                  className="flex w-full items-center gap-4 px-6 py-5 text-left"
                >
                  <span className="tabular rounded-full bg-white/[0.06] px-2.5 py-1 font-mono text-[12px] text-foreground ring-1 ring-inset ring-white/10">
                    v{release.version}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-medium text-foreground">{release.title}</span>
                    <span className="block text-[12.5px] text-subtle-foreground">{release.date}</span>
                  </span>
                  {index === 0 ? <span className="hidden rounded-full bg-emerald-400/10 px-2 py-0.5 text-[11.5px] text-success ring-1 ring-inset ring-emerald-400/20 sm:inline">Latest</span> : null}
                  <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={reduce ? { duration: 0 } : SPRING_PANEL} className="text-subtle-foreground">
                    <ChevronDown size={18} aria-hidden="true" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {expanded ? (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0, transition: { duration: reduce ? 0 : 0.18 } }}
                      transition={reduce ? { duration: 0 } : { height: SPRING_PANEL, opacity: { duration: 0.25 } }}
                      className="overflow-hidden"
                    >
                      <ul className="space-y-2 border-t border-white/[0.06] px-6 py-5">
                        {release.notes.map((note) => (
                          <li key={note} className="flex items-start gap-3 text-[14.5px] text-foreground/85">
                            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-white/40" />
                            {note}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
      </Reveal>
    </section>
  );
}
