"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import {
  AlarmClock,
  BellRing,
  Check,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Megaphone,
  Rocket,
  RotateCcw,
  Search,
  ServerCrash,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import { type Ref, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useHoverCapable } from "@/lib/hooks/use-hover-capable";
import { PresenceGate } from "@/lib/presence-gate";
import { EASE_OUT, SPRING_LAYOUT, SPRING_PANEL, SPRING_SWAP } from "@/lib/ease";
import { cn } from "@/lib/utils";

/* ----------------------------- Types ----------------------------- */

export type AnomalySeverity = "info" | "warning" | "critical";
export type AnomalyStatus = "open" | "snoozed" | "resolved";
export type AnomalySnooze = "1h" | "1d" | "1w";

export interface ForecastPoint {
  /** Bucket label, such as "14:00". */
  label: string;
  expected: number;
  lower: number;
  upper: number;
  actual: number;
}

export interface AnomalyCause {
  id: string;
  label: string;
  detail?: string;
  kind?: "release" | "campaign" | "incident" | "traffic";
}

export interface Anomaly {
  id: string;
  metric: string;
  summary: string;
  severity: AnomalySeverity;
  status: AnomalyStatus;
  segments: string[];
  detectedMinutesAgo: number;
  points: ForecastPoint[];
  unit?: string;
  causes?: AnomalyCause[];
  snoozedFor?: AnomalySnooze;
}

export interface AnomalySeverityStyle {
  dot: string;
  pill: string;
  stroke: string;
}

export interface AnomalyFooterInfo {
  open: number;
  critical: number;
  checkedMinutesAgo: number;
}

export interface AnomalyNotice {
  key: number;
  id: string;
  status: AnomalyStatus;
  previous: AnomalyStatus;
  previousSnooze?: AnomalySnooze;
}

export interface AnomalyFeedLabels {
  title: string;
  tabs: string;
  open: string;
  snoozed: string;
  resolved: string;
  critical: string;
  warning: string;
  info: string;
  snooze: string;
  snooze1h: string;
  snooze1d: string;
  snooze1w: string;
  resolve: string;
  investigate: string;
  reopen: string;
  undo: string;
  snoozedNotice: string;
  resolvedNotice: string;
  reopenedNotice: string;
  emptyOpen: string;
  emptySnoozed: string;
  emptyResolved: string;
  emptyHint: string;
  deviation: string;
  actual: string;
  expected: string;
  detected: string;
  causes: string;
  noCauses: string;
  close: string;
  markResolved: string;
  resolving: string;
  resolvedDone: string;
}

/* ----------------------------- Defaults ----------------------------- */

export const DEFAULT_ANOMALY_LABELS: AnomalyFeedLabels = {
  title: "Anomalies",
  tabs: "Anomaly status",
  open: "Open",
  snoozed: "Snoozed",
  resolved: "Resolved",
  critical: "Critical",
  warning: "Warning",
  info: "Info",
  snooze: "Snooze",
  snooze1h: "1 hour",
  snooze1d: "1 day",
  snooze1w: "1 week",
  resolve: "Resolve",
  investigate: "Investigate",
  reopen: "Reopen",
  undo: "Undo",
  snoozedNotice: "Anomaly snoozed",
  resolvedNotice: "Anomaly resolved",
  reopenedNotice: "Anomaly reopened",
  emptyOpen: "All clear",
  emptySnoozed: "Nothing snoozed",
  emptyResolved: "Nothing resolved yet",
  emptyHint: "Metrics are tracking their forecast.",
  deviation: "Deviation",
  actual: "Actual",
  expected: "Expected",
  detected: "Detected",
  causes: "Likely causes",
  noCauses: "No likely causes found yet.",
  close: "Close",
  markResolved: "Mark resolved",
  resolving: "Resolving…",
  resolvedDone: "Resolved",
};

export const DEFAULT_SEVERITY_STYLES: Record<AnomalySeverity, AnomalySeverityStyle> = {
  critical: {
    dot: "bg-rose-500",
    pill: "bg-rose-500/12 text-rose-700 dark:text-rose-300",
    stroke: "stroke-rose-500",
  },
  warning: {
    dot: "bg-amber-500",
    pill: "bg-amber-500/14 text-amber-700 dark:text-amber-300",
    stroke: "stroke-amber-500",
  },
  info: {
    dot: "bg-sky-500",
    pill: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
    stroke: "stroke-sky-500",
  },
};

function makePoints(base: number, drift: number, at = 16, n = 24, seed = 1): ForecastPoint[] {
  return Array.from({ length: n }, (_, i) => {
    const expected = base * (1 + 0.08 * Math.sin((i / n) * Math.PI * 2 + seed));
    const width = base * 0.09;
    const noise = Math.sin(i * 2.3 + seed * 5) * width * 0.45;
    const ramp = i >= at ? Math.min(1, (i - at + 1) / 3) : 0;
    return {
      label: `${String(i).padStart(2, "0")}:00`,
      expected,
      lower: expected - width,
      upper: expected + width,
      actual: expected + noise + expected * drift * ramp,
    };
  });
}

