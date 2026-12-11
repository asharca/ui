"use client";

import { RotateCcw } from "lucide-react";
import Link from "next/link";
import { HarborMark } from "@/components/ui/harbor-logo";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas px-6">
      <section role="alert" className="w-full max-w-md rounded-2xl border border-line bg-surface p-8 text-center shadow-card">
        <HarborMark size={40} className="mx-auto" />
        <h1 className="mt-5 text-[22px] font-semibold tracking-[-0.03em] text-ink">This view couldn’t be opened</h1>
        <p className="mt-2 text-[14px] text-ink-muted">Your workspace data is safe in this browser. Try the view again, or head back to Today.</p>
        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-9 items-center gap-2 rounded-[10px] bg-accent px-3.5 text-sm font-medium text-white hover:bg-accent-hover"
          >
            <RotateCcw className="size-4" />
            Try again
          </button>
          <Link href="/" className="inline-flex h-9 items-center rounded-[10px] border border-line bg-surface px-3.5 text-sm font-medium text-ink hover:bg-sunken">
            Go to Today
          </Link>
        </div>
      </section>
    </div>
  );
}
