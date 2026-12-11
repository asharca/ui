"use client";

import { motion, useReducedMotion } from "motion/react";
import { EASE_OUT } from "@/lib/ease";
import { HEALTH_STYLES, healthLevel } from "@/features/crm/insights";
import { cn } from "@/lib/utils";

type ScoreRingProps = {
  score: number;
  size?: number;
  stroke?: number;
  className?: string;
  /** Hide the numeric label for compact inline uses. */
  showLabel?: boolean;
};

/** Circular 0–100 health gauge coloured by the score's health band. */
export function ScoreRing({ score, size = 44, stroke = 4, className, showLabel = true }: ScoreRingProps) {
  const reduce = useReducedMotion();
  const level = healthLevel(score);
  const radius = (size - stroke) / 2;
  const progress = Math.max(0, Math.min(100, score)) / 100;
  return (
    <span
      className={cn("relative inline-grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Health score ${score} out of 100`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--color-line)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={HEALTH_STYLES[level].ring}
          strokeWidth={stroke}
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: progress }}
          transition={{ duration: reduce ? 0 : 0.9, ease: EASE_OUT, delay: reduce ? 0 : 0.1 }}
        />
      </svg>
      {showLabel ? (
        <span
          className={cn("absolute font-semibold tabular text-ink", size >= 56 ? "text-base" : "text-[11px]")}
          aria-hidden="true"
        >
          {score}
        </span>
      ) : null}
    </span>
  );
}