export const DEFAULT_ANOMALIES: Anomaly[] = [
  {
    id: "signups",
    metric: "Signups",
    summary: "Signups 32% below forecast",
    severity: "critical",
    status: "open",
    segments: ["US", "Mobile"],
    detectedMinutesAgo: 12,
    points: makePoints(420, -0.32, 17, 24, 1),
    causes: [
      { id: "c1", label: "Release v2.4 deployed 14m earlier", detail: "web · 14:02", kind: "release" },
      { id: "c2", label: "OAuth provider error rate up 6×", detail: "status page", kind: "incident" },
    ],
  },
  {
    id: "checkout-latency",
    metric: "Checkout p95",
    summary: "Checkout latency 48% above forecast",
    severity: "warning",
    status: "open",
    segments: ["EU"],
    detectedMinutesAgo: 37,
    unit: "ms",
    points: makePoints(640, 0.48, 15, 24, 2),
    causes: [{ id: "c3", label: "Payment gateway region failover", detail: "eu-west-1", kind: "incident" }],
  },
  {
    id: "trial-conversions",
    metric: "Trial conversion",
    summary: "Trial conversion 18% above forecast",
    severity: "info",
    status: "open",
    segments: ["Self-serve"],
    detectedMinutesAgo: 95,
    unit: "%",
    points: makePoints(4.2, 0.18, 14, 24, 3),
    causes: [{ id: "c4", label: "Black Friday campaign launched", detail: "Marketing", kind: "campaign" }],
  },
  {
    id: "api-errors",
    metric: "API errors",
    summary: "API 5xx rate 2.1× forecast",
    severity: "critical",
    status: "snoozed",
    snoozedFor: "1h",
    segments: ["Public API"],
    detectedMinutesAgo: 140,
    unit: "%",
    points: makePoints(0.4, 1.1, 18, 24, 4),
  },
  {
    id: "dau",
    metric: "Daily actives",
    summary: "Daily actives 12% below forecast",
    severity: "warning",
    status: "resolved",
    segments: ["All users"],
    detectedMinutesAgo: 1320,
    points: makePoints(18200, -0.12, 16, 24, 5),
    causes: [{ id: "c5", label: "Bot traffic filtered from counts", detail: "Data team", kind: "traffic" }],
  },
];

export const DEFAULT_LIVE_ANOMALY: Anomaly = {
  id: "revenue-live",
  metric: "Revenue",
  summary: "Revenue 27% below forecast",
  severity: "critical",
  status: "open",
  segments: ["Stripe", "Card"],
  detectedMinutesAgo: 0,
  points: makePoints(3200, -0.27, 19, 24, 6),
  causes: [
    { id: "lc1", label: "Card declines up 4× on one issuer", detail: "Stripe", kind: "incident" },
    { id: "lc2", label: "Pricing page experiment started", detail: "Growth · 2h", kind: "campaign" },
  ],
};

const STATUSES: AnomalyStatus[] = ["open", "snoozed", "resolved"];
const SNOOZE_LABEL: Record<AnomalySnooze, keyof AnomalyFeedLabels> = {
  "1h": "snooze1h",
  "1d": "snooze1d",
  "1w": "snooze1w",
};
const CAUSE_ICON = { release: Rocket, campaign: Megaphone, incident: ServerCrash, traffic: TrendingUp };

const defaultFormatAge = (m: number) =>
  m < 1 ? "just now" : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : `${Math.floor(m / 1440)}d ago`;
const defaultFormatValue = (v: number, a: Anomaly) => {
  const n = Math.abs(v) >= 100 ? Math.round(v).toLocaleString("en-US") : v.toFixed(Math.abs(v) < 10 ? 2 : 1);
  return a.unit ? `${n}${a.unit === "%" ? "%" : ` ${a.unit}`}` : n;
};
const defaultFormatPercent = (s: number) => `${s >= 0 ? "+" : ""}${(s * 100).toFixed(1)}%`;
const defaultFormatFooter = ({ open, critical, checkedMinutesAgo }: AnomalyFooterInfo) =>
  `${open} open · ${critical} critical · last checked ${checkedMinutesAgo < 1 ? "just now" : `${checkedMinutesAgo}m ago`}`;

function lastPoint(a: Anomaly) {
  return a.points[a.points.length - 1];
}

function deviationShare(a: Anomaly) {
  const p = lastPoint(a);
  if (!p || p.expected === 0) return 0;
  return (p.actual - p.expected) / p.expected;
}

/* ----------------------------- useAnomalyFeed ----------------------------- */

export interface UseAnomalyFeedOptions {
  anomalies: Anomaly[];
  liveAnomaly?: Anomaly;
  live: boolean;
  active: boolean;
  liveDelayMs: number;
  lastCheckedMinutes: number;
  noticeMs: number;
}

