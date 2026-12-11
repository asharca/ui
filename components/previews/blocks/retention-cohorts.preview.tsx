"use client";

import { useState } from "react";
import { type CohortGridCell, RetentionCohorts } from "@/components/motion/retention-cohorts";

export function RetentionCohortsPreview() {
  const [cell, setCell] = useState<CohortGridCell | null>(null);
  return (
    <div className="flex w-full max-w-3xl flex-col gap-2 p-4">
      <RetentionCohorts onActiveCellChange={setCell} />
      <p className="h-4 text-center text-muted-foreground text-xs tabular-nums" aria-live="polite">
        {cell ? `${cell.cohortLabel} · W${cell.column} · ${Math.round(cell.ratio * 100)}%` : "Hover a cell or use the arrow keys"}
      </p>
    </div>
  );
}
