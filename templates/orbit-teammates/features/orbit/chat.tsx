"use client";

import { ArrowUp, Check, CircleCheck, LoaderCircle } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { EASE_OUT, SPRING_PANEL, SPRING_SWAP } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { tools, type Bot, type ChatStep } from "./data";
import { BotMascot } from "./mascot";
import { ToolTile } from "./ui";

export type PlaybackState = { step: number; chars: number };

/** Characters revealed per tick and the tick length for typed and streamed text. */
const TYPE = { user: { chars: 1, ms: 30, settle: 360 }, bot: { chars: 3, ms: 22, settle: 520 } } as const;
const TOOL_MS = 1100;
const TASK_MS = 700;
const START_MS = 600;

/**
 * Plays a scripted conversation: user lines type into the composer, bot lines
 * stream into the thread, tools spin then resolve. Paused while `active` is
 * false. Reduced motion shows the finished conversation at once.
 */
export function useChatPlayback(steps: ChatStep[], active: boolean, start = 0) {
  const reduce = useReducedMotion();
  const [state, setState] = useState<PlaybackState>({ step: start, chars: 0 });

  useEffect(() => {
    if (!active || reduce) return;
    const current = steps[state.step];
    if (!current) return;
    let delay: number;
    let next: PlaybackState;
    if (current.kind === "user" || current.kind === "bot") {
      const pace = TYPE[current.kind];
      if (state.chars < current.text.length) {
        delay = state.step === start && state.chars === 0 ? START_MS : pace.ms;
        next = { step: state.step, chars: Math.min(current.text.length, state.chars + pace.chars) };
      } else {
        delay = pace.settle;
        next = { step: state.step + 1, chars: 0 };
      }
    } else {
      delay = current.kind === "tool" ? TOOL_MS : TASK_MS;
      next = { step: state.step + 1, chars: 0 };
    }
    const timer = setTimeout(() => setState(next), delay);
    return () => clearTimeout(timer);
  }, [state, steps, active, reduce, start]);

  const view = reduce ? { step: steps.length, chars: 0 } : state;
  return { ...view, done: view.step >= steps.length };
}

/** Text currently typed into the composer, if the playing step is a user line. */
export function composerText(steps: ChatStep[], playback: PlaybackState) {
  const current = steps[playback.step];
  return current?.kind === "user" ? current.text.slice(0, playback.chars) : "";
}

