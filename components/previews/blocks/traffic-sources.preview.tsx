"use client";

import { TrafficSources } from "@/components/motion/traffic-sources";

export function TrafficSourcesPreview() {
  return (
    <div className="flex w-full justify-center p-4">
      <TrafficSources className="max-w-xl" />
    </div>
  );
}
