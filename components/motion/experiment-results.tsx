"use client";

import { AlertTriangle, Check, ChevronDown, FlaskConical, Rocket, ShieldCheck, X } from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { NumberTicker } from "@/components/motion/number-ticker";
import { EASE_OUT, SPRING_LAYOUT, SPRING_PANEL, SPRING_PRESS, SPRING_SWAP } from "@/lib/ease";
import { cn } from "@/lib/utils";

export type ExperimentStatus = "running" | "significant" | "shipped";
export type GuardrailStatus = "ok" | "watch" | "breach";

export interface VariantResult {
  users: number;
  value: number;
  lift: number;
  low: number;
  high: number;
  probability: number;
}

export interface LiftPoint {
  lift: number;
  low: number;
  high: number;
}

export interface ExperimentVariant {
  id: string;
  name: string;
  traffic: number;
  isControl?: boolean;
  dotClassName: string;
}

export interface ExperimentMetric {
  id: string;
  label: string;
  kind: "percent" | "currency";
  decimals: number;
  results: Record<string, VariantResult>;
  trend: LiftPoint[];
}

export interface Guardrail {
  name: string;
  status: GuardrailStatus;
}

export interface Experiment {
  name: string;
  status: ExperimentStatus;
  runtime: string;
  primaryMetricId: string;
  variants: ExperimentVariant[];
  metrics: ExperimentMetric[];
  guardrails: Guardrail[];
}

export interface ExperimentFormatters {
  value: (value: number, metric: ExperimentMetric) => string;
  lift: (lift: number) => string;
  users: (users: number) => string;
}

const DEFAULT_LABELS = {
  running: "Running",
  significant: "Significant",
  shipped: "Shipped",
  users: "users",
  primary: "Primary",
  metricsAriaLabel: "Metric",
  beatControl: "chance to beat control",
  target: "Target",
  control: "Control",
  baseline: "Baseline",
  winner: "Winner",
  lift: "Lift vs control",
  value: "Value",
  confidence: "95% interval",
  ship: "Ship winner",
  shipping: "Shipping…",
  shipTitle: "Ship this variant?",
  shipDescription: "Every user will get the winning variant. The experiment stops collecting data.",
  shipTraffic: "Traffic after shipping",
  cancel: "Cancel",
  confirm: "Ship to 100%",
  shipError: "Shipping failed. Try again.",
  trend: "Cumulative lift",
  trendCaption: "Daily cumulative lift of the leading variant with its 95% band.",
  guardrails: "Guardrails",
  guardrailOk: "Healthy",
  guardrailWatch: "Watch",
  guardrailBreach: "Breach",
  notReady: "Waiting for significance",
};

export type ExperimentResultsLabels = typeof DEFAULT_LABELS;

const trendSeries = (end: number, spread: number): LiftPoint[] =>
  Array.from({ length: 14 }, (_, i) => {
    const t = (i + 1) / 14;
    const lift = end * (0.4 + 0.6 * t) + Math.sin(i * 1.3) * spread * 0.25 * (1 - t);
    const band = spread * (1.6 - t);
    return { lift, low: lift - band, high: lift + band };
  });

const SAMPLE_EXPERIMENT: Experiment = {
  name: "One-page checkout",
  status: "significant",
  runtime: "Day 14 of 21",
  primaryMetricId: "conversion",
  variants: [
    { id: "control", name: "Control", traffic: 34, isControl: true, dotClassName: "bg-zinc-400" },
    { id: "b", name: "Single page", traffic: 33, dotClassName: "bg-blue-500" },
    { id: "c", name: "Express pay first", traffic: 33, dotClassName: "bg-violet-500" },
  ],
  metrics: [
    {
      id: "conversion",
      label: "Conversion",
      kind: "percent",
      decimals: 2,
      results: {
        control: { users: 48210, value: 3.12, lift: 0, low: 0, high: 0, probability: 0 },
        b: { users: 47980, value: 3.41, lift: 9.3, low: 3.1, high: 15.6, probability: 98.6 },
        c: { users: 48022, value: 3.19, lift: 2.2, low: -3.8, high: 8.1, probability: 74.1 },
      },
      trend: trendSeries(9.3, 6),
    },
    {
      id: "aov",
      label: "Order value",
      kind: "currency",
      decimals: 2,
      results: {
        control: { users: 1504, value: 48.2, lift: 0, low: 0, high: 0, probability: 0 },
        b: { users: 1636, value: 49.05, lift: 1.8, low: -2.4, high: 6.1, probability: 79.4 },
        c: { users: 1532, value: 47.31, lift: -1.8, low: -6.2, high: 2.5, probability: 21.7 },
      },
      trend: trendSeries(1.8, 4),
    },
    {
      id: "rpv",
      label: "Revenue / visitor",
      kind: "currency",
      decimals: 2,
      results: {
        control: { users: 48210, value: 1.5, lift: 0, low: 0, high: 0, probability: 0 },
        b: { users: 47980, value: 1.67, lift: 11.3, low: 2.9, high: 19.8, probability: 97.2 },
        c: { users: 48022, value: 1.51, lift: 0.7, low: -6.5, high: 7.9, probability: 56.3 },
      },
      trend: trendSeries(11.3, 8),
    },
  ],
  guardrails: [
    { name: "Payment errors", status: "ok" },
    { name: "Page load p95", status: "watch" },
    { name: "Refund rate", status: "ok" },
  ],
};

