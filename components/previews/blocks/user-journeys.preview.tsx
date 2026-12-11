"use client";

import { UserJourneys } from "@/components/motion/user-journeys";

export function UserJourneysPreview() {
  return (
    <div className="w-full max-w-3xl p-4">
      <UserJourneys
        pageColors={{ "/": "fill-sky-500", "/pricing": "fill-orange-500", "/blog": "fill-violet-500" }}
      />
    </div>
  );
}