export function useAnomalyFeed({
  anomalies,
  liveAnomaly,
  live,
  active,
  liveDelayMs,
  lastCheckedMinutes,
  noticeMs,
}: UseAnomalyFeedOptions) {
  const [items, setItems] = useState(anomalies);
  const [checked, setChecked] = useState(lastCheckedMinutes);
  const [notice, setNotice] = useState<AnomalyNotice | null>(null);
  const [arrived, setArrived] = useState<string | null>(null);
  const liveDone = useRef(false);
  const keyRef = useRef(0);
  const simCount = useRef(0);

  useEffect(() => setItems(anomalies), [anomalies]);

  const push = (a: Anomaly) => {
    setItems((list) => [a, ...list.filter((x) => x.id !== a.id)]);
    setChecked(0);
    setArrived(a.id);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: push only calls state setters
  useEffect(() => {
    if (!live || !active || !liveAnomaly || liveDone.current) return;
    const t = window.setTimeout(() => {
      liveDone.current = true;
      push(liveAnomaly);
    }, liveDelayMs);
    return () => window.clearTimeout(t);
  }, [live, active, liveAnomaly, liveDelayMs]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), noticeMs);
    return () => window.clearTimeout(t);
  }, [notice, noticeMs]);

  const move = (id: string, status: AnomalyStatus, snooze?: AnomalySnooze) => {
    const current = items.find((a) => a.id === id);
    if (!current) return;
    keyRef.current += 1;
    setNotice({
      key: keyRef.current,
      id,
      status,
      previous: current.status,
      previousSnooze: current.snoozedFor,
    });
    setItems((list) =>
      list.map((a) => (a.id === id ? { ...a, status, snoozedFor: status === "snoozed" ? snooze : undefined } : a)),
    );
  };

  const undo = () => {
    if (!notice) return;
    const n = notice;
    setItems((list) =>
      list.map((a) => (a.id === n.id ? { ...a, status: n.previous, snoozedFor: n.previousSnooze } : a)),
    );
    setNotice(null);
  };

  const simulate = () => {
    simCount.current += 1;
    const pool = [...anomalies, ...(liveAnomaly ? [liveAnomaly] : [])];
    const template = pool[simCount.current % Math.max(1, pool.length)];
    if (!template) return;
    const severities: AnomalySeverity[] = ["critical", "warning", "info"];
    const drift = (simCount.current % 2 ? -1 : 1) * (0.15 + (simCount.current % 5) * 0.07);
    push({
      ...template,
      id: `${template.id}-sim-${simCount.current}`,
      status: "open",
      snoozedFor: undefined,
      severity: severities[simCount.current % 3] ?? "warning",
      detectedMinutesAgo: 0,
      summary: `${template.metric} ${Math.round(Math.abs(drift) * 100)}% ${drift < 0 ? "below" : "above"} forecast`,
      points: makePoints(lastPoint(template)?.expected ?? 100, drift, 17, 24, simCount.current + 7),
    });
  };

  return { items, checked, notice, arrived, move, undo, simulate };
}

/* ----------------------------- Small pieces ----------------------------- */

export interface RollingCountProps {
  value: number;
  className?: string;
}

export function RollingCount({ value, className }: RollingCountProps) {
  const reduce = useReducedMotion();
  const prev = useRef(value);
  const dir = value >= prev.current ? 1 : -1;
  useEffect(() => {
    prev.current = value;
  }, [value]);
  return (
    <span className={cn("relative inline-flex overflow-hidden tabular-nums", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: reduce ? 0 : `${dir * 100}%`, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: reduce ? 0 : `${-dir * 100}%`, opacity: 0 }}
          transition={SPRING_SWAP}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export interface SeverityBadgeProps {
  severity: AnomalySeverity;
  style: AnomalySeverityStyle;
  labels: AnomalyFeedLabels;
  variant?: "dot" | "pill";
  className?: string;
}

export function SeverityBadge({ severity, style, labels, variant = "dot", className }: SeverityBadgeProps) {
  if (variant === "pill") {
    return (
      <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-medium text-xs", style.pill, className)}>
        <span className={cn("size-1.5 rounded-full", style.dot)} />
        {labels[severity]}
      </span>
    );
  }
  return (
    <span className={cn("relative inline-flex size-2 shrink-0", className)}>
      <span className={cn("size-2 rounded-full", style.dot)} />
      <span className="sr-only">{labels[severity]}</span>
    </span>
  );
}

export interface SegmentChipsProps {
  segments: string[];
  className?: string;
}

export function SegmentChips({ segments, className }: SegmentChipsProps) {
  return (
    <ul className={cn("flex flex-wrap gap-1", className)}>
      {segments.map((s) => (
        <li key={s} className="rounded border border-border/80 bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground">
          {s}
        </li>
      ))}
    </ul>
  );
}

/* ----------------------------- Band chart ----------------------------- */

function bandGeometry(points: ForecastPoint[], w: number, h: number, pad = 4) {
  const vals = points.flatMap((p) => [p.lower, p.upper, p.actual]);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const span = hi - lo || 1;
  const x = (i: number) => (points.length > 1 ? (i / (points.length - 1)) * w : w / 2);
  const y = (v: number) => h - pad - ((v - lo) / span) * (h - pad * 2);
  const upper = points.map((p, i) => `${x(i).toFixed(2)},${y(p.upper).toFixed(2)}`);
  const lower = points.map((p, i) => `${x(i).toFixed(2)},${y(p.lower).toFixed(2)}`).reverse();
  const band = `M${upper.join(" L")} L${lower.join(" L")} Z`;
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(2)} ${y(p.actual).toFixed(2)}`).join(" ");
  const expected = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(2)} ${y(p.expected).toFixed(2)}`).join(" ");
  const firstOut = points.findIndex((p) => p.actual < p.lower || p.actual > p.upper);
  const outLine =
    firstOut < 0
      ? ""
      : points
          .slice(Math.max(0, firstOut - 1))
          .map((p, j) => {
            const i = Math.max(0, firstOut - 1) + j;
            return `${j ? "L" : "M"}${x(i).toFixed(2)} ${y(p.actual).toFixed(2)}`;
          })
          .join(" ");
  const last = points[points.length - 1];
  return {
    band,
    line,
    expected,
    outLine,
    marker: last ? { x: x(points.length - 1), y: y(last.actual) } : null,
  };
}

