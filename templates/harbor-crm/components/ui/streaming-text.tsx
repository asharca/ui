"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type StreamingTextProps = {
  text: string;
  /** Stream on mount; when false the full text renders at once. */
  stream: boolean;
  onDone?: () => void;
  className?: string;
  /** Milliseconds between revealed tokens. */
  speed?: number;
};

/** Reveals text token by token the way a model streams a response. */
export function StreamingText({ text, stream, onDone, className, speed = 18 }: StreamingTextProps) {
  const reduce = useReducedMotion();
  const tokens = useMemo(() => text.split(/(\s+)/), [text]);
  const animate = stream && !reduce;
  const [count, setCount] = useState(animate ? 0 : tokens.length);
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!animate) {
      setCount(tokens.length);
      doneRef.current?.();
      return;
    }
    setCount(0);
    const timer = window.setInterval(() => {
      setCount((current) => {
        const next = Math.min(tokens.length, current + 2);
        if (next >= tokens.length) window.clearInterval(timer);
        return next;
      });
    }, speed);
    return () => window.clearInterval(timer);
  }, [animate, tokens, speed]);

  const finished = count >= tokens.length;
  useEffect(() => {
    if (animate && finished) doneRef.current?.();
  }, [animate, finished]);

  return (
    <span className={cn("whitespace-pre-wrap", className)}>
      {/* Screen readers get the whole answer once instead of every token. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {tokens.slice(0, count).join("")}
        {finished ? null : <span className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[3px] animate-pulse-soft rounded-full bg-accent" />}
      </span>
    </span>
  );
}
