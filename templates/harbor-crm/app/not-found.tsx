import Link from "next/link";
import { HarborMark } from "@/components/ui/harbor-logo";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas px-6">
      <section className="w-full max-w-md rounded-2xl border border-line bg-surface p-8 text-center shadow-card">
        <HarborMark size={40} className="mx-auto" />
        <p className="mt-5 text-[12.5px] font-medium text-ink-subtle">404</p>
        <h1 className="mt-1 text-[22px] font-semibold tracking-[-0.03em] text-ink">This page drifted out of the harbor</h1>
        <p className="mt-2 text-[14px] text-ink-muted">No deal, contact or workspace page lives at this address.</p>
        <Link
          href="/"
          className="mt-6 inline-flex h-9 items-center rounded-[10px] bg-accent px-3.5 text-sm font-medium text-white hover:bg-accent-hover"
        >
          Back to Today
        </Link>
      </section>
    </div>
  );
}
