"use client";

import { motion } from "motion/react";
import type { ComponentType } from "react";
import { SPRING_LAYOUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

export type SegmentOption<T extends string> = {
  value: T;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  count?: number;
};

type SegmentedProps<T extends string> = {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Unique per instance so pills don't glide between separate controls. */
  id: string;
  label: string;
  className?: string;
  iconOnly?: boolean;
};

/** Pill toggle group whose active background glides between options. */
export function Segmented<T extends string>({ options, value, onChange, id, label, className, iconOnly }: SegmentedProps<T>) {
  return (
    <fieldset aria-label={label} className={cn("inline-flex shrink-0 items-center gap-0.5 rounded-[10px] border-0 bg-ink/[0.05] p-0.5", className)}>
      {options.map((option) => {
        const active = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            aria-label={iconOnly ? option.label : undefined}
            title={iconOnly ? option.label : undefined}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors",
              active ? "text-ink" : "text-ink-muted hover:text-ink",
            )}
          >
            {active ? (
              <motion.span
                layoutId={`segment-${id}`}
                className="absolute inset-0 rounded-lg bg-surface shadow-card ring-1 ring-line"
                transition={SPRING_LAYOUT}
              />
            ) : null}
            <span className="relative flex items-center gap-1.5">
              {Icon ? <Icon className="size-3.5" /> : null}
              {iconOnly ? null : option.label}
              {option.count !== undefined ? <span className="tabular text-[11px] text-ink-subtle">{option.count}</span> : null}
            </span>
          </button>
        );
      })}
    </fieldset>
  );
}