export interface AnomalyMiniChartProps {
  anomaly: Anomaly;
  style: AnomalySeverityStyle;
  pulse: boolean;
  delay: number;
  label: string;
  className?: string;
}

const MW = 120;
const MH = 40;

function BandChart({
  anomaly,
  style,
  pulse,
  delay,
  label,
  width,
  height,
  className,
}: AnomalyMiniChartProps & { width: number; height: number }) {
  const reduce = useReducedMotion();
  const g = useMemo(() => bandGeometry(anomaly.points, width, height), [anomaly.points, width, height]);
  const draw = reduce ? { duration: 0.2 } : { duration: 0.9, ease: EASE_OUT, delay };
  return (
    <div className={cn("relative", className)}>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label={label} className="size-full overflow-visible">
        <path d={g.band} className="fill-muted-foreground/12" />
        <path d={g.expected} fill="none" className="stroke-muted-foreground/40" strokeWidth={1} strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
        <motion.path
          d={g.line}
          fill="none"
          className="stroke-foreground/60"
          strokeWidth={1.5}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          initial={reduce ? { opacity: 0 } : { pathLength: 0 }}
          animate={reduce ? { opacity: 1 } : { pathLength: 1 }}
          transition={draw}
        />
        {g.outLine && (
          <motion.path
            d={g.outLine}
            fill="none"
            className={style.stroke}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25, delay: reduce ? 0 : delay + 0.75 }}
          />
        )}
      </svg>
      {g.marker && (
        <motion.span
          aria-hidden
          className="absolute size-2 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${(g.marker.x / width) * 100}%`, top: `${(g.marker.y / height) * 100}%` }}
          initial={{ opacity: 0, scale: reduce ? 1 : 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ ...SPRING_SWAP, delay: reduce ? 0 : delay + 0.85 }}
        >
          {pulse && !reduce && (
            <span className={cn("absolute inset-0 animate-ping rounded-full opacity-60", style.dot)} />
          )}
          <span className={cn("absolute inset-0 rounded-full ring-2 ring-card", style.dot)} />
        </motion.span>
      )}
    </div>
  );
}

export function AnomalyMiniChart(props: AnomalyMiniChartProps) {
  return <BandChart {...props} width={MW} height={MH} className={cn("h-10 w-28 shrink-0", props.className)} />;
}

/* ----------------------------- Row actions ----------------------------- */

export interface RowActionsProps {
  status: AnomalyStatus;
  metric: string;
  iconOnly: boolean;
  snoozeOptions: AnomalySnooze[];
  labels: AnomalyFeedLabels;
  onSnooze: (duration: AnomalySnooze) => void;
  onResolve: () => void;
  onReopen: () => void;
  onInvestigate: () => void;
  onMenuChange: (open: boolean) => void;
}

const actionBtn =
  "inline-flex h-7 items-center gap-1 rounded-md px-2 font-medium text-muted-foreground text-xs outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

