import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const PALETTE = ["#0070f3", "#7c3aed", "#059669", "#d97706", "#db2777", "#0891b2", "#4f46e5", "#65a30d"];

function hueFor(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return PALETTE[hash % PALETTE.length] ?? PALETTE[0];
}

type AvatarProps = {
  name: string;
  color?: string;
  size?: number;
  className?: string;
};

/** Initials avatar drawn as SVG so it stays crisp at every density. */
export function Avatar({ name, color, size = 28, className }: AvatarProps) {
  const fill = color ?? hueFor(name);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={cn("shrink-0 rounded-full", className)}
      role="img"
      aria-label={name}
    >
      <circle cx="16" cy="16" r="16" fill={fill} fillOpacity="0.14" />
      <circle cx="16" cy="16" r="15.5" fill="none" stroke={fill} strokeOpacity="0.18" />
      <text
        x="16"
        y="16"
        dy="0.35em"
        textAnchor="middle"
        fontSize="12"
        fontWeight="600"
        fill={fill}
      >
        {initials(name)}
      </text>
    </svg>
  );
}

/** Company mark: a rounded tile with the initial on the brand colour. */
export function CompanyMark({ name, color, size = 28, className }: AvatarProps) {
  const fill = color ?? hueFor(name);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={cn("shrink-0", className)}
      role="img"
      aria-label={name}
    >
      <rect width="32" height="32" rx="9" fill={fill} />
      <rect x="0.5" y="0.5" width="31" height="31" rx="8.5" fill="none" stroke="#000" strokeOpacity="0.08" />
      <path d="M0 22 C 8 18, 16 26, 32 20 L32 32 L0 32 Z" fill="#fff" fillOpacity="0.14" />
      <text x="16" y="16" dy="0.36em" textAnchor="middle" fontSize="15" fontWeight="650" fill="#fff">
        {name.charAt(0)}
      </text>
    </svg>
  );
}

export function AvatarStack({ names, size = 24, max = 3 }: { names: string[]; size?: number; max?: number }) {
  const shown = names.slice(0, max);
  const rest = names.length - shown.length;
  return (
    <span className="flex items-center">
      {shown.map((name, index) => (
        <span key={name} className={cn("rounded-full bg-surface ring-2 ring-surface", index > 0 && "-ml-1.5")}>
          <Avatar name={name} size={size} />
        </span>
      ))}
      {rest > 0 ? <span className="ml-1 text-[11px] font-medium text-ink-subtle">+{rest}</span> : null}
    </span>
  );
}
