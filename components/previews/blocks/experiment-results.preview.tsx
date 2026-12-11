"use client";

import { ExperimentResults } from "@/components/motion/experiment-results";

export function ExperimentResultsPreview() {
  return (
    <div className="w-full max-w-2xl p-4">
      <ExperimentResults onShip={() => new Promise<void>((resolve) => setTimeout(resolve, 700))} />
    </div>
  );
}
