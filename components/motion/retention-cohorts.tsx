"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type KeyboardEvent, useCallback, useId, useMemo, useRef, useState } from "react";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

export interface RetentionSeries {
  /** Starting amount in period 0. */
  base: number;
  /** Amount retained in period 0, 1, 2… */
  values: number[];
}

export interface RetentionCohort {
  id: string;
  label: string;
  series: Record<string, RetentionSeries>;
}

export interface RetentionMetric {
  id: string;
  label: string;
  unit?: string;
  color: string;
  strongTextClassName: string;
  maxRatio?: number;
  formatValue?: (value: number) => string;
}

export interface RetentionCohortsLabels {
  title: string;
  description: string;
  metricsAriaLabel: string;
  gridAriaLabel: string;
  cohortHeader: string;
  averageLabel: string;
  averageFirst: string;
  best: string;
  trend: string;
  trendUnit: string;
  legendLow: string;
  legendHigh: string;
}

export interface RetentionSummary {
  averageFirst: number | null;
  best: { label: string; ratio: number } | null;
  trend: number | null;
}

export interface CohortGridCell {
  /** Row index; equals `cohorts.length` for the average row. */
  row: number;
  column: number;
  cohortId: string | null;
  cohortLabel: string;
  metric: string;
  value: number;
  ratio: number;
}

const DEFAULT_LABELS: RetentionCohortsLabels = {
  title: "Retention",
  description: "Weekly signup cohorts, last 8 weeks",
  metricsAriaLabel: "Retention metric",
  gridAriaLabel: "Cohort retention grid",
  cohortHeader: "Cohort",
  averageLabel: "All cohorts",
  averageFirst: "Avg week 1",
  best: "Best cohort",
  trend: "Latest trend",
  trendUnit: "pts",
  legendLow: "0%",
  legendHigh: "100%",
};

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const int = new Intl.NumberFormat("en-US");

const DEFAULT_METRICS: RetentionMetric[] = [
  {
    id: "users",
    label: "Users",
    unit: "users",
    color: "#10b981",
    strongTextClassName: "text-emerald-950 font-medium",
    formatValue: (v) => int.format(Math.round(v)),
  },
  {
    id: "revenue",
    label: "Revenue",
    unit: "",
    color: "oklch(0.65 0.15 160)",
    strongTextClassName: "text-white",
    maxRatio: 1.2,
    formatValue: (v) => usd.format(v),
  },
];

const COHORT_LABELS = ["Sep 29", "Oct 6", "Oct 13", "Oct 20", "Oct 27", "Nov 3", "Nov 10", "Nov 17"];

function buildSample(): RetentionCohort[] {
  const n = COHORT_LABELS.length;
  return COHORT_LABELS.map((label, i) => {
    const periods = n - i;
    const base = 1200 + ((i * 337) % 500);
    const first = 0.42 + ((i * 7) % 5) * 0.025;
    const users = Array.from({ length: periods }, (_, p) =>
      p === 0 ? base : Math.round(base * first * Math.pow(0.86, p - 1)),
    );
    const rev = base * 18;
    const revenue = Array.from({ length: periods }, (_, p) =>
      p === 0 ? rev : Math.round(rev * (0.78 + ((i * 3) % 4) * 0.03) * Math.pow(1.025, p - 1)),
    );
    return {
      id: `c-${i}`,
      label,
      series: { users: { base, values: users }, revenue: { base: rev, values: revenue } },
    };
  });
}

const SAMPLE_COHORTS = buildSample();

function ratioAt(series: RetentionSeries | undefined, p: number): number | null {
  if (!series || series.base <= 0) return null;
  const v = series.values[p];
  return v === undefined ? null : v / series.base;
}

function summarize(cohorts: RetentionCohort[], metric: string): RetentionSummary {
  let num = 0;
  let den = 0;
  let best: RetentionSummary["best"] = null;
  const firsts: number[] = [];
  for (const c of cohorts) {
    const s = c.series[metric];
    const r = ratioAt(s, 1);
    if (r === null || !s) continue;
    num += s.values[1] ?? 0;
    den += s.base;
    firsts.push(r);
    if (!best || r > best.ratio) best = { label: c.label, ratio: r };
  }
  const trend = firsts.length >= 2 ? ((firsts[firsts.length - 1] ?? 0) - (firsts[firsts.length - 2] ?? 0)) * 100 : null;
  return { averageFirst: den > 0 ? num / den : null, best, trend };
}

const pct = (r: number) => `${Math.round(r * 100)}%`;

