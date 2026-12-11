"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { CrmProvider } from "@/features/crm/store";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <CrmProvider>{children}</CrmProvider>
    </MotionConfig>
  );
}