const DEFAULT_FORMATTERS: ExperimentFormatters = {
  value: (v, m) => (m.kind === "currency" ? `$${v.toFixed(m.decimals)}` : `${v.toFixed(m.decimals)}%`),
  lift: (l) => `${l > 0 ? "+" : l < 0 ? "−" : ""}${Math.abs(l).toFixed(1)}%`,
  users: (u) => new Intl.NumberFormat("en-US").format(u),
};

const STATUS_TINT: Record<ExperimentStatus, string> = {
  running: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  significant: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  shipped: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
};
const STATUS_DOT: Record<ExperimentStatus, string> = {
  running: "bg-amber-500",
  significant: "bg-blue-500",
  shipped: "bg-emerald-500",
};

export interface ExperimentStatusPillProps {
  status: ExperimentStatus;
  labels: Pick<ExperimentResultsLabels, ExperimentStatus>;
  className?: string;
}

export function ExperimentStatusPill({ status, labels, className }: ExperimentStatusPillProps) {
  const reduce = useReducedMotion();
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 overflow-hidden rounded-full px-2.5 font-medium text-xs transition-colors",
        STATUS_TINT[status],
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", STATUS_DOT[status], status === "running" && "animate-pulse")} />
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={status}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
          transition={SPRING_SWAP}
        >
          {labels[status]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export interface IntervalBarProps {
  low: number;
  high: number;
  estimate: number;
  range: number;
  active: boolean;
  delay?: number;
  baseline?: boolean;
  label?: string;
  className?: string;
}

export function IntervalBar({ low, high, estimate, range, active, delay = 0, baseline = false, label, className }: IntervalBarProps) {
  const reduce = useReducedMotion();
  const pos = (v: number) => 50 + (Math.max(-range, Math.min(range, v)) / range) * 50;
  const positive = low > 0;
  const negative = high < 0;
  const tone = positive ? "bg-emerald-500" : negative ? "bg-rose-500" : "bg-zinc-400 dark:bg-zinc-500";
  const t = reduce ? { duration: 0.2 } : { ...SPRING_LAYOUT, delay };
  const left = active ? pos(low) : 50;
  const right = active ? 100 - pos(high) : 50;
  return (
    <div role="img" aria-label={label} className={cn("relative h-6 w-full", className)}>
      <span aria-hidden className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border" />
      <span aria-hidden className="absolute inset-y-0 left-1/2 w-px bg-foreground/30" />
      {baseline ? (
        <span aria-hidden className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-muted-foreground/60" />
      ) : (
        <>
          <motion.span
            aria-hidden
            className={cn("absolute top-1/2 h-2 -translate-y-1/2 rounded-full opacity-40", tone)}
            initial={false}
            animate={{ left: `${left}%`, right: `${right}%` }}
            transition={t}
          />
          <motion.span
            aria-hidden
            className={cn("absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card", tone)}
            initial={false}
            animate={{ left: `${active ? pos(estimate) : 50}%`, opacity: active ? 1 : 0 }}
            transition={t}
          />
        </>
      )}
    </div>
  );
}

export interface BeatControlMeterProps {
  variant: ExperimentVariant;
  probability: number;
  target: number;
  active: boolean;
  labels: Pick<ExperimentResultsLabels, "target" | "beatControl">;
}

export function BeatControlMeter({ variant, probability, target, active, labels }: BeatControlMeterProps) {
  const reduce = useReducedMotion();
  const met = probability >= target;
  return (
    <div className="rounded-xl bg-muted/50 p-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <NumberTicker
            value={probability}
            decimals={1}
            suffix="%"
            className={cn(
              "font-semibold text-2xl tracking-tight tabular-nums",
              met ? "text-emerald-600 dark:text-emerald-400" : "text-foreground",
            )}
          />
          <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground text-xs">
            <span className={cn("size-2 shrink-0 rounded-full", variant.dotClassName)} />
            <span className="truncate">
              <span className="font-medium text-foreground">{variant.name}</span> {labels.beatControl}
            </span>
          </span>
        </div>
      </div>
      <div className="relative mt-2.5 h-1.5 overflow-visible rounded-full bg-muted">
        <motion.span
          className={cn("absolute inset-y-0 left-0 origin-left rounded-full", met ? "bg-emerald-500" : "bg-blue-500")}
          style={{ width: "100%" }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: active ? probability / 100 : 0 }}
          transition={reduce ? { duration: 0.2 } : { duration: 0.8, ease: EASE_OUT }}
        />
        <span aria-hidden className="absolute -inset-y-1 w-0.5 rounded-full bg-foreground/70" style={{ left: `${target}%` }} />
      </div>
      <div className="relative mt-1.5 h-4 text-[10px] text-muted-foreground">
        <span className="absolute -translate-x-1/2 whitespace-nowrap lowercase" style={{ left: `${Math.min(92, target)}%` }}>
          {labels.target} {target}%
        </span>
      </div>
    </div>
  );
}

export interface VariantRowProps {
  variant: ExperimentVariant;
  result: VariantResult;
  metric: ExperimentMetric;
  range: number;
  active: boolean;
  delay: number;
  dimmed: boolean;
  winner: boolean;
  labels: Pick<ExperimentResultsLabels, "users" | "baseline" | "winner">;
  format: ExperimentFormatters;
}

export function VariantRow({ variant, result, metric, range, active, delay, dimmed, winner, labels, format }: VariantRowProps) {
  const reduce = useReducedMotion();
  const control = variant.isControl === true;
  const liftTone =
    result.low > 0 ? "text-emerald-600 dark:text-emerald-400" : result.high < 0 ? "text-rose-600 dark:text-rose-400" : "text-muted-foreground";
  return (
    <motion.li
      animate={{ opacity: dimmed ? 0.4 : 1, filter: dimmed && !reduce ? "grayscale(1)" : "grayscale(0)" }}
      transition={{ duration: 0.4, ease: EASE_OUT }}
      className="grid grid-cols-[minmax(0,1.3fr)_auto_minmax(0,2fr)_auto] items-center gap-3 py-2.5"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className={cn("size-2 shrink-0 rounded-full", variant.dotClassName)} />
          <span className="truncate font-medium text-foreground text-sm">{variant.name}</span>
          <AnimatePresence>
            {winner && (
              <motion.span
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={SPRING_PRESS}
                className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-1.5 py-0.5 font-medium text-[10px] text-emerald-700 dark:text-emerald-400"
              >
                <Check className="size-2.5" aria-hidden />
                {labels.winner}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <div className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
          {format.users(result.users)} {labels.users} · {variant.traffic}%
        </div>
      </div>
      <NumberTicker
        value={result.value}
        decimals={metric.decimals}
        format={(v) => format.value(v, metric)}
        className="text-right font-medium text-foreground text-sm tabular-nums"
      />
      <IntervalBar
        low={result.low}
        high={result.high}
        estimate={result.lift}
        range={range}
        active={active}
        delay={delay}
        baseline={control}
        label={
          control
            ? labels.baseline
            : `${format.lift(result.lift)}, 95% interval ${format.lift(result.low)} to ${format.lift(result.high)}`
        }
      />
      <div className="flex w-18 justify-end text-right font-medium text-[11px] tabular-nums">
        {control ? (
          <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">{labels.baseline}</span>
        ) : (
          <span
            className={cn(
              "rounded-full px-2 py-0.5",
              result.low > 0
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : result.high < 0
                  ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                  : "bg-muted text-muted-foreground",
            )}
          >
            <NumberTicker value={result.lift} decimals={1} format={format.lift} />
          </span>
        )}
      </div>
    </motion.li>
  );
}

export interface LiftTrendProps {
  points: readonly LiftPoint[];
  viewKey: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  labels: Pick<ExperimentResultsLabels, "trend" | "trendCaption">;
  formatLift: (lift: number) => string;
}

export function LiftTrend({ points, viewKey, open, onOpenChange, labels, formatLift }: LiftTrendProps) {
  const reduce = useReducedMotion();
  const panelId = useId();
  const W = 320;
  const H = 96;
  const lo = Math.min(0, ...points.map((p) => p.low));
  const hi = Math.max(0, ...points.map((p) => p.high));
  const span = hi - lo || 1;
  const x = (i: number) => (points.length > 1 ? (i / (points.length - 1)) * W : W / 2);
  const y = (v: number) => H - ((v - lo) / span) * H;
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.lift)}`).join(" ");
  const band = `${points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.high)}`).join(" ")} ${[...points]
    .reverse()
    .map((p, i) => `L${x(points.length - 1 - i)},${y(p.low)}`)
    .join(" ")} Z`;
  const latest = points[points.length - 1];
  return (
    <div className="rounded-xl border border-border">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onOpenChange(!open)}
        className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="font-medium text-foreground">{labels.trend}</span>
        <span className="flex items-center gap-2 text-muted-foreground tabular-nums">
          {latest ? formatLift(latest.lift) : "—"}
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={reduce ? { duration: 0 } : SPRING_PRESS}>
            <ChevronDown className="size-3.5" aria-hidden />
          </motion.span>
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0, transition: { duration: 0.18 } }}
            transition={reduce ? { duration: 0.15 } : SPRING_PANEL}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3">
              <svg viewBox={`0 0 ${W} ${H}`} className="h-24 w-full overflow-visible" preserveAspectRatio="none" aria-hidden="true">
                <line x1={0} x2={W} y1={y(0)} y2={y(0)} className="stroke-border" strokeDasharray="3 3" />
                <motion.path
                  key={`band-${viewKey}`}
                  d={band}
                  className="fill-blue-500/15"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: reduce ? 0 : 0.2 }}
                />
                <motion.path
                  key={`line-${viewKey}`}
                  d={line}
                  fill="none"
                  className="stroke-blue-500"
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                  initial={{ pathLength: reduce ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, ease: EASE_OUT }}
                />
              </svg>
              <p className="mt-1.5 text-[11px] text-muted-foreground">{labels.trendCaption}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export interface ShipDialogProps {
  winner: ExperimentVariant;
  variants: readonly ExperimentVariant[];
  onConfirm: () => void;
  onCancel: () => void;
  labels: Pick<ExperimentResultsLabels, "shipTitle" | "shipDescription" | "shipTraffic" | "cancel" | "confirm">;
}