export function ChatThread({
  bot,
  steps,
  playback,
  className,
}: {
  bot: Bot;
  steps: ChatStep[];
  playback: PlaybackState;
  className?: string;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // Follow the newest line inside the pane without scrolling the page.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    void playback.step;
    void playback.chars;
    el.scrollTop = el.scrollHeight;
  }, [playback.step, playback.chars]);

  const visible = steps.slice(0, Math.min(steps.length, playback.step + 1));

  return (
    <div ref={scrollRef} className={cn("orbit-scroll overflow-y-auto", className)}>
      <ol className="flex flex-col gap-3 p-4 sm:p-5">
        <AnimatePresence initial={false}>
          {visible.map((item, index) => {
            const playing = index === playback.step;
            if (item.kind === "user" && playing) return null;
            if (item.kind === "bot" && playing && playback.chars === 0) return null;
            return (
              <motion.li
                // biome-ignore lint/suspicious/noArrayIndexKey: scripted steps only ever append, so position is identity.
                key={index}
                layout={reduce ? false : "position"}
                initial={{ opacity: 0, y: reduce ? 0 : 10, scale: reduce ? 1 : 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ ...SPRING_PANEL, opacity: { duration: 0.2, ease: EASE_OUT } }}
                className={cn("flex", item.kind === "user" ? "justify-end" : "justify-start")}
              >
                <StepView bot={bot} item={item} playing={playing} chars={playback.chars} />
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </div>
  );
}

function StepView({ bot, item, playing, chars }: { bot: Bot; item: ChatStep; playing: boolean; chars: number }) {
  if (item.kind === "user") {
    return (
      <p className="max-w-[85%] rounded-2xl rounded-br-md bg-white px-3.5 py-2 text-[13.5px] leading-snug text-black">
        {item.text}
      </p>
    );
  }
  if (item.kind === "bot") {
    const text = playing ? item.text.slice(0, chars) : item.text;
    return (
      <div className="flex max-w-[92%] gap-2.5">
        <BotMascot color={bot.color} size={24} className="mt-0.5" />
        <p className="text-[13.5px] leading-relaxed text-foreground/90">
          {text}
          {playing ? (
            <motion.span
              aria-hidden="true"
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="ml-0.5 inline-block h-3.5 w-[7px] translate-y-0.5 rounded-[2px] bg-white/80"
            />
          ) : null}
        </p>
      </div>
    );
  }
  if (item.kind === "tool") return <ToolBadge tool={item.tool} action={item.action} running={playing} />;
  return <TaskCard bot={bot} task={item} />;
}

export function ToolBadge({ tool, action, running }: { tool: keyof typeof tools; action: string; running: boolean }) {
  return (
    <span className="ml-8 inline-flex max-w-[90%] items-center gap-2 rounded-full bg-white/[0.04] py-1 pl-1 pr-3 text-[12.5px] text-muted-foreground ring-1 ring-inset ring-white/[0.08]">
      <ToolTile id={tool} size={20} />
      <span className="truncate">
        <span className="text-foreground/80">{tools[tool].name}</span> · {action}
      </span>
      <span className="relative inline-flex size-3.5 items-center justify-center">
        <AnimatePresence mode="popLayout" initial={false}>
          {running ? (
            <motion.span key="run" exit={{ opacity: 0, scale: 0.5 }} className="inline-flex">
              <LoaderCircle size={14} className="animate-spin motion-reduce:animate-none" aria-label="Running" />
            </motion.span>
          ) : (
            <motion.span
              key="done"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={SPRING_SWAP}
              className="inline-flex text-success"
            >
              <Check size={14} strokeWidth={2.5} aria-label="Done" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </span>
  );
}

export function TaskCard({ bot, task }: { bot: Bot; task: Extract<ChatStep, { kind: "task" }> }) {
  return (
    <div className="ml-8 w-full max-w-[340px] overflow-hidden rounded-xl bg-elevated ring-1 ring-inset ring-white/10">
      <div className="flex items-center gap-2.5 px-3.5 pt-3">
        <span className="inline-flex size-5 items-center justify-center rounded-full" style={{ background: bot.color }}>
          <CircleCheck size={13} className="text-black" strokeWidth={2.5} aria-hidden="true" />
        </span>
        <p className="text-[13.5px] font-medium text-foreground">{task.title}</p>
      </div>
      <p className="px-3.5 pl-[44px] text-[12px] text-subtle-foreground">{task.detail}</p>
      <dl className="mt-3 grid border-t border-white/[0.06]" style={{ gridTemplateColumns: `repeat(${task.stats.length}, minmax(0, 1fr))` }}>
        {task.stats.map((stat) => (
          <div key={stat.label} className="border-r border-white/[0.06] px-3.5 py-2.5 last:border-r-0">
            <dt className="text-[11px] text-subtle-foreground">{stat.label}</dt>
            <dd className="tabular mt-0.5 text-[13px] font-medium text-foreground">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Composer({ bot, text, className }: { bot: Bot; text: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 rounded-2xl bg-elevated px-3.5 py-2.5 ring-1 ring-inset ring-white/10", className)}>
      <p className={cn("min-w-0 flex-1 truncate text-[13.5px]", text ? "text-foreground" : "text-subtle-foreground")}>
        {text || `Message ${bot.name}…`}
        {text ? <span aria-hidden="true" className="ml-px inline-block h-4 w-px translate-y-[3px] bg-white" /> : null}
      </p>
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-7 items-center justify-center rounded-full transition-colors",
          text ? "bg-white text-black" : "bg-white/10 text-subtle-foreground",
        )}
      >
        <ArrowUp size={15} strokeWidth={2.5} />
      </span>
    </div>
  );
}
