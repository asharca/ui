"use client";

import Link from "next/link";
import { BotMascot } from "@/features/orbit/mascot";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section role="alert" className="mx-auto flex max-w-xl flex-col items-center px-5 py-32 text-center">
      <BotMascot color="#fb7185" size={88} mood="focus" />
      <h1 className="mt-8 text-[36px] font-semibold leading-tight text-foreground">A bot tripped over a cable.</h1>
      <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">
        This page hit an unexpected error. Try loading it again, or head back home.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-medium text-black transition-colors hover:bg-white/90"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-full bg-elevated px-5 text-sm font-medium text-foreground ring-1 ring-inset ring-white/10 transition-colors hover:bg-[#1d1d20]"
        >
          Back to home
        </Link>
      </div>
    </section>
  );
}
