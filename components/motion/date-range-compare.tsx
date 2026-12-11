"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDownRight, ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { NumberTicker } from "@/components/motion/number-ticker";
import { Switch } from "@/components/motion/switch";
import { EASE_OUT, SPRING_LAYOUT, SPRING_PANEL, SPRING_SWAP } from "@/lib/ease";
import { cn } from "@/lib/utils";

/* ----------------------------- Types ----------------------------- */

export type CompareMode = "previous-period" | "previous-year";
export type KpiFormat = "number" | "currency" | "percent" | "duration";

export interface CompareDateRange {
  from: string;
  to: string;
}

export interface CompareRangePreset {
  id: string;
  label: string;
  days: number;
}

export interface DateRangeCompareValue {
  preset: string;
  range: CompareDateRange;
  compare: boolean;
  compareMode: CompareMode;
}

export interface KpiDefinition {
  id: string;
  label: string;
  format: KpiFormat;
  aggregate: "sum" | "average";
  base: number;
  trend: number;
  noise: number;
  strokeClassName: string;
}

export interface KpiSnapshot {
  id: string;
  value: number;
  previous: number;
  series: number[];
  previousSeries: number[];
}

export type KpiFormatters = Record<KpiFormat, (value: number) => string>;

export type KpiDataFunction = (
  kpi: KpiDefinition,
  range: CompareDateRange,
  comparison: CompareDateRange,
) => KpiSnapshot;

export interface DateRangeCompareLabels {
  presets: string;
  custom: string;
  calendar: string;
  compare: string;
  previousPeriod: string;
  previousYear: string;
  compareMode: string;
  versus: string;
  day: string;
  days: string;
  previousMonth: string;
  nextMonth: string;
  kpis: string;
}

/* ----------------------------- Defaults ----------------------------- */

export const DEFAULT_DATE_RANGE_LABELS: DateRangeCompareLabels = {
  presets: "Date range presets",
  custom: "Custom",
  calendar: "Choose a date range",
  compare: "Compare",
  previousPeriod: "Previous period",
  previousYear: "Previous year",
  compareMode: "Compare against",
  versus: "vs",
  day: "day",
  days: "days",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  kpis: "Key metrics",
};

export const DEFAULT_COMPARE_PRESETS: CompareRangePreset[] = [
  { id: "7d", label: "7d", days: 7 },
  { id: "30d", label: "30d", days: 30 },
  { id: "90d", label: "90d", days: 90 },
  { id: "ytd", label: "YTD", days: 0 },
];

export const DEFAULT_KPIS: KpiDefinition[] = [
  {
    id: "visitors",
    label: "Visitors",
    format: "number",
    aggregate: "sum",
    base: 4200,
    trend: 0.0018,
    noise: 0.14,
    strokeClassName: "stroke-sky-400",
  },
  {
    id: "revenue",
    label: "Revenue",
    format: "currency",
    aggregate: "sum",
    base: 3100,
    trend: 0.0024,
    noise: 0.2,
    strokeClassName: "stroke-emerald-500",
  },
  {
    id: "conversion",
    label: "Conversion",
    format: "percent",
    aggregate: "average",
    base: 3.4,
    trend: 0.0008,
    noise: 0.1,
    strokeClassName: "stroke-amber-500",
  },
  {
    id: "session",
    label: "Avg. session",
    format: "duration",
    aggregate: "average",
    base: 184,
    trend: -0.0004,
    noise: 0.08,
    strokeClassName: "stroke-rose-500",
  },
];

const DEFAULT_TODAY = "2026-11-28";

/* ----------------------------- Date utils (UTC) ----------------------------- */

const DAY = 86_400_000;
const toMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => toIso(toMs(iso) + n * DAY);
const daysBetween = (a: string, b: string) => Math.round((toMs(b) - toMs(a)) / DAY) + 1;

function shiftYear(iso: string, n: number) {
  const d = new Date(toMs(iso));
  d.setUTCFullYear(d.getUTCFullYear() + n);
  return toIso(d.getTime());
}

export function presetRange(preset: CompareRangePreset, today: string): CompareDateRange {
  if (preset.days <= 0) return { from: `${today.slice(0, 4)}-01-01`, to: today };
  return { from: addDays(today, -(preset.days - 1)), to: today };
}