export function ShipDialog({ winner, variants, onConfirm, onCancel, labels }: ShipDialogProps) {
  const reduce = useReducedMotion();
  const titleId = useId();
  const confirmRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef(onCancel);
  useLayoutEffect(() => {
    cancelRef.current = onCancel;
  });
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    confirmRef.current?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") cancelRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, []);
  return (
    <>
      <motion.button
        type="button"
        aria-label={labels.cancel}
        tabIndex={-1}
        onClick={onCancel}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.15 } }}
        className="absolute inset-0 z-20 cursor-default rounded-2xl bg-background/70 backdrop-blur-[2px]"
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 4, transition: { duration: 0.15 } }}
        transition={SPRING_PANEL}
        className="absolute inset-x-4 top-1/2 z-30 mx-auto max-w-sm -translate-y-1/2 rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-xl"
      >
        <div className="flex items-start justify-between gap-2">
          <h4 id={titleId} className="font-semibold text-sm">
            {labels.shipTitle}
          </h4>
          <button
            type="button"
            onClick={onCancel}
            aria-label={labels.cancel}
            className="rounded-md p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <p className="mt-1 text-muted-foreground text-xs">{labels.shipDescription}</p>
        <p className="mt-3 font-medium text-[11px] text-muted-foreground uppercase tracking-wide">{labels.shipTraffic}</p>
        <ul className="mt-1.5 space-y-1.5">
          {variants.map((v, i) => {
            const after = v.id === winner.id ? 100 : 0;
            return (
              <li key={v.id} className="flex items-center gap-2 text-xs">
                <span className={cn("size-2 shrink-0 rounded-full", v.dotClassName)} />
                <span className="w-28 truncate text-foreground">{v.name}</span>
                <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <motion.span
                    className={cn("absolute inset-y-0 left-0 w-full origin-left rounded-full", v.dotClassName)}
                    initial={{ scaleX: v.traffic / 100 }}
                    animate={{ scaleX: after / 100 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT, delay: 0.15 + i * 0.05 }}
                  />
                </span>
                <span className="w-16 text-right text-muted-foreground tabular-nums">
                  {v.traffic}% → <span className="font-medium text-foreground">{after}%</span>
                </span>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-3 py-1.5 font-medium text-muted-foreground text-xs hover:bg-muted hover:text-foreground"
          >
            {labels.cancel}
          </button>
          <motion.button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            whileTap={reduce ? undefined : { scale: 0.96 }}
            transition={SPRING_PRESS}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 font-medium text-primary-foreground text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover"
          >
            <Rocket className="size-3.5" aria-hidden />
            {labels.confirm}
          </motion.button>
        </div>
      </motion.div>
    </>
  );
}

export interface ExperimentResultsProps {
  experiment?: Experiment;
  labels?: Partial<ExperimentResultsLabels>;
  formatters?: Partial<ExperimentFormatters>;
  target?: number;
  defaultMetricId?: string;
  defaultTrendOpen?: boolean;
  onShip?: (winnerId: string) => void | Promise<void>;
  onMetricChange?: (metricId: string) => void;
  className?: string;
}

const GUARD_STYLE: Record<GuardrailStatus, { icon: typeof Check; className: string }> = {
  ok: { icon: ShieldCheck, className: "text-emerald-600 dark:text-emerald-400" },
  watch: { icon: AlertTriangle, className: "text-amber-600 dark:text-amber-400" },
  breach: { icon: AlertTriangle, className: "text-rose-600 dark:text-rose-400" },
};

export function ExperimentResults({
  experiment = SAMPLE_EXPERIMENT,
  labels: labelsProp,
  formatters,
  target = 95,
  defaultMetricId,
  defaultTrendOpen = false,
  onShip,
  onMetricChange,
  className,
}: ExperimentResultsProps) {
  const reduce = useReducedMotion();
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const format = { ...DEFAULT_FORMATTERS, ...formatters };
  const tabsId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { once: true, amount: 0.3 });
  const [metricId, setMetricId] = useState(defaultMetricId ?? experiment.primaryMetricId);
  const [trendOpen, setTrendOpen] = useState(defaultTrendOpen);
  const [status, setStatus] = useState<ExperimentStatus>(experiment.status);
  const [shippedId, setShippedId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  const metric = experiment.metrics.find((m) => m.id === metricId) ?? experiment.metrics[0];
  const primary = experiment.metrics.find((m) => m.id === experiment.primaryMetricId) ?? metric;
  const challengers = experiment.variants.filter((v) => !v.isControl);

  const leaderOf = (m: ExperimentMetric | undefined) =>
    challengers.reduce<ExperimentVariant | undefined>(
      (best, v) => ((m?.results[v.id]?.probability ?? 0) > (best ? (m?.results[best.id]?.probability ?? 0) : -1) ? v : best),
      undefined,
    );
  const leader = leaderOf(metric);
  const primaryLeader = leaderOf(primary);
  const primaryProb = primaryLeader ? (primary?.results[primaryLeader.id]?.probability ?? 0) : 0;
  const canShip = status !== "shipped" && primaryLeader !== undefined && primaryProb >= target;

  const range = metric
    ? Math.max(5, ...Object.values(metric.results).flatMap((r) => [Math.abs(r.low), Math.abs(r.high)])) * 1.15
    : 10;

  const chooseMetric = (id: string) => {
    setMetricId(id);
    onMetricChange?.(id);
  };

  const confirmShip = async () => {
    if (!primaryLeader) return;
    setDialogOpen(false);
    setPending(true);
    setError(false);
    try {
      await onShip?.(primaryLeader.id);
      setShippedId(primaryLeader.id);
      setStatus("shipped");
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  };

  const healthyCount = experiment.guardrails.filter((g) => g.status === "ok").length;

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:p-5",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
            <FlaskConical className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate font-semibold text-foreground text-sm">{experiment.name}</h3>
              <ExperimentStatusPill status={status} labels={labels} />
            </div>
            <p className="mt-0.5 text-muted-foreground text-xs">{experiment.runtime}</p>
          </div>
        </div>
        {status !== "shipped" && (
          <motion.button
            type="button"
            disabled={!canShip || pending}
            onClick={() => setDialogOpen(true)}
            whileTap={reduce || !canShip ? undefined : { scale: 0.96 }}
            transition={SPRING_PRESS}
            title={canShip ? undefined : labels.notReady}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-blue-600 px-3.5 py-1.5 font-medium text-white text-xs shadow-sm outline-none transition-colors hover:bg-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Rocket className="size-3.5" aria-hidden />
            {pending ? labels.shipping : labels.ship}
          </motion.button>
        )}
      </div>

      <div role="tablist" aria-label={labels.metricsAriaLabel} className="mt-4 flex w-fit max-w-full overflow-x-auto rounded-lg bg-muted p-0.5">
        {experiment.metrics.map((m) => {
          const selected = m.id === metric?.id;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => chooseMetric(m.id)}
              className={cn(
                "relative flex shrink-0 items-center gap-1 rounded-md px-3 py-1 font-medium text-xs transition-colors",
                selected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {selected && (
                <motion.span
                  layoutId={`${tabsId}-pill`}
                  transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                  className="absolute inset-0 rounded-md bg-background shadow-sm"
                />
              )}
              <span className="relative">{m.label}</span>
              {m.id === experiment.primaryMetricId && (
                <span className="relative rounded bg-foreground/10 px-1 text-[9px] uppercase tracking-wide">{labels.primary}</span>
              )}
            </button>
          );
        })}
      </div>

      {leader && metric && (
        <div className="mt-3">
          <BeatControlMeter
            variant={leader}
            probability={metric.results[leader.id]?.probability ?? 0}
            target={target}
            active={inView}
            labels={labels}
          />
        </div>
      )}

      {metric && (
        <div className="mt-3">
          <div className="grid grid-cols-[minmax(0,1.3fr)_auto_minmax(0,2fr)_auto] gap-3 border-border border-b pb-1.5 text-[10px] text-muted-foreground uppercase tracking-wide">
            <span>{labels.control}</span>
            <span className="text-right">{labels.value}</span>
            <span className="flex items-center justify-between tabular-nums">
              <span>-{Math.round(range)}%</span>
              <span>0</span>
              <span>+{Math.round(range)}%</span>
            </span>
            <span className="w-18 text-right">{labels.lift}</span>
          </div>
          <ul className="divide-y divide-border">
            {experiment.variants.map((v, i) => {
              const result = metric.results[v.id];
              if (!result) return null;
              return (
                <VariantRow
                  key={v.id}
                  variant={v}
                  result={result}
                  metric={metric}
                  range={range}
                  active={inView}
                  delay={reduce ? 0 : 0.1 + i * 0.08}
                  dimmed={shippedId !== null && v.id !== shippedId}
                  winner={shippedId === v.id}
                  labels={labels}
                  format={format}
                />
              );
            })}
          </ul>
        </div>
      )}

      {metric && (
        <div className="mt-3">
          <LiftTrend
            points={metric.trend}
            viewKey={metric.id}
            open={trendOpen}
            onOpenChange={setTrendOpen}
            labels={labels}
            formatLift={format.lift}
          />
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-border border-t pt-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="text-muted-foreground">
            {labels.guardrails} {healthyCount}/{experiment.guardrails.length}
          </span>
          {experiment.guardrails.map((g) => {
            const style = GUARD_STYLE[g.status];
            const Icon = style.icon;
            const name = g.status === "ok" ? labels.guardrailOk : g.status === "watch" ? labels.guardrailWatch : labels.guardrailBreach;
            return (
              <span key={g.name} className={cn("inline-flex items-center gap-1", style.className)} title={name}>
                <Icon className="size-3.5" aria-hidden />
                <span className="text-foreground">{g.name}</span>
                <span className="sr-only">: {name}</span>
              </span>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <AnimatePresence>
            {error && (
              <motion.span
                role="alert"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-rose-600 text-xs dark:text-rose-400"
              >
                {labels.shipError}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {dialogOpen && primaryLeader && (
          <ShipDialog
            winner={primaryLeader}
            variants={experiment.variants}
            onConfirm={confirmShip}
            onCancel={() => setDialogOpen(false)}
            labels={labels}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