export interface RetentionCohortsHeaderProps {
  metrics: RetentionMetric[];
  metric: string;
  onMetricChange: (metric: string) => void;
  labels: Pick<RetentionCohortsLabels, "title" | "description" | "metricsAriaLabel">;
}

export function RetentionCohortsHeader({ metrics, metric, onMetricChange, labels }: RetentionCohortsHeaderProps) {
  const reduce = useReducedMotion();
  const id = useId();
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="font-semibold text-foreground text-sm">{labels.title}</h3>
        <p className="mt-0.5 text-muted-foreground text-xs">{labels.description}</p>
      </div>
      <div role="tablist" aria-label={labels.metricsAriaLabel} className="flex rounded-lg bg-muted p-0.5">
        {metrics.map((m) => {
          const selected = m.id === metric;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onMetricChange(m.id)}
              className={cn(
                "relative rounded-md px-3 py-1 font-medium text-xs transition-colors",
                selected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {selected && (
                <motion.span
                  layoutId={`${id}-pill`}
                  transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                  className="absolute inset-0 rounded-md bg-background shadow-sm"
                />
              )}
              <span className="relative">{m.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface RetentionCohortsFooterProps {
  summary: RetentionSummary;
  labels: Pick<RetentionCohortsLabels, "trend" | "averageFirst" | "best" | "trendUnit" | "legendLow" | "legendHigh">;
  delay?: number;
  color?: string;
}

export function RetentionCohortsFooter({ summary, labels, delay = 0, color = "currentColor" }: RetentionCohortsFooterProps) {
  const reduce = useReducedMotion();
  const trend = summary.trend;
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.4, ease: EASE_OUT, delay }}
      className="flex flex-wrap items-center justify-between gap-3 border-border border-t pt-3 text-xs"
    >
      <dl className="flex flex-wrap gap-x-5 gap-y-1">
        <div className="flex gap-1.5">
          <dt className="text-muted-foreground">{labels.averageFirst}</dt>
          <dd className="font-medium text-foreground tabular-nums">
            {summary.averageFirst === null ? "—" : pct(summary.averageFirst)}
          </dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="text-muted-foreground">{labels.best}</dt>
          <dd className="font-medium text-foreground tabular-nums">
            {summary.best ? `${summary.best.label} · ${pct(summary.best.ratio)}` : "—"}
          </dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="text-muted-foreground">{labels.trend}</dt>
          <dd
            className={cn(
              "font-medium tabular-nums",
              trend === null
                ? "text-foreground"
                : trend >= 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400",
            )}
          >
            {trend === null ? "—" : `${trend >= 0 ? "+" : "−"}${Math.abs(trend).toFixed(1)} ${labels.trendUnit}`}
          </dd>
        </div>
      </dl>
      <div className="flex items-center gap-2 text-muted-foreground">
        <span>{labels.legendLow}</span>
        <div className="flex items-center gap-1" aria-hidden>
          {[0.12, 0.3, 0.5, 0.75, 1].map((level) => (
            <span
              key={level}
              className="size-3 rounded-[3px]"
              style={{ background: `color-mix(in oklab, ${color} ${Math.round(level * 100)}%, transparent)` }}
            />
          ))}
        </div>
        <span>{labels.legendHigh}</span>
      </div>
    </motion.div>
  );
}

export interface RetentionCohortsProps {
  cohorts?: RetentionCohort[];
  metrics?: RetentionMetric[];
  metric?: string;
  defaultMetric?: string;
  onMetricChange?: (metric: string) => void;
  periods?: number;
  periodLabel?: (index: number) => string;
  periodName?: (index: number) => string;
  showAverage?: boolean;
  onActiveCellChange?: (cell: CohortGridCell | null) => void;
  labels?: Partial<RetentionCohortsLabels>;
  className?: string;
}

export function RetentionCohorts({
  cohorts = SAMPLE_COHORTS,
  metrics = DEFAULT_METRICS,
  metric: metricProp,
  defaultMetric,
  onMetricChange,
  periods: periodsProp,
  periodLabel = (i) => `W${i}`,
  periodName = (i) => `Week ${i}`,
  showAverage = true,
  onActiveCellChange,
  labels: labelsProp,
  className,
}: RetentionCohortsProps) {
  const reduce = useReducedMotion();
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [inner, setInner] = useState(defaultMetric ?? metrics[0]?.id ?? "");
  const metricId = metricProp ?? inner;
  const metric = metrics.find((m) => m.id === metricId) ?? metrics[0];
  const periods = periodsProp ?? cohorts[0]?.series[metricId]?.values.length ?? 0;
  const [active, setActive] = useState<{ row: number; column: number } | null>(null);
  const [focus, setFocus] = useState({ row: 0, column: 0 });
  const gridRef = useRef<HTMLElement>(null);

  const setMetric = (id: string) => {
    if (metricProp === undefined) setInner(id);
    onMetricChange?.(id);
  };

  const average = useMemo<RetentionSeries>(() => {
    const values: number[] = [];
    for (let p = 0; p < periods; p++) {
      let num = 0;
      let den = 0;
      for (const c of cohorts) {
        const s = c.series[metricId];
        const v = s?.values[p];
        if (s && v !== undefined) {
          num += v;
          den += s.base;
        }
      }
      if (den > 0) values.push(num / den);
    }
    return { base: 1, values };
  }, [cohorts, metricId, periods]);

  const rows = useMemo(() => {
    const list = cohorts.map((c) => ({ id: c.id as string | null, label: c.label, series: c.series[metricId] }));
    if (showAverage) list.push({ id: null, label: labels.averageLabel, series: average });
    return list;
  }, [cohorts, metricId, showAverage, average, labels.averageLabel]);

  const summary = useMemo(() => summarize(cohorts, metricId), [cohorts, metricId]);
  const max = metric?.maxRatio ?? 1;
  const fmt = metric?.formatValue ?? ((v: number) => int.format(Math.round(v)));

  const cellOf = useCallback(
    (row: number, column: number): CohortGridCell | null => {
      const r = rows[row];
      const ratio = r ? ratioAt(r.series, column) : null;
      if (!r || ratio === null) return null;
      const value = r.id === null ? ratio : (r.series?.values[column] ?? 0);
      return { row, column, cohortId: r.id, cohortLabel: r.label, metric: metricId, value, ratio };
    },
    [rows, metricId],
  );

  const activate = (pos: { row: number; column: number } | null) => {
    setActive(pos);
    onActiveCellChange?.(pos ? cellOf(pos.row, pos.column) : null);
  };

  const focusCell = (row: number, column: number) => {
    setFocus({ row, column });
    activate({ row, column });
    gridRef.current?.querySelector<HTMLElement>(`[data-cell="${row}-${column}"]`)?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const { row, column } = focus;
    const exists = (r: number, c: number) => cellOf(r, c) !== null;
    let next: { row: number; column: number } | null = null;
    switch (e.key) {
      case "ArrowRight":
        if (exists(row, column + 1)) next = { row, column: column + 1 };
        break;
      case "ArrowLeft":
        if (column > 0) next = { row, column: column - 1 };
        break;
      case "ArrowDown":
        for (let r = row + 1; r < rows.length; r++)
          if (exists(r, column)) {
            next = { row: r, column };
            break;
          }
        break;
      case "ArrowUp":
        for (let r = row - 1; r >= 0; r--)
          if (exists(r, column)) {
            next = { row: r, column };
            break;
          }
        break;
      case "Home":
        next = { row, column: 0 };
        break;
      case "End": {
        let c = column;
        while (exists(row, c + 1)) c++;
        next = { row, column: c };
        break;
      }
      case "Escape":
        activate(null);
        return;
      default:
        return;
    }
    e.preventDefault();
    if (next) focusCell(next.row, next.column);
  };

  const activeCell = active ? cellOf(active.row, active.column) : null;
  const color = metric?.color ?? "currentColor";
  const cols = `minmax(6.5rem, auto) repeat(${periods}, minmax(2.25rem, 1fr))`;
  const footerDelay = reduce ? 0 : (rows.length + periods) * 0.025 + 0.15;

  return (
    <div className={cn("w-full rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:p-5", className)}>
      <RetentionCohortsHeader metrics={metrics} metric={metricId} onMetricChange={setMetric} labels={labels} />
      <div className="relative mt-4 overflow-x-auto">
        <section
          ref={gridRef}
          aria-label={labels.gridAriaLabel}
          onKeyDown={onKeyDown}
          onMouseLeave={() => activate(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) activate(null);
          }}
          className="min-w-[32rem] text-xs"
        >
          <div className="grid gap-1 pb-1" style={{ gridTemplateColumns: cols }}>
            <span className="px-1 text-muted-foreground">
              {labels.cohortHeader}
            </span>
            {Array.from({ length: periods }, (_, p) => `period-${p}`).map((periodKey, p) => (
              <span
                key={periodKey}
                title={periodName(p)}
                className={cn(
                  "text-center tabular-nums transition-colors",
                  active?.column === p ? "font-medium text-foreground" : "text-muted-foreground",
                )}
              >
                {periodLabel(p)}
              </span>
            ))}
          </div>
          {rows.map((r, ri) => {
            const isAvg = r.id === null;
            return (
              <div
                key={r.id ?? "avg"}
                className={cn("grid gap-1 py-0.5", isAvg && "mt-1 border-border border-t pt-1.5")}
                style={{ gridTemplateColumns: cols }}
              >
                <span
                  className={cn(
                    "flex items-center justify-between gap-2 truncate px-1 transition-colors",
                    active?.row === ri ? "font-medium text-foreground" : "text-muted-foreground",
                  )}
                >
                  <span className="truncate">{r.label}</span>
                  {!isAvg && r.series?.values[0] !== undefined && (
                    <span className="text-[11px] text-muted-foreground/70 tabular-nums">
                      {int.format(Math.round(r.series.values[0]))}
                    </span>
                  )}
                </span>
                {Array.from({ length: periods }, (_, p) => `${r.id ?? "avg"}-p${p}`).map((cellKey, p) => {
                  const ratio = ratioAt(r.series, p);
                  if (ratio === null)
                    return <span key={cellKey} aria-hidden="true" className="h-8 rounded-md" />;
                  const strength = Math.min(1, ratio / max);
                  const strong = strength > 0.55;
                  const inCross = active && (active.row === ri || active.column === p);
                  const isActive = active?.row === ri && active.column === p;
                  const tab = focus.row === ri && focus.column === p ? 0 : -1;
                  const amount = isAvg ? "" : `, ${fmt(r.series?.values[p] ?? 0)}${metric?.unit ? ` ${metric.unit}` : ""}`;
                  return (
                    <motion.button
                      key={cellKey}
                      type="button"
                      data-cell={`${ri}-${p}`}
                      tabIndex={tab}
                      aria-label={`${r.label}, ${periodName(p)}: ${pct(ratio)}${amount}`}
                      onMouseEnter={() => activate({ row: ri, column: p })}
                      onFocus={() => {
                        setFocus({ row: ri, column: p });
                        activate({ row: ri, column: p });
                      }}
                      onClick={() => activate({ row: ri, column: p })}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(4px)" }}
                      animate={{ opacity: active && !inCross ? 0.55 : 1, y: 0, filter: "blur(0px)" }}
                      transition={{ duration: 0.35, ease: EASE_OUT, delay: reduce ? 0 : (ri + p) * 0.025 }}
                      className={cn(
                        "relative h-8 overflow-hidden rounded-md text-[11px] tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isActive && "ring-2 ring-foreground/70",
                      )}
                    >
                      <span aria-hidden className="absolute inset-0 bg-muted/60" />
                      <AnimatePresence initial={false}>
                        <motion.span
                          key={metricId}
                          aria-hidden
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.3, ease: EASE_OUT }}
                          className="absolute inset-0"
                          style={{ backgroundColor: `color-mix(in oklab, ${color} ${Math.round(8 + strength * 92)}%, transparent)` }}
                        />
                      </AnimatePresence>
                      <span
                        className={cn(
                          "relative font-medium",
                          strong ? metric?.strongTextClassName : "text-foreground",
                        )}
                      >
                        {pct(ratio)}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            );
          })}
        </section>
        <AnimatePresence>
          {activeCell && (
            <motion.div
              key="tip"
              role="status"
              initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
              animate={{
                opacity: 1,
                scale: 1,
                left: `${Math.min(80, ((activeCell.column + 1.5) / (periods + 1)) * 100)}%`,
                top: (activeCell.row + 1) * 36 + 30,
              }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={reduce ? { duration: 0.15 } : SPRING_LAYOUT}
              className="pointer-events-none absolute z-10 w-max min-w-36 rounded-lg border border-border bg-popover px-3 py-2 text-popover-foreground text-xs shadow-lg"
            >
              <div className="font-medium">
                {activeCell.cohortLabel} · {periodName(activeCell.column)}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-muted-foreground">
                <span className="size-2 rounded-full" style={{ backgroundColor: color }} />
                <span className="font-medium text-foreground tabular-nums">{pct(activeCell.ratio)}</span>
                {activeCell.cohortId !== null && (
                  <span className="tabular-nums">
                    {fmt(activeCell.value)}
                    {metric?.unit ? ` ${metric.unit}` : ""}
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-3">
        <RetentionCohortsFooter key={metricId} summary={summary} labels={labels} delay={footerDelay} color={color} />
      </div>
    </div>
  );
}
