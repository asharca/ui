"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";
import { forwardRef } from "react";
import { SPRING_PRESS } from "@/lib/ease";
import { cn } from "@/lib/utils";

const VARIANTS = {
  primary:
    "bg-accent text-white shadow-[0_1px_2px_rgb(0_112_243/0.3),inset_0_1px_0_rgb(255_255_255/0.16)] hover:bg-accent-hover",
  secondary: "border border-line bg-surface text-ink shadow-card hover:border-line-strong hover:bg-sunken",
  ghost: "text-ink-muted hover:bg-ink/[0.05] hover:text-ink",
  soft: "bg-accent-soft text-accent-ink hover:bg-accent/15",
  danger: "border border-line bg-surface text-risk hover:bg-risk-soft",
} as const;

const SIZES = {
  sm: "h-8 gap-1.5 rounded-lg px-2.5 text-[13px]",
  md: "h-9 gap-2 rounded-[10px] px-3.5 text-sm",
  lg: "h-11 gap-2 rounded-xl px-5 text-[15px]",
  icon: "size-8 rounded-lg",
} as const;

export type ButtonProps = HTMLMotionProps<"button"> & {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "secondary", size = "md", className, type = "button", disabled, ...props },
  ref,
) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      whileTap={reduce || disabled ? undefined : { scale: 0.97 }}
      transition={SPRING_PRESS}
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  );
});
