"use client";

import { RealtimeVisitors } from "@/components/motion/realtime-visitors";

export function RealtimeVisitorsPreview() {
  return (
    <div className="flex w-full justify-center p-4">
      <RealtimeVisitors className="max-w-3xl" />
    </div>
  );
}
