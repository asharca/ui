"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { EASE_OUT, SPRING_PRESS } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { tools, type ToolId } from "./data";

const MotionLink = motion.create(Link);

const pillStyles = {
  light: "bg-white text-black hover:bg-white/90",
  dark: "bg-elevated text-foreground ring-1 ring-inset ring-white/10 hover:bg-[#1d1d20]",
} as const;

/** Site CTA link with spring press feedback. */
export function PressLink({
  href,
  variant = "light",
  size = "md",
  className,
  children,
}: {
  href: string;
  variant?: keyof typeof pillStyles;
  size?: "sm" | "md" | "lg";
  className?: string;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <MotionLink
      href={href}
      whileTap={reduce ? undefined : { scale: 0.96 }}
      transition={SPRING_PRESS}
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-colors",
        size === "sm" && "h-8 px-3.5 text-[13px]",
        size === "md" && "h-10 px-5 text-sm",
        size === "lg" && "h-12 px-6 text-[15px]",
        pillStyles[variant],
        className,
      )}
    >
      {children}
    </MotionLink>
  );
}

/** Pressable button with the same feel as PressLink. */
export function PressButton({
  variant = "light",
  size = "md",
  type = "button",
  className,
  children,
  ...props
}: {
  variant?: keyof typeof pillStyles;
  size?: "sm" | "md" | "lg";
  type?: "button" | "submit";
} & Omit<ComponentProps<typeof motion.button>, "type">) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      type={type}
      whileTap={reduce ? undefined : { scale: 0.96 }}
      transition={SPRING_PRESS}
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" && "h-8 px-3.5 text-[13px]",
        size === "md" && "h-10 px-5 text-sm",
        size === "lg" && "h-12 px-6 text-[15px]",
        pillStyles[variant],
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}

/** Fades content up once it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 18, filter: reduce ? "blur(0px)" : "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.6, ease: EASE_OUT, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  body,
  align = "center",
  className,
  id,
}: {
  eyebrow?: string;
  title: ReactNode;
  body?: ReactNode;
  align?: "center" | "left";
  className?: string;
  id?: string;
}) {
  return (
    <Reveal className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow ? (
        <p className="mb-3 text-[13px] font-medium uppercase tracking-[0.14em] text-subtle-foreground">{eyebrow}</p>
      ) : null}
      <h2 id={id} className="text-[32px] font-semibold leading-[1.05] text-foreground sm:text-[44px]">
        {title}
      </h2>
      {body ? <p className="mt-4 text-[16px] leading-relaxed text-muted-foreground sm:text-[17px]">{body}</p> : null}
    </Reveal>
  );
}

/** App tile with a monogram. Swap for real logos in your own build. */
export function ToolTile({ id, size = 28, className }: { id: ToolId; size?: number; className?: string }) {
  const tool = tools[id];
  const light = isLight(tool.color);
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex shrink-0 items-center justify-center rounded-[28%] font-semibold leading-none", className)}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * (tool.mark.length > 1 ? 0.36 : 0.46)),
        background: tool.color,
        color: light ? "#0b0b0c" : "#fff",
        boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.12)",
      }}
    >
      {tool.mark}
    </span>
  );
}

export function ToolChip({ id, className }: { id: ToolId; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full bg-elevated py-1 pl-1 pr-3 text-[13px] text-foreground ring-1 ring-inset ring-white/10", className)}>
      <ToolTile id={id} size={22} />
      {tools[id].name}
    </span>
  );
}

function isLight(hex: string) {
  const value = hex.replace("#", "");
  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

/**
 * Steps through `length` beats while the element is in view, holds the final
 * beat, then loops. Reduced motion jumps straight to the final beat.
 */
export function useSequence(length: number, { interval = 900, hold = 2600 }: { interval?: number; hold?: number } = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduce || !inView) return;
    const timer = setTimeout(() => setStep((current) => (current >= length ? 0 : current + 1)), step >= length ? hold : step === 0 ? 500 : interval);
    return () => clearTimeout(timer);
  }, [step, length, interval, hold, inView, reduce]);

  const replay = useCallback(() => setStep(0), []);
  return { ref, step: reduce ? length : step, replay, reduce: Boolean(reduce) };
}

export function GlowOrb({ color, className }: { color: string; className?: string }) {
  return (
    <motion.div
      aria-hidden="true"
      initial={false}
      animate={{ backgroundColor: color }}
      transition={{ duration: 0.6, ease: EASE_OUT }}
      className={cn("pointer-events-none absolute rounded-full opacity-25 blur-[90px]", className)}
    />
  );
}
