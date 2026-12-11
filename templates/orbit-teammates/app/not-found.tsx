import Link from "next/link";
import { BotMascot } from "@/features/orbit/mascot";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-5 py-32 text-center">
      <p className="font-mono text-[13px] text-subtle-foreground">404</p>
      <div className="mt-6">
        <BotMascot color="#60a5fa" size={88} look={-1} />
      </div>
      <h1 className="mt-8 text-[36px] font-semibold leading-tight text-foreground">This page drifted out of orbit.</h1>
      <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">
        Our bots searched everywhere. Nothing lives at this address.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-medium text-black transition-colors hover:bg-white/90">
          Back to home
        </Link>
        <Link
          href="/bots/"
          className="inline-flex h-10 items-center rounded-full bg-elevated px-5 text-sm font-medium text-foreground ring-1 ring-inset ring-white/10 transition-colors hover:bg-[#1d1d20]"
        >
          Meet the bots
        </Link>
      </div>
    </section>
  );
}
