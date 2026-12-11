"use client";

import { ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "motion/react";
import {
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";
import { NumberTicker } from "@/components/motion/number-ticker";
import { EASE_OUT, SPRING_LAYOUT, SPRING_PRESS } from "@/lib/ease";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ types */

export type TopPagesSortKey = "path" | "views" | "visitors" | "avgSeconds" | "bounceRate";

export interface TopPagesSort {
  key: TopPagesSortKey;
  direction: "asc" | "desc";
}

export interface TopPagesPeriod {
  id: string;
  label: string;
}

export interface TopPageReferrer {
  name: string;
  visits: number;
}

export interface TopPageStats {
  views: number;
  visitors: number;
  avgSeconds: number;
  bounceRate: number;
  entryRate: number;
  exitRate: number;
  daily: number[];
  referrers: TopPageReferrer[];
}

export interface TopPage {
  id: string;
  path: string;
  stats: Record<string, TopPageStats>;
}

export interface TopPagesTotals {
  pages: number;
  views: number;
  avgSeconds: number;
}

export interface TopPagesColors {
  bar: string;
  sparkline: string;
  stroke: string;
  fill: string;
  dot: string;
  accent: string;
}

export interface PageDetailColors {
  bar: string;
  stroke: string;
  fill: string;
  dot: string;
}

export interface TopPagesBounceBands {
  good: number;
  bad: number;
}

export interface TopPagesToneClassNames {
  good: string;
  fair: string;
  bad: string;
}

export interface TopPagesFormatters {
  count: (value: number) => string;
  compact: (value: number) => string;
  duration: (seconds: number) => string;
  percent: (value: number) => string;
  day: (date: Date) => string;
}

export interface TopPagesLabels {
  title: string;
  search: string;
  searchLabel: string;
  periods: string;
  page: string;
  views: string;
  visitors: string;
  avgTime: string;
  bounceRate: string;
  trend: string;
  table: string;
  details: string;
  expand: (path: string) => string;
  collapse: (path: string) => string;
  show: string;
  hide: string;
  dailyViews: string;
  referrers: string;
  entryRate: string;
  exitRate: string;
  emptyTitle: string;
  emptyHint: (query: string) => string;
  pages: string;
  viewsTotal: string;
  avg: string;
  previous: string;
  next: string;
  range: (from: number, to: number, total: number) => string;
}

export interface TopPagesViewRow {
  page: TopPage;
  stats: TopPageStats;
}

export interface TopPagesProps {
  pages?: TopPage[];
  periods?: TopPagesPeriod[];
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: (period: string) => void;
  totals?: Record<string, TopPagesTotals>;
  endDate?: string;
  defaultSort?: TopPagesSort;
  pageSize?: number;
  colors?: Partial<TopPagesColors>;
  bounceBands?: TopPagesBounceBands;
  toneClassNames?: Partial<TopPagesToneClassNames>;
  formatters?: Partial<TopPagesFormatters>;
  labels?: Partial<TopPagesLabels>;
  className?: string;
}

/* --------------------------------------------------------------- defaults */

const countFormat = new Intl.NumberFormat("en-US");
const compactFormat = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

const DEFAULT_FORMATTERS: TopPagesFormatters = {
  count: (v) => countFormat.format(Math.round(v)),
  compact: (v) => compactFormat.format(v).toLowerCase(),
  duration: (seconds) => {
    const s = Math.round(seconds);
    const m = Math.floor(s / 60);
    return m > 0 ? `${m}m ${s % 60}s` : `${s}s`;
  },
  percent: (v) => `${Math.round(v)}%`,
  day: (d) => dayFormat.format(d),
};

const DEFAULT_LABELS: TopPagesLabels = {
  title: "Top pages",
  search: "Filter pages…",
  searchLabel: "Filter pages by path",
  periods: "Period",
  page: "Page",
  views: "Views",
  visitors: "Visitors",
  avgTime: "Avg. time",
  bounceRate: "Bounce",
  trend: "Trend",
  table: "Top pages",
  details: "Details",
  expand: (path) => `Show details for ${path}`,
  collapse: (path) => `Hide details for ${path}`,
  show: "Show details",
  hide: "Hide details",
  dailyViews: "Daily views",
  referrers: "Top referrers",
  entryRate: "Entry rate",
  exitRate: "Exit rate",
  emptyTitle: "No pages found",
  emptyHint: (query) => `Nothing matches “${query}”. Try a shorter path.`,
  pages: "pages",
  viewsTotal: "views",
  avg: "avg.",
  previous: "Previous page",
  next: "Next page",
  range: (from, to, total) => `${from}–${to} of ${total}`,
};

const DEFAULT_COLORS: TopPagesColors = {
  bar: "bg-sky-500/15 dark:bg-sky-400/15",
  sparkline: "stroke-sky-400",
  stroke: "stroke-sky-400",
  fill: "fill-sky-500/15",
  dot: "bg-sky-500",
  accent: "text-sky-500",
};

const DEFAULT_BANDS: TopPagesBounceBands = { good: 40, bad: 60 };

const DEFAULT_TONES: TopPagesToneClassNames = {
  good: "text-emerald-600 dark:text-emerald-400",
  fair: "text-amber-600 dark:text-amber-400",
  bad: "text-rose-600 dark:text-rose-400",
};

const DEFAULT_PERIODS: TopPagesPeriod[] = [
  { id: "7d", label: "7d" },
  { id: "30d", label: "30d" },
];

/* ----------------------------------------------------------- sample data */

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SAMPLE_PATHS = [
  "/", "/pricing", "/docs", "/docs/getting-started", "/blog/launch-week", "/changelog",
  "/signup", "/login", "/docs/api/authentication", "/integrations", "/blog/designing-for-motion",
  "/about", "/careers", "/customers", "/docs/install", "/templates", "/security", "/blog",
  "/contact", "/docs/api/webhooks", "/enterprise", "/partners", "/status", "/legal/privacy",
];

const SAMPLE_REFERRERS = ["google.com", "Direct", "x.com", "github.com", "news.ycombinator.com", "linkedin.com", "reddit.com"];

function build(): TopPage[] {
  const rand = rng(7);
  return SAMPLE_PATHS.map((path, rank) => {
    const weight = 1 / (1 + rank * 0.55);
    const stats: Record<string, TopPageStats> = {};
    for (const [id, days, scale] of [["7d", 7, 1], ["30d", 30, 4.1]] as const) {
      const trendBias = (rand() - 0.45) * 0.6;
      const daily = Array.from({ length: days }, (_, i) => {
        const weekday = 1 - 0.22 * (((i + 3) % 7) >= 5 ? 1 : 0);
        const slope = 1 + trendBias * (i / days - 0.5);
        return Math.max(1, Math.round(3200 * weight * weekday * slope * (0.82 + rand() * 0.36)));
      });
      const views = daily.reduce((s, v) => s + v, 0);
      const refs = [...SAMPLE_REFERRERS]
        .sort(() => rand() - 0.5)
        .slice(0, 4)
        .map((name, i) => ({ name, visits: Math.round(views * 0.62 * (0.48 / (i + 1)) * (0.8 + rand() * 0.4)) }))
        .sort((a, b) => b.visits - a.visits);
      stats[id] = {
        views,
        visitors: Math.round(views * (0.58 + rand() * 0.2)),
        avgSeconds: Math.round(35 + rand() * 180 * (scale > 1 ? 1.02 : 1)),
        bounceRate: Math.round(22 + rand() * 52),
        entryRate: Math.round(8 + rand() * 60),
        exitRate: Math.round(10 + rand() * 55),
        daily,
        referrers: refs,
      };
    }
    return { id: path === "/" ? "home" : path.slice(1).replace(/\//g, "-"), path, stats };
  });
}

const DEFAULT_PAGES = build();

function totalsFor(pages: TopPage[], period: string): TopPagesTotals {
  let views = 0;
  let weighted = 0;
  let count = 0;
  for (const p of pages) {
    const s = p.stats[period];
    if (!s || s.views <= 0) continue;
    count += 1;
    views += s.views;
    weighted += s.avgSeconds * s.views;
  }
  return { pages: count, views, avgSeconds: views ? weighted / views : 0 };
}

function tone(rate: number, bands: TopPagesBounceBands, tones: TopPagesToneClassNames) {
  if (rate <= bands.good) return tones.good;
  if (rate >= bands.bad) return tones.bad;
  return tones.fair;
}

/* ---------------------------------------------------------------- hooks */

export interface UseTopPagesViewOptions {
  pages: TopPage[];
  period: string;
  query: string;
  sort: TopPagesSort;
  page: number;
  pageSize: number;
}

export function useTopPagesView({ pages, period, query, sort, page, pageSize }: UseTopPagesViewOptions) {
  return useMemo(() => {
    const q = query.trim().toLowerCase();
    const inPeriod: TopPagesViewRow[] = [];
    let maxViews = 0;
    for (const p of pages) {
      const stats = p.stats[period];
      if (!stats) continue;
      maxViews = Math.max(maxViews, stats.views);
      if (q && !p.path.toLowerCase().includes(q)) continue;
      inPeriod.push({ page: p, stats });
    }
    const dir = sort.direction === "asc" ? 1 : -1;
    inPeriod.sort((a, b) => {
      const diff =
        sort.key === "path"
          ? a.page.path.localeCompare(b.page.path)
          : a.stats[sort.key] - b.stats[sort.key];
      return diff * dir || b.stats.views - a.stats.views;
    });
    const size = Math.max(1, pageSize);
    const total = inPeriod.length;
    const pageCount = Math.max(1, Math.ceil(total / size));
    const current = Math.min(Math.max(0, page), pageCount - 1);
    const start = current * size;
    const rows = inPeriod.slice(start, start + size);
    return {
      rows,
      total,
      pageCount,
      page: current,
      from: total === 0 ? 0 : start + 1,
      to: start + rows.length,
      maxViews: Math.max(1, maxViews),
    };
  }, [pages, period, query, sort, page, pageSize]);
}

/* ------------------------------------------------------------ sparkline */

function linePath(values: number[], w: number, h: number, pad = 1) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values);
  return values.map((v, i) => {
    const x = (i / Math.max(1, values.length - 1)) * w;
    const y = h - pad - ((v - min) / (max - min || 1)) * (h - pad * 2);
    return [x, y] as const;
  });
}

function Sparkline({ values, redrawKey, className, reduce }: { values: number[]; redrawKey: string; className: string; reduce: boolean }) {
  const pts = linePath(values, 64, 20, 2);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return (
    <svg viewBox="0 0 64 20" className="ml-auto h-5 w-16 overflow-visible" aria-hidden="true">
      <motion.path
        key={redrawKey}
        d={d}
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        initial={reduce ? { opacity: 0 } : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: reduce ? 0.2 : 0.7, ease: EASE_OUT }}
      />
    </svg>
  );
}

/* --------------------------------------------------------------- trend */

export interface PageTrendProps {
  values: number[];
  endDate: string;
  title: string;
  unit: string;
  formatters: Pick<TopPagesFormatters, "count" | "day">;
  strokeClassName: string;
  fillClassName: string;
  dotClassName: string;
  reduce: boolean;
}

const TREND_W = 320;
const TREND_H = 96;

export function PageTrend({ values, endDate, title, unit, formatters, strokeClassName, fillClassName, dotClassName, reduce }: PageTrendProps) {
  const clipId = useId();
  const [hover, setHover] = useState<number | null>(null);
  const pts = useMemo(() => linePath(values, TREND_W, TREND_H, 6), [values]);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${TREND_W} ${TREND_H} L0 ${TREND_H} Z`;
  const index = hover ?? values.length - 1;
  const end = new Date(`${endDate}T00:00:00Z`);
  const date = new Date(end.getTime() - (values.length - 1 - index) * 86_400_000);
  const point = pts[index];

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <h4 className="font-medium text-muted-foreground">{title}</h4>
        <span aria-live="polite" className="text-muted-foreground tabular-nums">
          {formatters.day(date)} ·{" "}
          <span className="font-medium text-foreground">{formatters.count(values[index] ?? 0)}</span> {unit}
        </span>
      </div>
      <div
        className="relative h-24 w-full touch-none"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const t = (e.clientX - r.left) / r.width;
          setHover(Math.min(values.length - 1, Math.max(0, Math.round(t * (values.length - 1)))));
        }}
        onPointerLeave={() => setHover(null)}
      >
        <svg viewBox={`0 0 ${TREND_W} ${TREND_H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
          <defs>
            <clipPath id={clipId}>
              <motion.rect
                x={0}
                y={-4}
                height={TREND_H + 8}
                initial={{ width: reduce ? TREND_W : 0 }}
                animate={{ width: TREND_W }}
                transition={{ duration: reduce ? 0 : 0.7, ease: EASE_OUT }}
              />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clipId})`}>
            <path d={area} className={cn("stroke-none", fillClassName)} />
            <path d={line} fill="none" strokeWidth={1.75} vectorEffect="non-scaling-stroke" strokeLinejoin="round" className={strokeClassName} />
          </g>
          {hover !== null && point ? (
            <line x1={point[0]} x2={point[0]} y1={0} y2={TREND_H} vectorEffect="non-scaling-stroke" className="stroke-border" strokeDasharray="3 3" />
          ) : null}
        </svg>
        {point ? (
          <motion.span
            aria-hidden="true"
            className={cn("-translate-x-1/2 -translate-y-1/2 pointer-events-none absolute size-2 rounded-full ring-2 ring-background", dotClassName)}
            initial={false}
            animate={{ left: `${(point[0] / TREND_W) * 100}%`, top: `${(point[1] / TREND_H) * 100}%` }}
            transition={reduce ? { duration: 0 } : SPRING_PRESS}
          />
        ) : null}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- detail */

export interface PageDetailProps {
  stats: TopPageStats;
  endDate: string;
  labels: TopPagesLabels;
  formatters: TopPagesFormatters;
  colors: PageDetailColors;
  bounceBands: TopPagesBounceBands;
  toneClassNames: TopPagesToneClassNames;
  reduce: boolean;
}

export function PageDetail({ stats, endDate, labels, formatters, colors, bounceBands, toneClassNames, reduce }: PageDetailProps) {
  const refs = stats.referrers.slice(0, 3);
  const topRef = Math.max(1, refs[0]?.visits ?? 1);
  return (
    <div className="grid gap-5 p-4 md:grid-cols-[1.4fr_1fr]">
      <PageTrend
        values={stats.daily}
        endDate={endDate}
        title={labels.dailyViews}
        unit={labels.views.toLowerCase()}
        formatters={formatters}
        strokeClassName={colors.stroke}
        fillClassName={colors.fill}
        dotClassName={colors.dot}
        reduce={reduce}
      />
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <h4 className="font-medium text-muted-foreground text-xs">{labels.referrers}</h4>
          <ul className="flex flex-col gap-1">
            {refs.map((r, i) => (
              <li key={r.name} className="relative flex h-7 items-center justify-between gap-2 px-2 text-xs">
                <motion.span
                  aria-hidden="true"
                  className={cn("absolute inset-y-0.5 left-0 rounded-md", colors.bar)}
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${(r.visits / topRef) * 100}%` }}
                  transition={{ ...SPRING_LAYOUT, delay: reduce ? 0 : 0.05 * i }}
                />
                <span className="relative truncate text-foreground">{r.name}</span>
                <span className="relative text-muted-foreground tabular-nums">{formatters.count(r.visits)}</span>
              </li>
            ))}
          </ul>
        </div>
        <dl className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4 md:grid-cols-2">
          {[
            { k: labels.entryRate, v: formatters.percent(stats.entryRate), c: "" },
            { k: labels.exitRate, v: formatters.percent(stats.exitRate), c: "" },
            { k: labels.avgTime, v: formatters.duration(stats.avgSeconds), c: "md:hidden" },
            { k: labels.bounceRate, v: formatters.percent(stats.bounceRate), c: "md:hidden", tone: tone(stats.bounceRate, bounceBands, toneClassNames) },
          ].map((item) => (
            <div key={item.k} className={cn("rounded-lg bg-muted/60 px-2.5 py-2", item.c)}>
              <dt className="text-muted-foreground">{item.k}</dt>
              <dd className={cn("font-medium text-foreground text-sm tabular-nums", item.tone)}>{item.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- header */

export interface SortHeaderProps {
  column: TopPagesSortKey;
  label: string;
  sort: TopPagesSort;
  onSort: (key: TopPagesSortKey) => void;
  numeric?: boolean;
  reduce: boolean;
  className?: string;
}

export function SortHeader({ column, label, sort, onSort, numeric = false, reduce, className }: SortHeaderProps) {
  const active = sort.key === column;
  return (
    <th
      scope="col"
      aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
      className={cn("h-9 px-2 font-medium text-muted-foreground text-xs", numeric ? "text-right" : "text-left", className)}
    >
      <button
        type="button"
        onClick={() => onSort(column)}
        className={cn(
          "inline-flex items-center gap-1 rounded outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
          numeric && "flex-row-reverse",
          active && "text-foreground",
        )}
      >
        {label}
        <motion.span
          aria-hidden="true"
          animate={{ rotate: active && sort.direction === "asc" ? 180 : 0, opacity: active ? 1 : 0.35 }}
          transition={reduce ? { duration: 0 } : SPRING_PRESS}
          className="inline-flex"
        >
          <ChevronDown className="size-3" />
        </motion.span>
      </button>
    </th>
  );
}

export interface TopPagesHeaderProps {
  query: string;
  onQueryChange: (query: string) => void;
  periods: TopPagesPeriod[];
  period: string;
  onPeriodChange: (period: string) => void;
  labels: TopPagesLabels;
}

export function TopPagesHeader({ query, onQueryChange, periods, period, onPeriodChange, labels }: TopPagesHeaderProps) {
  const reduce = useReducedMotion() ?? false;
  const groupId = useId();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 pb-3">
      <h3 className="font-semibold text-base text-foreground">{labels.title}</h3>
      <div className="flex flex-1 items-center justify-end gap-2">
        <label className="relative flex h-8 w-full max-w-56 items-center">
          <span className="sr-only">{labels.searchLabel}</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={labels.search}
            className="h-full w-full rounded-lg border border-border bg-background pr-2 pl-8 text-foreground text-sm outline-none transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <div role="tablist" aria-label={labels.periods} className="flex shrink-0 gap-0.5 rounded-lg bg-muted p-0.5">
          <LayoutGroup id={groupId}>
            {periods.map((p) => {
              const selected = p.id === period;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onPeriodChange(p.id)}
                  className={cn(
                    "relative rounded-md px-2.5 py-1 font-medium text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                    selected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {selected ? (
                    <motion.span
                      layoutId={`${groupId}-pill`}
                      className="absolute inset-0 rounded-md bg-background shadow-sm"
                      transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                    />
                  ) : null}
                  <span className="relative">{p.label}</span>
                </button>
              );
            })}
          </LayoutGroup>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ row */

export interface PageRowProps {
  page: TopPage;
  stats: TopPageStats;
  period: string;
  share: number;
  expanded: boolean;
  onToggle: () => void;
  detailId: string;
  delay: number;
  labels: TopPagesLabels;
  formatters: TopPagesFormatters;
  barClassName: string;
  sparklineClassName: string;
  bounceBands: TopPagesBounceBands;
  toneClassNames: TopPagesToneClassNames;
  reduce: boolean;
  ref?: Ref<HTMLTableRowElement>;
}

export function PageRow({
  page,
  stats,
  period,
  share,
  expanded,
  onToggle,
  detailId,
  delay,
  labels,
  formatters,
  barClassName,
  sparklineClassName,
  bounceBands,
  toneClassNames,
  reduce,
  ref,
}: PageRowProps) {
  return (
    <motion.tr
      ref={ref}
      layout={reduce ? false : "position"}
      initial={{ opacity: 0, y: reduce ? 0 : 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      transition={{ ...SPRING_LAYOUT, opacity: { duration: 0.2, delay }, y: { ...SPRING_LAYOUT, delay } }}
      className={cn("border-border border-t text-sm transition-colors", expanded ? "bg-muted/40" : "hover:bg-muted/30")}
    >
      <td className="max-w-0 px-2 py-1.5">
        <div className="relative flex h-7 items-center px-2">
          <motion.span
            aria-hidden="true"
            className={cn("absolute inset-y-0 left-0 rounded-md", barClassName)}
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${Math.max(2, share * 100)}%` }}
            transition={reduce ? { duration: 0 } : { ...SPRING_LAYOUT, delay }}
          />
          <span className="relative truncate font-mono text-[13px] text-foreground">{page.path}</span>
        </div>
      </td>
      <td className="px-2 text-right font-medium text-foreground tabular-nums">
        <NumberTicker value={stats.views} format={formatters.count} startOnView={false} duration={0.6} />
      </td>
      <td className="hidden px-2 text-right text-muted-foreground tabular-nums sm:table-cell">
        <NumberTicker value={stats.visitors} format={formatters.count} startOnView={false} duration={0.6} />
      </td>
      <td className="hidden px-2 text-right text-muted-foreground tabular-nums md:table-cell">{formatters.duration(stats.avgSeconds)}</td>
      <td className={cn("hidden px-2 text-right tabular-nums md:table-cell", tone(stats.bounceRate, bounceBands, toneClassNames))}>
        {formatters.percent(stats.bounceRate)}
      </td>
      <td className="hidden px-2 sm:table-cell">
        <Sparkline values={stats.daily} redrawKey={`${page.id}-${period}`} className={sparklineClassName} reduce={reduce} />
      </td>
      <td className="w-10 px-2 text-right">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={detailId}
          aria-label={expanded ? labels.collapse(page.path) : labels.expand(page.path)}
          title={expanded ? labels.hide : labels.show}
          className="inline-grid size-7 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={reduce ? { duration: 0 } : SPRING_LAYOUT} className="inline-flex">
            <ChevronDown aria-hidden="true" className="size-4" />
          </motion.span>
        </button>
      </td>
    </motion.tr>
  );
}

/* ---------------------------------------------------------------- table */

export interface TopPagesTableProps {
  rows: TopPagesViewRow[];
  period: string;
  endDate: string;
  maxViews: number;
  sort: TopPagesSort;
  onSort: (key: TopPagesSortKey) => void;
  expandedId: string | null;
  onExpandedChange: (id: string | null) => void;
  cascade: boolean;
  labels: TopPagesLabels;
  formatters: TopPagesFormatters;
  colors: PageDetailColors & { sparkline: string };
  bounceBands: TopPagesBounceBands;
  toneClassNames: TopPagesToneClassNames;
  empty: ReactNode;
  reduce: boolean;
}

const COLUMN_COUNT = 7;

export function TopPagesTable({
  rows,
  period,
  endDate,
  maxViews,
  sort,
  onSort,
  expandedId,
  onExpandedChange,
  cascade,
  labels,
  formatters,
  colors,
  bounceBands,
  toneClassNames,
  empty,
  reduce,
}: TopPagesTableProps) {
  const baseId = useId();
  const items: ReactNode[] = [];
  rows.forEach(({ page, stats }, i) => {
    const expanded = expandedId === page.id;
    const detailId = `${baseId}-${page.id}`;
    items.push(
      <PageRow
        key={page.id}
        page={page}
        stats={stats}
        period={period}
        share={stats.views / maxViews}
        expanded={expanded}
        onToggle={() => onExpandedChange(expanded ? null : page.id)}
        detailId={detailId}
        delay={cascade ? i * 0.035 : 0}
        labels={labels}
        formatters={formatters}
        barClassName={colors.bar}
        sparklineClassName={colors.sparkline}
        bounceBands={bounceBands}
        toneClassNames={toneClassNames}
        reduce={reduce}
      />,
    );
    if (expanded) {
      items.push(
        <motion.tr key={`${page.id}-detail`} id={detailId} layout={reduce ? false : "position"} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="bg-muted/40">
          <td colSpan={COLUMN_COUNT} className="p-0">
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              transition={reduce ? { duration: 0.15 } : SPRING_LAYOUT}
              className="overflow-hidden"
            >
              <PageDetail
                stats={stats}
                endDate={endDate}
                labels={labels}
                formatters={formatters}
                colors={colors}
                bounceBands={bounceBands}
                toneClassNames={toneClassNames}
                reduce={reduce}
              />
            </motion.div>
          </td>
        </motion.tr>,
      );
    }
  });

  return (
    <div className="w-full overflow-x-auto">
      <table aria-label={labels.table} className="w-full table-fixed border-collapse">
        <colgroup>
          <col />
          <col className="w-20" />
          <col className="hidden w-20 sm:table-column" />
          <col className="hidden w-20 md:table-column" />
          <col className="hidden w-16 md:table-column" />
          <col className="hidden w-20 sm:table-column" />
          <col className="w-11" />
        </colgroup>
        <thead>
          <tr>
            <SortHeader column="path" label={labels.page} sort={sort} onSort={onSort} reduce={reduce} className="pl-4" />
            <SortHeader column="views" label={labels.views} sort={sort} onSort={onSort} numeric reduce={reduce} />
            <SortHeader column="visitors" label={labels.visitors} sort={sort} onSort={onSort} numeric reduce={reduce} className="hidden sm:table-cell" />
            <SortHeader column="avgSeconds" label={labels.avgTime} sort={sort} onSort={onSort} numeric reduce={reduce} className="hidden md:table-cell" />
            <SortHeader column="bounceRate" label={labels.bounceRate} sort={sort} onSort={onSort} numeric reduce={reduce} className="hidden md:table-cell" />
            <th scope="col" className="hidden px-2 text-right font-medium text-muted-foreground text-xs sm:table-cell">
              {labels.trend}
            </th>
            <th scope="col" className="px-2">
              <span className="sr-only">{labels.details}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence initial={false} mode="popLayout">
            {rows.length === 0 ? (
              <motion.tr key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-border border-t">
                <td colSpan={COLUMN_COUNT}>{empty}</td>
              </motion.tr>
            ) : (
              items
            )}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}

/* ---------------------------------------------------------------- empty */

export interface TopPagesEmptyProps {
  title: string;
  hint: string;
  accentClassName?: string;
  reduce: boolean;
}

export function TopPagesEmpty({ title, hint, accentClassName = "text-sky-500", reduce }: TopPagesEmptyProps) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
      <svg viewBox="0 0 64 48" className="h-12 w-16" aria-hidden="true">
        <rect x={4} y={6} width={40} height={6} rx={3} className="fill-muted" />
        <rect x={4} y={18} width={30} height={6} rx={3} className="fill-muted" />
        <rect x={4} y={30} width={22} height={6} rx={3} className="fill-muted" />
        <motion.g
          className={accentClassName}
          initial={reduce ? false : { x: -8, y: 4, opacity: 0 }}
          animate={reduce ? { opacity: 1 } : { x: [-8, 0, -3, 0], y: [4, 0, 2, 0], opacity: 1 }}
          transition={{ duration: reduce ? 0.2 : 1.1, ease: EASE_OUT }}
        >
          <circle cx={44} cy={24} r={9} fill="none" stroke="currentColor" strokeWidth={3} />
          <line x1={50.5} y1={30.5} x2={58} y2={38} stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
        </motion.g>
      </svg>
      <p className="font-medium text-foreground text-sm">{title}</p>
      <p className="max-w-xs text-muted-foreground text-xs">{hint}</p>
    </div>
  );
}

/* --------------------------------------------------------------- footer */

export interface TopPagesFooterProps {
  totals?: TopPagesTotals;
  from: number;
  to: number;
  total: number;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  labels: TopPagesLabels;
  formatters: TopPagesFormatters;
}

export function TopPagesFooter({ totals, from, to, total, page, pageCount, onPageChange, labels, formatters }: TopPagesFooterProps) {
  const btn =
    "inline-grid size-7 place-items-center rounded-md border border-border bg-background text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40";
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-border border-t px-4 py-3 text-muted-foreground text-xs">
      {totals ? (
        <span className="tabular-nums">
          {formatters.count(totals.pages)} {labels.pages} · {formatters.compact(totals.views)} {labels.viewsTotal} · {labels.avg}{" "}
          {formatters.duration(totals.avgSeconds)}
        </span>
      ) : (
        <span />
      )}
      <div className="flex items-center gap-2">
        <span aria-live="polite" className="tabular-nums">
          {labels.range(from, to, total)}
        </span>
        <button type="button" aria-label={labels.previous} disabled={page <= 0} onClick={() => onPageChange(page - 1)} className={btn}>
          <ChevronLeft aria-hidden="true" className="size-3.5" />
        </button>
        <button type="button" aria-label={labels.next} disabled={page >= pageCount - 1} onClick={() => onPageChange(page + 1)} className={btn}>
          <ChevronRight aria-hidden="true" className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ root */

export function TopPages({
  pages = DEFAULT_PAGES,
  periods = DEFAULT_PERIODS,
  period: periodProp,
  defaultPeriod,
  onPeriodChange,
  totals,
  endDate = "2026-11-28",
  defaultSort = { key: "views", direction: "desc" },
  pageSize = 8,
  colors: colorsProp,
  bounceBands = DEFAULT_BANDS,
  toneClassNames: tonesProp,
  formatters: formattersProp,
  labels: labelsProp,
  className,
}: TopPagesProps) {
  const reduce = useReducedMotion() ?? false;
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelsProp }), [labelsProp]);
  const formatters = useMemo(() => ({ ...DEFAULT_FORMATTERS, ...formattersProp }), [formattersProp]);
  const colors = useMemo(() => ({ ...DEFAULT_COLORS, ...colorsProp }), [colorsProp]);
  const tones = useMemo(() => ({ ...DEFAULT_TONES, ...tonesProp }), [tonesProp]);

  const [innerPeriod, setInnerPeriod] = useState(defaultPeriod ?? periods[0]?.id ?? "");
  const period = periodProp ?? innerPeriod;
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<TopPagesSort>(defaultSort);
  const [page, setPage] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [cascade, setCascade] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setCascade(false), 700);
    return () => window.clearTimeout(t);
  }, []);

  const view = useTopPagesView({ pages, period, query, sort, page, pageSize });

  const choosePeriod = useCallback(
    (p: string) => {
      if (periodProp === undefined) setInnerPeriod(p);
      onPeriodChange?.(p);
    },
    [periodProp, onPeriodChange],
  );

  const onSort = useCallback((key: TopPagesSortKey) => {
    setSort((s) =>
      s.key === key
        ? { key, direction: s.direction === "desc" ? "asc" : "desc" }
        : { key, direction: key === "path" ? "asc" : "desc" },
    );
    setPage(0);
  }, []);

  const periodTotals = totals?.[period] ?? (totals ? undefined : totalsFor(pages, period));

  return (
    <div className={cn("flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm", className)}>
      <TopPagesHeader
        query={query}
        onQueryChange={(q) => {
          setQuery(q);
          setPage(0);
        }}
        periods={periods}
        period={period}
        onPeriodChange={choosePeriod}
        labels={labels}
      />
      <TopPagesTable
        rows={view.rows}
        period={period}
        endDate={endDate}
        maxViews={view.maxViews}
        sort={sort}
        onSort={onSort}
        expandedId={expandedId}
        onExpandedChange={setExpandedId}
        cascade={cascade}
        labels={labels}
        formatters={formatters}
        colors={colors}
        bounceBands={bounceBands}
        toneClassNames={tones}
        empty={<TopPagesEmpty title={labels.emptyTitle} hint={labels.emptyHint(query)} accentClassName={colors.accent} reduce={reduce} />}
        reduce={reduce}
      />
      <TopPagesFooter
        totals={periodTotals}
        from={view.from}
        to={view.to}
        total={view.total}
        page={view.page}
        pageCount={view.pageCount}
        onPageChange={(p) => {
          setPage(p);
          setExpandedId(null);
        }}
        labels={labels}
        formatters={formatters}
      />
    </div>
  );
}
