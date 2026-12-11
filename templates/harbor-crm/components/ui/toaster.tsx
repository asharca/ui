"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CircleCheck, X } from "lucide-react";
import { useCrm } from "@/features/crm/store";
import { SPRING_PANEL } from "@/lib/ease";

export function Toaster() {
  const { toasts, dismissToast } = useCrm();
  const reduce = useReducedMotion();
  return (
    <div
      className="pointer-events-none fixed bottom-4 left-1/2 z-[70] flex w-[min(420px,calc(100vw-2rem))] -translate-x-1/2 flex-col items-center gap-2"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout={!reduce}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97, transition: { duration: 0.15 } }}
            transition={SPRING_PANEL}
            className="pointer-events-auto flex w-full items-center gap-2.5 rounded-xl bg-ink py-2.5 pl-3.5 pr-2 text-[13px] text-white shadow-overlay"
          >
            <CircleCheck className="size-4 shrink-0 text-emerald-400" aria-hidden="true" />
            <span className="min-w-0 flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="grid size-6 place-items-center rounded-md text-white/60 hover:bg-white/10 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="size-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
