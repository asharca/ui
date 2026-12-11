"use client";

import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { EASE_OUT, SPRING_PANEL } from "@/lib/ease";
import { cn } from "@/lib/utils";

type SidePanelProps = {
  open: boolean;
  onClose: () => void;
  /** Accessible name for the dialog. */
  label: string;
  children: ReactNode;
  className?: string;
  side?: "left" | "right";
};

/**
 * Slide-over rendered through a body portal so page transforms never
 * re-anchor it. Unmounts while closed; Escape, the backdrop and the close
 * button dismiss it, focus stays inside while open and returns to the opener.
 */
export function SidePanel(props: SidePanelProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(<AnimatePresence>{props.open ? <PanelLayers key="panel" {...props} /> : null}</AnimatePresence>, document.body);
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function PanelLayers({ onClose, label, children, className, side = "right" }: SidePanelProps) {
  const reduce = useReducedMotion();
  const isPresent = useIsPresent();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    panel.current?.focus({ preventScroll: true });
    return () => {
      // Only hand focus back if nothing else (e.g. another panel) claimed it.
      const orphaned = !document.activeElement || document.activeElement === document.body;
      if (orphaned && opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  // Keys are handled on the panel itself so stacked panels close one at a time.
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab" || !panel.current) return;
    const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = items[0];
    const last = items.at(-1);
    if (!first || !last) return;
    if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const offscreen = side === "right" ? "104%" : "-104%";

  return (
    <>
      <motion.div
        className="fixed inset-0 z-50 bg-ink/20 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.16 } }}
        transition={{ duration: 0.2, ease: EASE_OUT }}
        onClick={onClose}
        inert={!isPresent}
        aria-hidden="true"
      />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        inert={!isPresent}
        className={cn(
          "fixed inset-y-0 z-50 flex w-full max-w-[min(520px,100vw)] flex-col border-line bg-surface shadow-overlay outline-none sm:inset-y-2 sm:rounded-2xl sm:border",
          side === "right" ? "right-0 border-l sm:right-2" : "left-0 border-r sm:left-2",
          className,
        )}
        initial={reduce ? { opacity: 0 } : { x: offscreen }}
        animate={reduce ? { opacity: 1 } : { x: 0 }}
        exit={reduce ? { opacity: 0 } : { x: offscreen, transition: { duration: 0.2, ease: EASE_OUT } }}
        transition={SPRING_PANEL}
      >
        {children}
      </motion.div>
    </>
  );
}

export function PanelHeader({ children, onClose, className }: { children: ReactNode; onClose: () => void; className?: string }) {
  return (
    <div className={cn("flex items-start justify-between gap-3 border-b border-line px-5 py-4", className)}>
      <div className="min-w-0 flex-1">{children}</div>
      <button
        type="button"
        onClick={onClose}
        className="-mr-1.5 grid size-8 shrink-0 place-items-center rounded-lg text-ink-subtle transition-colors hover:bg-ink/5 hover:text-ink"
        aria-label="Close panel"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