export function comparisonRange(range: CompareDateRange, mode: CompareMode): CompareDateRange {
  if (mode === "previous-year") {
    return { from: shiftYear(range.from, -1), to: shiftYear(range.to, -1) };
  }
  const len = daysBetween(range.from, range.to);
  return { from: addDays(range.from, -len), to: addDays(range.from, -1) };
}

function formatRange(range: CompareDateRange, locale: string, currentYear?: string) {
  const showYear = range.from.slice(0, 4) !== currentYear || range.to.slice(0, 4) !== currentYear;
  const fmt = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: showYear ? "numeric" : undefined,
    timeZone: "UTC",
  });
  if (range.from === range.to) return fmt.format(toMs(range.from));
  return `${fmt.format(toMs(range.from))} – ${fmt.format(toMs(range.to))}`;
}

/* ----------------------------- Sample data ----------------------------- */

function hash(n: number) {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function sampleDay(kpi: KpiDefinition, ms: number) {
  const day = Math.floor(ms / DAY);
  const seed = kpi.id.split("").reduce((s, c) => s + c.charCodeAt(0), 0);
  const trend = kpi.base * (1 + kpi.trend * (day - 20_000));
  const weekly = 1 + 0.06 * Math.sin((day / 7) * Math.PI * 2);
  return Math.max(0, trend * weekly * (1 + (hash(day + seed) - 0.5) * 2 * kpi.noise));
}

function bucketed(kpi: KpiDefinition, range: CompareDateRange, buckets: number) {
  const len = daysBetween(range.from, range.to);
  const days = Array.from({ length: len }, (_, i) => sampleDay(kpi, toMs(range.from) + i * DAY));
  const n = Math.min(buckets, len);
  const series = Array.from({ length: n }, (_, b) => {
    const slice = days.slice(Math.floor((b * len) / n), Math.floor(((b + 1) * len) / n));
    return slice.reduce((s, v) => s + v, 0) / Math.max(1, slice.length);
  });
  const total = days.reduce((s, v) => s + v, 0);
  return { series, value: kpi.aggregate === "sum" ? total : total / Math.max(1, len) };
}

export const sampleKpiData: KpiDataFunction = (kpi, range, comparison) => {
  const len = daysBetween(range.from, range.to);
  const buckets = Math.max(2, Math.min(24, len));
  const cur = bucketed(kpi, range, buckets);
  const prev = bucketed(kpi, comparison, cur.series.length);
  return {
    id: kpi.id,
    value: cur.value,
    previous: prev.value,
    series: cur.series,
    previousSeries: prev.series,
  };
};

const DEFAULT_FORMATTERS: KpiFormatters = {
  number: (v) => Math.round(v).toLocaleString("en-US"),
  currency: (v) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v),
  percent: (v) => `${v.toFixed(2)}%`,
  duration: (v) => `${Math.floor(v / 60)}m ${String(Math.round(v % 60)).padStart(2, "0")}s`,
};

/* ----------------------------- useDateRangeValue ----------------------------- */

export interface UseDateRangeValueOptions {
  value?: DateRangeCompareValue;
  defaultValue: DateRangeCompareValue;
  onChange?: (value: DateRangeCompareValue) => void;
}

export function useDateRangeValue({ value, defaultValue, onChange }: UseDateRangeValueOptions) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const controlled = value !== undefined;
  const update = (patch: Partial<DateRangeCompareValue>) => {
    const next = { ...current, ...patch };
    if (!controlled) setInner(next);
    onChange?.(next);
  };
  return [current, update] as const;
}

/* ----------------------------- ChangePill ----------------------------- */

export interface ChangePillProps {
  from: number;
  to: number;
  className?: string;
}

export function ChangePill({ from, to, className }: ChangePillProps) {
  const change = from === 0 ? 0 : (to - from) / Math.abs(from);
  const up = change >= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium text-[11px] tabular-nums",
        up
          ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
          : "bg-rose-500/12 text-rose-600 dark:text-rose-400",
        className,
      )}
    >
      {up ? <ArrowUpRight className="size-3" aria-hidden /> : <ArrowDownRight className="size-3" aria-hidden />}
      {`${up ? "+" : ""}${(change * 100).toFixed(1)}%`}
    </span>
  );
}