export function RowActions({
  status,
  metric,
  iconOnly,
  snoozeOptions,
  labels,
  onSnooze,
  onResolve,
  onReopen,
  onInvestigate,
  onMenuChange,
}: RowActionsProps) {
  const reduce = useReducedMotion();
  const [menu, setMenu] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const setOpen = (o: boolean) => {
    setMenu(o);
    onMenuChange(o);
  };
  useEffect(() => {
    if (!menu) return;
    const down = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setMenu(false);
        onMenuChange(false);
      }
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        onMenuChange(false);
      }
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [menu, onMenuChange]);

  const btn = (label: string, Icon: typeof Check, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label} ${metric}`}
      title={iconOnly ? label : undefined}
      className={cn(actionBtn, iconOnly && "w-7 justify-center px-0")}
    >
      <Icon className="size-3.5" aria-hidden />
      {!iconOnly && label}
    </button>
  );

  return (
    <div ref={rootRef} className="relative flex items-center gap-0.5">
      {status === "open" ? (
        <>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={menu}
            aria-controls={menuId}
            aria-label={`${labels.snooze} ${metric}`}
            title={iconOnly ? labels.snooze : undefined}
            onClick={() => setOpen(!menu)}
            className={cn(actionBtn, iconOnly && "w-auto px-1.5")}
          >
            <AlarmClock className="size-3.5" aria-hidden />
            {!iconOnly && labels.snooze}
            <ChevronDown className="size-3" aria-hidden />
          </button>
          {btn(labels.resolve, Check, onResolve)}
        </>
      ) : (
        btn(labels.reopen, RotateCcw, onReopen)
      )}
      {btn(labels.investigate, Search, onInvestigate)}
      <AnimatePresence>
        {menu && (
          <motion.div
            id={menuId}
            role="menu"
            className="absolute top-full right-0 z-20 mt-1 w-32 origin-top-right rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg"
            initial={{ opacity: 0, scale: reduce ? 1 : 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.97, transition: { duration: 0.1 } }}
            transition={SPRING_PANEL}
          >
            {snoozeOptions.map((s) => (
              <button
                key={s}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onSnooze(s);
                }}
                className="flex w-full rounded-md px-2 py-1.5 text-left text-sm outline-none hover:bg-muted focus-visible:bg-muted"
              >
                {labels[SNOOZE_LABEL[s]]}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ----------------------------- Row ----------------------------- */

export interface AnomalyRowProps {
  anomaly: Anomaly;
  style: AnomalySeverityStyle;
  delay: number;
  reduce: boolean;
  canHover: boolean;
  snoozeOptions: AnomalySnooze[];
  labels: AnomalyFeedLabels;
  formatAge: (minutes: number) => string;
  onSnooze: (duration: AnomalySnooze) => void;
  onResolve: () => void;
  onReopen: () => void;
  onInvestigate: () => void;
  ref?: Ref<HTMLLIElement>;
}

export function AnomalyRow({
  anomaly,
  style,
  delay,
  reduce,
  canHover,
  snoozeOptions,
  labels,
  formatAge,
  onSnooze,
  onResolve,
  onReopen,
  onInvestigate,
  ref,
}: AnomalyRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <motion.li
      ref={ref}
      layout={!reduce}
      className="group relative flex flex-col gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center"
      initial={{ opacity: 0, y: reduce ? 0 : -8, scale: reduce ? 1 : 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: reduce ? 1 : 0.97, transition: { duration: 0.14 } }}
      transition={{ ...SPRING_LAYOUT, delay }}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <SeverityBadge severity={anomaly.severity} style={style} labels={labels} className="mt-1.5" />
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={onInvestigate}
            className="block max-w-full truncate rounded text-left font-medium text-foreground text-sm outline-none after:absolute after:inset-0 after:content-[''] focus-visible:ring-2 focus-visible:ring-ring"
          >
            {anomaly.summary}
          </button>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-muted-foreground text-xs">
            <span>{anomaly.metric}</span>
            <SegmentChips segments={anomaly.segments} />
            <span aria-hidden>·</span>
            <span>{formatAge(anomaly.detectedMinutesAgo)}</span>
            {anomaly.status === "snoozed" && anomaly.snoozedFor && (
              <>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1">
                  <AlarmClock className="size-3" aria-hidden />
                  {labels[SNOOZE_LABEL[anomaly.snoozedFor]]}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="relative flex items-center justify-between gap-2 sm:justify-end">
        <AnomalyMiniChart
          anomaly={anomaly}
          style={style}
          pulse={anomaly.status === "open"}
          delay={delay + 0.1}
          label={anomaly.summary}
          className={cn(canHover && "transition-opacity duration-150 group-focus-within:opacity-0 group-hover:opacity-0", menuOpen && "opacity-0")}
        />
        <div
          className={cn(
            "relative z-10",
            canHover &&
              "pointer-events-none absolute right-0 opacity-0 transition-opacity duration-150 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100",
            canHover && menuOpen && "pointer-events-auto opacity-100",
          )}
        >
          <RowActions
            status={anomaly.status}
            metric={anomaly.metric}
            iconOnly={canHover}
            snoozeOptions={snoozeOptions}
            labels={labels}
            onSnooze={onSnooze}
            onResolve={onResolve}
            onReopen={onReopen}
            onInvestigate={onInvestigate}
            onMenuChange={setMenuOpen}
          />
        </div>
      </div>
    </motion.li>
  );
}

/* ----------------------------- Empty ----------------------------- */

export interface AnomalyEmptyIllustrationProps {
  status: AnomalyStatus;
  accentClassName?: string;
  className?: string;
}

export function AnomalyEmptyIllustration({ status, accentClassName = "text-emerald-500", className }: AnomalyEmptyIllustrationProps) {
  return (
    <svg viewBox="0 0 96 64" className={cn("h-16 w-24", className)} aria-hidden="true">
      <path d="M4 44 C 20 36, 32 40, 48 30 S 76 22, 92 18 L92 34 C 76 38, 64 44, 48 46 S 20 54, 4 58 Z" className="fill-muted-foreground/12" />
      <path d="M4 50 C 20 44, 32 46, 48 38 S 76 30, 92 26" fill="none" className="stroke-muted-foreground/60" strokeWidth={1.5} />
      <g className={accentClassName}>
        <circle cx="76" cy="16" r="10" className="fill-current opacity-15" />
        {status === "open" && <path d="M71 16l3.5 3.5L81 13" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />}
        {status === "snoozed" && <path d="M76 11v5l3 2" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />}
        {status === "resolved" && <path d="M72 16h8" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />}
      </g>
    </svg>
  );
}

/* ----------------------------- List ----------------------------- */

export interface AnomalyListProps {
  items: Anomaly[];
  status: AnomalyStatus;
  severityStyles: Record<AnomalySeverity, AnomalySeverityStyle>;
  reduce: boolean;
  canHover: boolean;
  snoozeOptions: AnomalySnooze[];
  labels: AnomalyFeedLabels;
  formatAge: (minutes: number) => string;
  onSnooze: (anomaly: Anomaly, duration: AnomalySnooze) => void;
  onResolve: (anomaly: Anomaly) => void;
  onReopen: (anomaly: Anomaly) => void;
  onInvestigate: (anomaly: Anomaly) => void;
}

export function AnomalyList({
  items,
  status,
  severityStyles,
  reduce,
  canHover,
  snoozeOptions,
  labels,
  formatAge,
  onSnooze,
  onResolve,
  onReopen,
  onInvestigate,
}: AnomalyListProps) {
  const mounted = useRef(false);
  useEffect(() => {
    const t = window.setTimeout(() => {
      mounted.current = true;
    }, 600);
    return () => window.clearTimeout(t);
  }, []);
  const empty = { open: labels.emptyOpen, snoozed: labels.emptySnoozed, resolved: labels.emptyResolved }[status];
  return (
    <ul className="relative min-h-48 space-y-1">
      <AnimatePresence mode="popLayout" initial={false}>
        {items.length === 0 ? (
          <motion.li
            key={`empty-${status}`}
            className="flex flex-col items-center justify-center gap-2 py-10 text-center"
            initial={{ opacity: 0, y: reduce ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={SPRING_LAYOUT}
          >
            <AnomalyEmptyIllustration status={status} />
            <p className="font-medium text-foreground text-sm">{empty}</p>
            <p className="text-muted-foreground text-xs">{labels.emptyHint}</p>
          </motion.li>
        ) : (
          items.map((a, i) => (
            <AnomalyRow
              key={a.id}
              anomaly={a}
              style={severityStyles[a.severity]}
              delay={mounted.current || reduce ? 0 : i * 0.06}
              reduce={reduce}
              canHover={canHover}
              snoozeOptions={snoozeOptions}
              labels={labels}
              formatAge={formatAge}
              onSnooze={(d) => onSnooze(a, d)}
              onResolve={() => onResolve(a)}
              onReopen={() => onReopen(a)}
              onInvestigate={() => onInvestigate(a)}
            />
          ))
        )}
      </AnimatePresence>
    </ul>
  );
}

/* ----------------------------- Header ----------------------------- */

export interface FeedHeaderProps {
  status: AnomalyStatus;
  statuses: AnomalyStatus[];
  counts: Record<AnomalyStatus, number>;
  onStatusChange: (status: AnomalyStatus) => void;
  labels: AnomalyFeedLabels;
}

export function FeedHeader({ status, statuses, counts, onStatusChange, labels }: FeedHeaderProps) {
  const reduce = useReducedMotion();
  const id = useId();
  return (
    <div role="tablist" aria-label={labels.tabs} className="flex rounded-lg bg-muted p-1">
      {statuses.map((s) => {
        const on = s === status;
        return (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onStatusChange(s)}
            className={cn(
              "relative flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
              on ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {on && (
              <motion.span
                layoutId={`${id}-tab`}
                className="absolute inset-0 rounded-md bg-background shadow-sm"
                transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
              />
            )}
            <span className="relative">{labels[s]}</span>
            <RollingCount value={counts[s]} className="relative text-muted-foreground" />
          </button>
        );
      })}
    </div>
  );
}

/* ----------------------------- Undo ----------------------------- */

export interface UndoChipProps {
  notice: AnomalyNotice | null;
  labels: AnomalyFeedLabels;
  reduce: boolean;
  onUndo: () => void;
}

export function UndoChip({ notice, labels, reduce, onUndo }: UndoChipProps) {
  const text = notice
    ? notice.status === "snoozed"
      ? labels.snoozedNotice
      : notice.status === "resolved"
        ? labels.resolvedNotice
        : labels.reopenedNotice
    : "";
  return (
    <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center">
      <AnimatePresence>
        {notice && (
          <motion.div
            key={notice.key}
            className="pointer-events-auto flex items-center gap-3 rounded-full bg-foreground py-1.5 pr-1.5 pl-4 text-background text-sm shadow-lg"
            initial={{ opacity: 0, y: reduce ? 0 : 12, scale: reduce ? 1 : 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduce ? 0 : 8, transition: { duration: 0.14 } }}
            transition={SPRING_PANEL}
          >
            <CheckCircle2 className="size-4" aria-hidden />
            {text}
            <button
              type="button"
              onClick={onUndo}
              className="rounded-full bg-background/15 px-3 py-1 font-medium text-xs outline-none transition-colors hover:bg-background/25 focus-visible:ring-2 focus-visible:ring-background"
            >
              {labels.undo}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ----------------------------- Causes ----------------------------- */

export interface AnomalyCausesProps {
  causes: AnomalyCause[];
  heading: string;
  empty: string;
  reduce: boolean;
}

export function AnomalyCauses({ causes, heading, empty, reduce }: AnomalyCausesProps) {
  return (
    <div>
      <h3 className="mb-2 font-medium text-muted-foreground text-xs">{heading}</h3>
      {causes.length === 0 ? (
        <p className="text-muted-foreground text-sm">{empty}</p>
      ) : (
        <ul className="space-y-1.5">
          {causes.map((c, i) => {
            const Icon = c.kind ? CAUSE_ICON[c.kind] : Zap;
            return (
              <motion.li
                key={c.id}
                className="flex items-center gap-3 rounded-lg border border-border px-3 py-2"
                initial={{ opacity: 0, y: reduce ? 0 : 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...SPRING_LAYOUT, delay: reduce ? 0 : 0.15 + i * 0.05 }}
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <Icon className="size-3.5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1 text-foreground text-sm">{c.label}</span>
                {c.detail && <span className="shrink-0 text-muted-foreground text-xs">{c.detail}</span>}
              </motion.li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ----------------------------- Dialog ----------------------------- */

export interface InvestigateDialogProps {
  anomaly: Anomaly | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExitComplete?: () => void;
  style: AnomalySeverityStyle | null;
  labels: AnomalyFeedLabels;
  formatValue: (value: number, anomaly: Anomaly) => string;
  formatPercent: (share: number) => string;
  formatAge: (minutes: number) => string;
  onResolve: (anomaly: Anomaly) => void;
}

export function InvestigateDialog({
  anomaly,
  open,
  onOpenChange,
  onExitComplete,
  style,
  labels,
  formatValue,
  formatPercent,
  formatAge,
  onResolve,
}: InvestigateDialogProps) {
  const reduce = useReducedMotion() ?? false;
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const restoreRef = useRef<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    setPhase("idle");
    restoreRef.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onOpenChange(false);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      restoreRef.current?.focus?.();
    };
  }, [open, onOpenChange]);

  const resolve = () => {
    if (!anomaly || phase !== "idle") return;
    setPhase("loading");
    window.setTimeout(() => {
      setPhase("done");
      window.setTimeout(() => {
        onResolve(anomaly);
        onOpenChange(false);
      }, 500);
    }, 700);
  };

  if (!mounted) return null;
  const last = anomaly ? lastPoint(anomaly) : undefined;

  return createPortal(
    <AnimatePresence onExitComplete={onExitComplete}>
      {open && anomaly && style && (
        <PresenceGate key="investigate">
          {({ isPresent, gate }) => (
            <>
              <motion.div
                {...gate}
                aria-hidden
                className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                onClick={() => onOpenChange(false)}
              />
              <div inert={!isPresent} className="pointer-events-none fixed inset-x-4 top-1/2 z-50 mx-auto max-w-lg -translate-y-1/2">
                <motion.div
                  {...gate}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby={titleId}
                  className="max-h-[85vh] overflow-y-auto rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-2xl"
                  initial={{ opacity: 0, scale: reduce ? 1 : 0.95, y: reduce ? 0 : 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: reduce ? 1 : 0.97, y: reduce ? 0 : 6, transition: { duration: 0.15 } }}
                  transition={SPRING_PANEL}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <SeverityBadge severity={anomaly.severity} style={style} labels={labels} variant="pill" />
                      <h2 id={titleId} className="mt-2 font-semibold text-foreground text-lg">
                        {anomaly.summary}
                      </h2>
                      <SegmentChips segments={anomaly.segments} className="mt-1.5" />
                    </div>
                    <button
                      ref={closeRef}
                      type="button"
                      aria-label={labels.close}
                      onClick={() => onOpenChange(false)}
                      className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X className="size-4" aria-hidden />
                    </button>
                  </div>
                  <BandChart
                    anomaly={anomaly}
                    style={style}
                    pulse
                    delay={0.1}
                    label={anomaly.summary}
                    width={400}
                    height={140}
                    className="mt-4 h-36 w-full"
                  />
                  <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      { k: labels.deviation, v: formatPercent(deviationShare(anomaly)) },
                      { k: labels.actual, v: last ? formatValue(last.actual, anomaly) : "—" },
                      { k: labels.expected, v: last ? formatValue(last.expected, anomaly) : "—" },
                      { k: labels.detected, v: formatAge(anomaly.detectedMinutesAgo) },
                    ].map((s) => (
                      <div key={s.k} className="rounded-lg bg-muted/60 px-3 py-2">
                        <dt className="text-muted-foreground text-xs">{s.k}</dt>
                        <dd className="mt-0.5 font-semibold text-foreground text-sm tabular-nums">{s.v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-4">
                    <AnomalyCauses causes={anomaly.causes ?? []} heading={labels.causes} empty={labels.noCauses} reduce={reduce} />
                  </div>
                  <div className="mt-5 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenChange(false)}
                      className="h-9 rounded-lg px-3 font-medium text-muted-foreground text-sm outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {labels.close}
                    </button>
                    {anomaly.status !== "resolved" && (
                      <motion.button
                        type="button"
                        onClick={resolve}
                        disabled={phase !== "idle"}
                        whileTap={reduce ? undefined : { scale: 0.97 }}
                        transition={SPRING_SWAP}
                        className="inline-flex h-9 min-w-32 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 font-medium text-primary-foreground text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
                      >
                        <AnimatePresence mode="popLayout" initial={false}>
                          <motion.span
                            key={phase}
                            className="inline-flex items-center gap-1.5"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={SPRING_SWAP}
                          >
                            {phase === "loading" && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
                            {phase === "done" && <Check className="size-3.5" aria-hidden />}
                            {phase === "loading" ? labels.resolving : phase === "done" ? labels.resolvedDone : labels.markResolved}
                          </motion.span>
                        </AnimatePresence>
                      </motion.button>
                    )}
                  </div>
                </motion.div>
              </div>
            </>
          )}
        </PresenceGate>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ----------------------------- Root ----------------------------- */

export interface AnomalyFeedProps {
  anomalies?: Anomaly[];
  liveAnomaly?: Anomaly;
  live?: boolean;
  liveDelayMs?: number;
  status?: AnomalyStatus;
  defaultStatus?: AnomalyStatus;
  onStatusChange?: (status: AnomalyStatus) => void;
  snoozeOptions?: AnomalySnooze[];
  severityStyles?: Partial<Record<AnomalySeverity, AnomalySeverityStyle>>;
  lastCheckedMinutes?: number;
  undoMs?: number;
  formatAge?: (minutes: number) => string;
  formatValue?: (value: number, anomaly: Anomaly) => string;
  formatPercent?: (share: number) => string;
  formatFooter?: (info: AnomalyFooterInfo) => string;
  onSnooze?: (anomaly: Anomaly, duration: AnomalySnooze) => void;
  onResolve?: (anomaly: Anomaly) => void;
  onReopen?: (anomaly: Anomaly) => void;
  onInvestigate?: (anomaly: Anomaly) => void;
  labels?: Partial<AnomalyFeedLabels>;
  className?: string;
}

const DEFAULT_SNOOZE: AnomalySnooze[] = ["1h", "1d", "1w"];

export function AnomalyFeed({
  anomalies = DEFAULT_ANOMALIES,
  liveAnomaly = DEFAULT_LIVE_ANOMALY,
  live = true,
  liveDelayMs = 4000,
  status: statusProp,
  defaultStatus = "open",
  onStatusChange,
  snoozeOptions = DEFAULT_SNOOZE,
  severityStyles: stylesProp,
  lastCheckedMinutes = 1,
  undoMs = 4000,
  formatAge = defaultFormatAge,
  formatValue = defaultFormatValue,
  formatPercent = defaultFormatPercent,
  formatFooter = defaultFormatFooter,
  onSnooze,
  onResolve,
  onReopen,
  onInvestigate,
  labels: labelsProp,
  className,
}: AnomalyFeedProps) {
  const reduce = useReducedMotion() ?? false;
  const canHover = useHoverCapable();
  const labels = { ...DEFAULT_ANOMALY_LABELS, ...labelsProp };
  const styles = { ...DEFAULT_SEVERITY_STYLES, ...stylesProp };
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.3 });

  const [innerStatus, setInnerStatus] = useState(defaultStatus);
  const status = statusProp ?? innerStatus;
  const setStatus = (s: AnomalyStatus) => {
    if (statusProp === undefined) setInnerStatus(s);
    onStatusChange?.(s);
  };

  const feed = useAnomalyFeed({
    anomalies,
    liveAnomaly,
    live,
    active: inView,
    liveDelayMs,
    lastCheckedMinutes,
    noticeMs: undoMs,
  });

  const [investigating, setInvestigating] = useState<Anomaly | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const counts = {
    open: feed.items.filter((a) => a.status === "open").length,
    snoozed: feed.items.filter((a) => a.status === "snoozed").length,
    resolved: feed.items.filter((a) => a.status === "resolved").length,
  };
  const critical = feed.items.filter((a) => a.status === "open" && a.severity === "critical").length;
  const visible = feed.items.filter((a) => a.status === status);
  const current = investigating ? (feed.items.find((a) => a.id === investigating.id) ?? investigating) : null;

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-border border-b px-5 py-4">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-foreground">{labels.title}</h2>
          <span className="inline-flex size-5 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground text-xs tabular-nums">
            {counts.open}
          </span>
        </div>
        <FeedHeader status={status} statuses={STATUSES} counts={counts} onStatusChange={setStatus} labels={labels} />
      </div>
      <div className="p-2 pb-16">
        <AnomalyList
          items={visible}
          status={status}
          severityStyles={styles}
          reduce={reduce}
          canHover={canHover}
          snoozeOptions={snoozeOptions}
          labels={labels}
          formatAge={formatAge}
          onSnooze={(a, d) => {
            feed.move(a.id, "snoozed", d);
            onSnooze?.(a, d);
          }}
          onResolve={(a) => {
            feed.move(a.id, "resolved");
            onResolve?.(a);
          }}
          onReopen={(a) => {
            feed.move(a.id, "open");
            onReopen?.(a);
          }}
          onInvestigate={(a) => {
            setInvestigating(a);
            setDialogOpen(true);
            onInvestigate?.(a);
          }}
        />
      </div>
      <UndoChip notice={feed.notice} labels={labels} reduce={reduce} onUndo={feed.undo} />
      <div className="flex items-center justify-between gap-3 border-border border-t px-5 py-3 text-muted-foreground text-xs">
        <span>{formatFooter({ open: counts.open, critical, checkedMinutesAgo: feed.checked })}</span>
        <button
          type="button"
          onClick={() => {
            feed.simulate();
            setStatus("open");
          }}
          className="inline-flex h-7 items-center gap-1 rounded-md px-2 font-medium text-xs outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Zap className="size-3.5" aria-hidden />
          Simulate anomaly
        </button>
      </div>
      <InvestigateDialog
        anomaly={current}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onExitComplete={() => setInvestigating(null)}
        style={current ? styles[current.severity] : null}
        labels={labels}
        formatValue={formatValue}
        formatPercent={formatPercent}
        formatAge={formatAge}
        onResolve={(a) => {
          feed.move(a.id, "resolved");
          onResolve?.(a);
        }}
      />
    </div>
  );
}
