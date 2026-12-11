"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Mood = "idle" | "happy" | "focus";

/**
 * The Orbit mascot: one round body, two dark expressive eyes. Recolor it for
 * each bot. It blinks on its own every few seconds unless motion is reduced.
 */
export function BotMascot({
  color,
  size = 40,
  mood = "idle",
  blink = true,
  look = 0,
  label,
  className,
}: {
  color: string;
  size?: number | string;
  mood?: Mood;
  blink?: boolean;
  /** Horizontal glance, from -1 (left) to 1 (right). */
  look?: number;
  /** Accessible name. Omit for decorative mascots. */
  label?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    if (!blink || reduce || mood === "happy") return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(() => {
        setClosed(true);
        timer = setTimeout(() => {
          setClosed(false);
          schedule();
        }, 130);
      }, 2200 + Math.random() * 3600);
    };
    schedule();
    return () => clearTimeout(timer);
  }, [blink, reduce, mood]);

  const dx = Math.max(-1, Math.min(1, look)) * 3.5;
  const eyeHeight = mood === "focus" ? 9 : 13;

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("shrink-0 overflow-visible", className)}
    >
      <circle cx="32" cy="32" r="30" fill={color} />
      {/* Soft top light and a lower shade give the flat disc some volume. */}
      <ellipse cx="25" cy="17" rx="15" ry="9" fill="#fff" opacity="0.22" />
      <path d="M6 38a26 26 0 0 0 52 0a30 30 0 0 1-52 0z" fill="#000" opacity="0.08" />
      <motion.g
        initial={false}
        animate={{ x: reduce ? 0 : dx }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
      >
        {mood === "happy" ? (
          <g fill="none" stroke="#0b0b0c" strokeWidth="4.2" strokeLinecap="round">
            <path d="M18.5 32c1.6-4.4 7.4-4.4 9 0" />
            <path d="M36.5 32c1.6-4.4 7.4-4.4 9 0" />
          </g>
        ) : (
          <motion.g
            initial={false}
            animate={{ scaleY: closed ? 0.12 : 1 }}
            transition={{ duration: closed ? 0.07 : 0.11 }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          >
            <rect x="18.5" y={33 - eyeHeight / 2} width="8" height={eyeHeight} rx="4" fill="#0b0b0c" />
            <rect x="37.5" y={33 - eyeHeight / 2} width="8" height={eyeHeight} rx="4" fill="#0b0b0c" />
            <circle cx="21.2" cy={30 - (eyeHeight - 9) / 3} r="1.6" fill="#fff" opacity="0.9" />
            <circle cx="40.2" cy={30 - (eyeHeight - 9) / 3} r="1.6" fill="#fff" opacity="0.9" />
          </motion.g>
        )}
      </motion.g>
      <ellipse cx="15" cy="42" rx="4" ry="2.4" fill="#fff" opacity="0.18" />
      <ellipse cx="49" cy="42" rx="4" ry="2.4" fill="#fff" opacity="0.18" />
    </svg>
  );
}

/** Orbit wordmark: a white mascot with a satellite ring. */
export function OrbitLogo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight text-foreground", className)}>
      <span className="relative inline-flex size-7 items-center justify-center">
        <BotMascot color="#ffffff" size={26} />
        <span aria-hidden="true" className="absolute -right-0.5 top-0 size-2 rounded-full bg-[#34d399] ring-2 ring-black" />
      </span>
      <span className="text-[17px]">Orbit</span>
    </span>
  );
}