/* ----------------------------- Sparkline ----------------------------- */

export interface KpiSparklineProps {
  values: readonly number[];
  previousValues: readonly number[];
  showPrevious: boolean;
  drawKey: string;
  strokeClassName: string;
  className?: string;
}

const SW = 120;
const SH = 36;

function linePath(values: readonly number[], lo: number, hi: number) {
  if (values.length === 0) return "";
  const span = hi - lo || 1;
  return values
    .map((v, i) => {
      const x = values.length === 1 ? SW / 2 : (i / (values.length - 1)) * SW;
      const y = SH - 2 - ((v - lo) / span) * (SH - 4);
      return `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

export function KpiSparkline({
  values,
  previousValues,
  showPrevious,
  drawKey,
  strokeClassName,
  className,
}: KpiSparklineProps) {
  const reduce = useReducedMotion();
  const all = showPrevious ? [...values, ...previousValues] : [...values];
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  return (
    <svg
      viewBox={`0 0 ${SW} ${SH}`}
      preserveAspectRatio="none"
      className={cn("h-9 w-full overflow-visible", className)}
      aria-hidden="true"
    >
      <AnimatePresence>
        {showPrevious && (
          <motion.path
            key={`prev-${drawKey}`}
            d={linePath(previousValues, lo, hi)}
            fill="none"
            className="stroke-muted-foreground/50"
            strokeWidth={1.25}
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.3, delay: reduce ? 0 : 0.25 }}
          />
        )}
      </AnimatePresence>
      <motion.path
        key={`cur-${drawKey}`}
        d={linePath(values, lo, hi)}
        fill="none"
        className={strokeClassName}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        initial={reduce ? { opacity: 0 } : { pathLength: 0 }}
        animate={reduce ? { opacity: 1 } : { pathLength: 1 }}
        transition={{ duration: reduce ? 0.2 : 0.7, ease: EASE_OUT }}
      />
    </svg>
  );
}

/* ----------------------------- KpiCard ----------------------------- */

export interface KpiCardProps {
  kpi: KpiDefinition;
  snapshot: KpiSnapshot;
  compare: boolean;
  drawKey: string;
  formatters: KpiFormatters;
  index: number;
  className?: string;
}

export function KpiCard({ kpi, snapshot, compare, drawKey, formatters, index, className }: KpiCardProps) {
  const reduce = useReducedMotion();
  const format = formatters[kpi.format];
  return (
    <motion.li
      className={cn("flex flex-col gap-2 rounded-xl border border-border bg-card p-4", className)}
      initial={{ opacity: 0, y: reduce ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...SPRING_LAYOUT, delay: index * 0.05 }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground text-xs">{kpi.label}</span>
        <AnimatePresence initial={false}>
          {compare && (
            <motion.span
              initial={{ opacity: 0, scale: reduce ? 1 : 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: reduce ? 1 : 0.8, transition: { duration: 0.12 } }}
              transition={SPRING_SWAP}
            >
              <ChangePill from={snapshot.previous} to={snapshot.value} />
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <div className="font-semibold text-foreground text-xl tracking-tight">
        <NumberTicker
          value={snapshot.value}
          decimals={kpi.format === "percent" ? 2 : 0}
          format={format}
          startOnView={false}
        />
      </div>
      <AnimatePresence initial={false}>
        {compare && (
          <motion.span
            className="text-[11px] text-muted-foreground tabular-nums"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
          >
            {format(snapshot.previous)}
          </motion.span>
        )}
      </AnimatePresence>
      <KpiSparkline
        values={snapshot.series}
        previousValues={snapshot.previousSeries}
        showPrevious={compare}
        drawKey={drawKey}
        strokeClassName={kpi.strokeClassName}
      />
    </motion.li>
  );
}

/* ----------------------------- CompareControl ----------------------------- */

export interface CompareControlProps {
  compare: boolean;
  compareMode: CompareMode;
  range: CompareDateRange;
  locale: string;
  currentYear?: string;
  labels: Pick<DateRangeCompareLabels, "compare" | "compareMode" | "previousPeriod" | "previousYear" | "versus">;
  onCompareChange: (compare: boolean) => void;
  onCompareModeChange: (mode: CompareMode) => void;
  className?: string;
}

export function CompareControl({
  compare,
  compareMode,
  range,
  locale,
  currentYear,
  labels,
  onCompareChange,
  onCompareModeChange,
  className,
}: CompareControlProps) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const modes: { id: CompareMode; label: string }[] = [
    { id: "previous-period", label: labels.previousPeriod },
    { id: "previous-year", label: labels.previousYear },
  ];
  const current = comparisonRange(range, compareMode);

  return (
    <div ref={rootRef} className={cn("relative flex items-center gap-2", className)}>
      <Switch checked={compare} onCheckedChange={onCompareChange} ariaLabel={labels.compare} />
      <span className="font-medium text-foreground text-sm">{labels.compare}</span>
      <button
        type="button"
        disabled={!compare}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={labels.compareMode}
        onClick={() => setOpen((o) => !o)}
        className="h-8 rounded-lg px-2 text-muted-foreground text-xs tabular-nums outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
      >
        {`${labels.versus} ${formatRange(current, locale, currentYear)}`}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            role="menu"
            className="absolute top-full right-0 z-30 mt-2 w-64 origin-top-right rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg"
            initial={{ opacity: 0, scale: reduce ? 1 : 0.95, y: reduce ? 0 : -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.97, transition: { duration: 0.12 } }}
            transition={SPRING_PANEL}
          >
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                role="menuitemradio"
                aria-checked={compareMode === m.id}
                onClick={() => {
                  onCompareModeChange(m.id);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full flex-col items-start rounded-lg px-3 py-2 text-left outline-none transition-colors hover:bg-muted focus-visible:bg-muted",
                  compareMode === m.id && "bg-muted",
                )}
              >
                <span className="font-medium text-sm">{m.label}</span>
                <span className="text-muted-foreground text-xs tabular-nums">
                  {formatRange(comparisonRange(range, m.id), locale, currentYear)}
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ----------------------------- RangeCalendar ----------------------------- */

export interface RangeCalendarProps {
  range: CompareDateRange;
  max: string;
  min?: string;
  locale: string;
  labels: Pick<DateRangeCompareLabels, "day" | "calendar" | "previousMonth" | "nextMonth" | "days">;
  onRangeChange: (range: CompareDateRange) => void;
  className?: string;
}

function monthStart(iso: string) {
  return `${iso.slice(0, 7)}-01`;
}
function addMonths(iso: string, n: number) {
  const d = new Date(toMs(iso));
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  return toIso(d.getTime());
}

function MonthGrid({
  start,
  locale,
  draft,
  hover,
  max,
  min,
  onPick,
  onHover,
}: {
  start: string;
  locale: string;
  draft: { from: string; to: string | null };
  hover: string | null;
  max: string;
  min?: string;
  onPick: (iso: string) => void;
  onHover: (iso: string | null) => void;
}) {
  const first = new Date(toMs(start));
  const lead = first.getUTCDay();
  const count = daysBetween(start, addDays(addMonths(start, 1), -1));
  const cells: (string | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: count }, (_, i) => addDays(start, i)),
  ];
  const end = draft.to ?? hover ?? draft.from;
  const [lo, hi] = draft.from <= end ? [draft.from, end] : [end, draft.from];
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" }).format(toMs("2026-11-01") + i * DAY),
  );
  return (
    <div className="w-60">
      <div className="mb-2 text-center font-medium text-foreground text-sm">
        {new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(toMs(start))}
      </div>
      <div className="grid grid-cols-7 text-center text-[11px] text-muted-foreground">
        {weekdays.map((w, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: weekday letters repeat
          <span key={i} className="py-1">
            {w}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5" onPointerLeave={() => onHover(null)}>
        {cells.map((iso, i) => {
          if (!iso) {
            // biome-ignore lint/suspicious/noArrayIndexKey: leading blanks
            return <span key={`b${i}`} />;
          }
          const disabled = iso > max || (min !== undefined && iso < min);
          const inRange = iso >= lo && iso <= hi;
          const edge = iso === lo || iso === hi;
          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              aria-pressed={edge}
              aria-label={new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" }).format(toMs(iso))}
              onClick={() => onPick(iso)}
              onPointerEnter={() => onHover(iso)}
              onFocus={() => onHover(iso)}
              className={cn(
                "relative h-8 text-xs tabular-nums outline-none transition-colors focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-30",
                inRange && !edge && "bg-primary/10 text-foreground",
                iso === lo && "rounded-l-lg",
                iso === hi && "rounded-r-lg",
                edge ? "bg-primary font-medium text-primary-foreground" : "rounded-lg text-foreground hover:bg-muted",
              )}
            >
              {Number(iso.slice(8))}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function RangeCalendar({ range, max, min, locale, labels, onRangeChange, className }: RangeCalendarProps) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => addMonths(monthStart(range.to), -1));
  const [draft, setDraft] = useState<{ from: string; to: string | null }>(range);
  const [hover, setHover] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const toggle = () => {
    if (!open) {
      setDraft(range);
      setView(addMonths(monthStart(range.to), -1));
    }
    setOpen((o) => !o);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pick = (iso: string) => {
    if (draft.to !== null) {
      setDraft({ from: iso, to: null });
      return;
    }
    const next = draft.from <= iso ? { from: draft.from, to: iso } : { from: iso, to: draft.from };
    setDraft(next);
    onRangeChange(next);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const len = daysBetween(range.from, range.to);
  const canNext = addMonths(view, 2) <= monthStart(max) || addMonths(view, 1) < monthStart(max);
  const canPrev = min === undefined || view > monthStart(min);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
        className={cn(
          "flex h-9 items-center gap-2 rounded-lg border border-border bg-background px-3 text-foreground text-sm outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
        <span className="tabular-nums">{formatRange(range, locale, max.slice(0, 4))}</span>
        <span className="text-muted-foreground text-xs tabular-nums">
          {`${len} ${len === 1 ? labels.day : labels.days}`}
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            role="dialog"
            aria-label={labels.calendar}
            className="absolute top-full left-0 z-30 mt-2 origin-top-left rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-xl"
            initial={{ opacity: 0, scale: reduce ? 1 : 0.95, y: reduce ? 0 : -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.97, transition: { duration: 0.14 } }}
            transition={SPRING_PANEL}
          >
            <div className="relative flex flex-col gap-4 sm:flex-row">
              <button
                type="button"
                aria-label={labels.previousMonth}
                disabled={!canPrev}
                onClick={() => setView((v) => addMonths(v, -1))}
                className="absolute top-0 left-0 flex size-6 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-30"
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                aria-label={labels.nextMonth}
                disabled={!canNext}
                onClick={() => setView((v) => addMonths(v, 1))}
                className="absolute top-0 right-0 flex size-6 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-30"
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
              {[view, addMonths(view, 1)].map((m) => (
                <MonthGrid
                  key={m}
                  start={m}
                  locale={locale}
                  draft={draft}
                  hover={draft.to === null ? hover : null}
                  max={max}
                  min={min}
                  onPick={pick}
                  onHover={setHover}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ----------------------------- DateRangeBar ----------------------------- */

export interface DateRangeBarProps {
  value?: DateRangeCompareValue;
  defaultValue?: DateRangeCompareValue;
  onChange?: (value: DateRangeCompareValue) => void;
  presets?: CompareRangePreset[];
  today?: string;
  min?: string;
  locale?: string;
  labels?: Partial<DateRangeCompareLabels>;
  className?: string;
}

function defaultValueFor(presets: CompareRangePreset[], today: string): DateRangeCompareValue {
  const p = presets.find((x) => x.id === "30d") ?? presets[0];
  return {
    preset: p?.id ?? "custom",
    range: p ? presetRange(p, today) : { from: addDays(today, -29), to: today },
    compare: true,
    compareMode: "previous-period",
  };
}

interface BarInnerProps {
  value: DateRangeCompareValue;
  update: (patch: Partial<DateRangeCompareValue>) => void;
  presets: CompareRangePreset[];
  today: string;
  min?: string;
  locale: string;
  labels: DateRangeCompareLabels;
  className?: string;
}

function BarInner({ value, update, presets, today, min, locale, labels, className }: BarInnerProps) {
  const reduce = useReducedMotion();
  const tabId = useId();
  const tabs = [...presets.map((p) => ({ id: p.id, label: p.label })), { id: "custom", label: labels.custom }];
  return (
    <div className={cn("flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-1.5 shadow-sm", className)}>
      <div role="tablist" aria-label={labels.presets} className="flex rounded-xl bg-muted/70 p-0.5">
        {tabs.map((t) => {
          const on = value.preset === t.id;
          const preset = presets.find((p) => p.id === t.id);
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => {
                if (preset) update({ preset: preset.id, range: presetRange(preset, today) });
                else update({ preset: "custom" });
              }}
              className={cn(
                "relative rounded-md px-3 py-1 font-medium text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                on ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {on && (
                <motion.span
                  layoutId={`${tabId}-pill`}
                  className="absolute inset-0 rounded-md bg-background shadow-sm"
                  transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                />
              )}
              <span className="relative">{t.label}</span>
            </button>
          );
        })}
      </div>
      <span aria-hidden className="hidden h-5 w-px bg-border sm:block" />
      <RangeCalendar
        range={value.range}
        max={today}
        min={min}
        locale={locale}
        labels={labels}
        onRangeChange={(range) => update({ preset: "custom", range })}
      />
      <span aria-hidden className="hidden h-5 w-px bg-border sm:block" />
      <CompareControl
        className="ml-auto"
        compare={value.compare}
        compareMode={value.compareMode}
        range={value.range}
        locale={locale}
        currentYear={today.slice(0, 4)}
        labels={labels}
        onCompareChange={(compare) => update({ compare })}
        onCompareModeChange={(compareMode) => update({ compareMode })}
      />
    </div>
  );
}

export function DateRangeBar({
  value: valueProp,
  defaultValue,
  onChange,
  presets = DEFAULT_COMPARE_PRESETS,
  today = DEFAULT_TODAY,
  min,
  locale = "en-US",
  labels: labelsProp,
  className,
}: DateRangeBarProps) {
  const labels = { ...DEFAULT_DATE_RANGE_LABELS, ...labelsProp };
  const [value, update] = useDateRangeValue({
    value: valueProp,
    defaultValue: defaultValue ?? defaultValueFor(presets, today),
    onChange,
  });
  return (
    <BarInner
      value={value}
      update={update}
      presets={presets}
      today={today}
      min={min}
      locale={locale}
      labels={labels}
      className={className}
    />
  );
}

/* ----------------------------- DateRangeCompare ----------------------------- */

export interface DateRangeCompareProps extends DateRangeBarProps {
  kpis?: KpiDefinition[];
  getKpiData?: KpiDataFunction;
  formatters?: Partial<KpiFormatters>;
}

export function DateRangeCompare({
  kpis = DEFAULT_KPIS,
  getKpiData = sampleKpiData,
  formatters: formattersProp,
  value: valueProp,
  defaultValue,
  onChange,
  presets = DEFAULT_COMPARE_PRESETS,
  today = DEFAULT_TODAY,
  min,
  locale = "en-US",
  labels: labelsProp,
  className,
}: DateRangeCompareProps) {
  const labels = { ...DEFAULT_DATE_RANGE_LABELS, ...labelsProp };
  const formatters = { ...DEFAULT_FORMATTERS, ...formattersProp };
  const [value, update] = useDateRangeValue({
    value: valueProp,
    defaultValue: defaultValue ?? defaultValueFor(presets, today),
    onChange,
  });
  const comparison = comparisonRange(value.range, value.compareMode);
  // biome-ignore lint/correctness/useExhaustiveDependencies: comparison derives from range and mode
  const snapshots = useMemo(
    () => kpis.map((k) => getKpiData(k, value.range, comparison)),
    [kpis, getKpiData, value.range.from, value.range.to, value.compareMode],
  );
  const drawKey = `${value.range.from}_${value.range.to}_${value.compareMode}`;

  return (
    <div className={cn("w-full max-w-4xl space-y-4", className)}>
      <BarInner
        value={value}
        update={update}
        presets={presets}
        today={today}
        min={min}
        locale={locale}
        labels={labels}
      />
      <ul aria-label={labels.kpis} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k, i) => {
          const snap = snapshots[i];
          if (!snap) return null;
          return (
            <KpiCard
              key={k.id}
              kpi={k}
              snapshot={snap}
              compare={value.compare}
              drawKey={drawKey}
              formatters={formatters}
              index={i}
            />
          );
        })}
      </ul>
    </div>
  );
}
