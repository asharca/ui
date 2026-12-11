import { HEALTH_LABEL, HEALTH_STYLES, healthLevel } from "@/features/crm/insights";
import { getStage } from "@/features/crm/data";
import type { StageId } from "@/features/crm/types";
import { cn } from "@/lib/utils";

export function Badge({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-surface px-2 text-[11.5px] font-medium text-ink-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function HealthBadge({ score, className, compact = false }: { score: number; className?: string; compact?: boolean }) {
  const level = healthLevel(score);
  const style = HEALTH_STYLES[level];
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-[11.5px] font-medium",
        style.bg,
        style.text,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} aria-hidden="true" />
      {compact ? score : `${HEALTH_LABEL[level]} · ${score}`}
    </span>
  );
}

export function StageBadge({ stage, className }: { stage: StageId; className?: string }) {
  const info = getStage(stage);
  return (
    <Badge className={className}>
      <span className="size-1.5 rounded-full" style={{ background: info.color }} aria-hidden="true" />
      {info.label}
    </Badge>
  );
}
