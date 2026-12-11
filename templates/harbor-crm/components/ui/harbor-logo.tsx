import { cn } from "@/lib/utils";

/** Harbor mark: a lighthouse beam over a wave, drawn on the brand tile. */
export function HarborMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={cn("shrink-0", className)} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#0070f3" />
      <path d="M16 6.5 L13.6 9.2 H18.4 Z" fill="#fff" />
      <rect x="14" y="9.6" width="4" height="2.4" rx="0.6" fill="#fff" fillOpacity="0.95" />
      <path d="M13.2 22 L14.4 12.6 H17.6 L18.8 22 Z" fill="#fff" />
      <path d="M14.1 15.8 H17.9" stroke="#0070f3" strokeWidth="1.3" />
      <path d="M19.4 10.8 L26 8.4 V13.2 Z" fill="#fff" fillOpacity="0.4" />
      <path
        d="M5 23.4 C 8 21.4, 10.5 21.4, 13 23 S 18.5 24.8, 21 23 S 25.5 21.4, 27 22.6"
        fill="none"
        stroke="#fff"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M7.5 26.6 C 10 25.2, 12.2 25.2, 14.4 26.4 S 19 27.6, 21.4 26.4"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.55"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HarborLogo({ className, showWordmark = true }: { className?: string; showWordmark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <HarborMark />
      {showWordmark ? <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">Harbor</span> : null}
    </span>
  );
}
