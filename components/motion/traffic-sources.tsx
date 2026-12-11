"use client";

import {
  ArrowRight,
  ChevronDown,
  Link2,
  Mail,
  Megaphone,
  MousePointerClick,
  Search,
  Share2,
} from "lucide-react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "motion/react";
import { type Ref, useEffect, useId, useMemo, useState } from "react";
import { NumberTicker } from "@/components/motion/number-ticker";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ types */

export type TrafficPeriod = "7d" | "30d" | "90d";
export type TrafficDimension = "source" | "medium" | "campaign";
export type TrafficSourceIcon =
  | "search"
  | "email"
  | "paid"
  | "campaign"
  | "direct"
  | "social"
  | "referral";

export interface TrafficLandingPage {
  path: string;
  visitors: number;
}

export interface TrafficSourceRow {
  id: string;
  label: string;
  domain?: string;
  icon?: TrafficSourceIcon;
  visitors: number;
  previous: number;
  bounceRate: number;
  conversionRate: number;
  trend: number[];
  landingPages?: TrafficLandingPage[];
}

export interface TrafficPeriodTotal {
  visitors: number;
  previous: number;
}

export interface TrafficSourcesData {
  totals: Record<TrafficPeriod, TrafficPeriodTotal>;
  rows: Record<TrafficPeriod, Record<TrafficDimension, TrafficSourceRow[]>>;
}

export interface TrafficFooterInfo {
  dimension: TrafficDimension;
  top?: TrafficSourceRow;
  share: number;
  count: number;
}

export interface TrafficSourcesLabels {
  title: string;
  visitors: string;
  delta: string;
  periods: string;
  dimensions: string;
  source: string;
  medium: string;
  campaign: string;
  count: string;
  bounce: string;
  conversion: string;
  share: string;
  landing: string;
  expand: string;
  empty: string;
}

export interface TrafficSourcesProps {
  data?: TrafficSourcesData;
  period?: TrafficPeriod;
  defaultPeriod?: TrafficPeriod;
  onPeriodChange?: (period: TrafficPeriod) => void;
  dimension?: TrafficDimension;
  defaultDimension?: TrafficDimension;
  onDimensionChange?: (dimension: TrafficDimension) => void;
  maxRows?: number;
  periodLabels?: Partial<Record<TrafficPeriod, string>>;
  barClassNames?: Partial<Record<TrafficDimension, string>>;
  strokeClassNames?: Partial<Record<TrafficDimension, string>>;
  formatNumber?: (value: number) => string;
  formatPercent?: (value: number) => string;
  formatFooter?: (info: TrafficFooterInfo) => string;
  labels?: Partial<TrafficSourcesLabels>;
  className?: string;
}

/* --------------------------------------------------------------- defaults */

const PERIODS: TrafficPeriod[] = ["7d", "30d", "90d"];
const DIMENSIONS: TrafficDimension[] = ["source", "medium", "campaign"];

const numberFormat = new Intl.NumberFormat("en-US");
const percentFormat = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 1,
});
const defaultNumber = (v: number) => numberFormat.format(v);
const defaultPercent = (v: number) => percentFormat.format(v);

const DEFAULT_LABELS: TrafficSourcesLabels = {
  title: "Traffic sources",
  visitors: "visitors",
  delta: "vs previous period",
  periods: "Period",
  dimensions: "Group by",
  source: "Source",
  medium: "Medium",
  campaign: "Campaign",
  count: "Visitors",
  bounce: "Bounce rate",
  conversion: "Conversion",
  share: "Share of visits",
  landing: "Top landing pages",
  expand: "Show landing pages",
  empty: "No traffic in this period",
};

const DEFAULT_PERIOD_LABELS: Record<TrafficPeriod, string> = {
  "7d": "7d",
  "30d": "30d",
  "90d": "90d",
};

const DEFAULT_BARS: Record<TrafficDimension, string> = {
  source: "bg-sky-500/15 dark:bg-sky-400/15",
  medium: "bg-sky-500/15 dark:bg-sky-400/15",
  campaign: "bg-sky-500/15 dark:bg-sky-400/15",
};

const DEFAULT_STROKES: Record<TrafficDimension, string> = {
  source: "stroke-sky-400",
  medium: "stroke-sky-400",
  campaign: "stroke-sky-400",
};

function defaultFooter({ dimension, top, share, count }: TrafficFooterInfo) {
  if (!top) return "";
  return `${top.label} leads with ${percentFormat.format(share)} of visits across ${count} ${dimension === "medium" ? "mediums" : `${dimension}s`}.`;
}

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

interface Seed {
  id: string;
  label: string;
  domain?: string;
  icon?: TrafficSourceIcon;
  weight: number;
  growth: number;
  bounce: number;
  conversion: number;
  pages: string[];
}

const SEEDS: Record<TrafficDimension, Seed[]> = {
  source: [
    { id: "google", label: "google.com", domain: "google.com", icon: "search", weight: 0.34, growth: 0.08, bounce: 0.41, conversion: 0.032, pages: ["/", "/pricing", "/docs"] },
    { id: "direct", label: "Direct", icon: "direct", weight: 0.22, growth: 0.03, bounce: 0.36, conversion: 0.048, pages: ["/", "/dashboard", "/login"] },
    { id: "x", label: "x.com", domain: "x.com", icon: "social", weight: 0.13, growth: 0.21, bounce: 0.58, conversion: 0.014, pages: ["/blog/launch-week", "/", "/changelog"] },
    { id: "github", label: "github.com", domain: "github.com", icon: "referral", weight: 0.1, growth: 0.12, bounce: 0.33, conversion: 0.041, pages: ["/docs", "/docs/install", "/"] },
    { id: "hn", label: "news.ycombinator.com", domain: "news.ycombinator.com", icon: "referral", weight: 0.08, growth: -0.18, bounce: 0.62, conversion: 0.011, pages: ["/blog/launch-week", "/"] },
    { id: "newsletter", label: "Newsletter", icon: "email", weight: 0.06, growth: 0.05, bounce: 0.29, conversion: 0.067, pages: ["/changelog", "/pricing"] },
    { id: "linkedin", label: "linkedin.com", domain: "linkedin.com", icon: "social", weight: 0.04, growth: -0.04, bounce: 0.51, conversion: 0.019, pages: ["/careers", "/about"] },
    { id: "bing", label: "bing.com", domain: "bing.com", icon: "search", weight: 0.03, growth: 0.02, bounce: 0.44, conversion: 0.027, pages: ["/", "/pricing"] },
  ],
  medium: [
    { id: "organic", label: "Organic search", icon: "search", weight: 0.39, growth: 0.07, bounce: 0.42, conversion: 0.031, pages: ["/", "/pricing", "/docs"] },
    { id: "none", label: "Direct", icon: "direct", weight: 0.22, growth: 0.03, bounce: 0.36, conversion: 0.048, pages: ["/", "/dashboard"] },
    { id: "social", label: "Social", icon: "social", weight: 0.17, growth: 0.15, bounce: 0.56, conversion: 0.016, pages: ["/blog/launch-week", "/"] },
    { id: "referral", label: "Referral", icon: "referral", weight: 0.11, growth: -0.06, bounce: 0.47, conversion: 0.028, pages: ["/docs", "/blog/launch-week"] },
    { id: "email", label: "Email", icon: "email", weight: 0.07, growth: 0.04, bounce: 0.29, conversion: 0.067, pages: ["/changelog", "/pricing"] },
    { id: "cpc", label: "Paid search", icon: "paid", weight: 0.04, growth: 0.24, bounce: 0.38, conversion: 0.054, pages: ["/pricing", "/signup"] },
  ],
  campaign: [
    { id: "launch", label: "launch-week", icon: "campaign", weight: 0.38, growth: 0.32, bounce: 0.46, conversion: 0.038, pages: ["/blog/launch-week", "/pricing"] },
    { id: "brand", label: "brand-search", icon: "paid", weight: 0.24, growth: 0.06, bounce: 0.31, conversion: 0.061, pages: ["/", "/pricing"] },
    { id: "digest", label: "weekly-digest", icon: "email", weight: 0.18, growth: 0.02, bounce: 0.28, conversion: 0.052, pages: ["/changelog", "/blog"] },
    { id: "retarget", label: "retargeting-q4", icon: "paid", weight: 0.12, growth: -0.11, bounce: 0.49, conversion: 0.024, pages: ["/pricing", "/signup"] },
    { id: "partners", label: "partner-program", icon: "campaign", weight: 0.08, growth: 0.17, bounce: 0.35, conversion: 0.044, pages: ["/partners", "/"] },
  ],
};

const PERIOD_TOTAL: Record<TrafficPeriod, number> = { "7d": 18_420, "30d": 76_310, "90d": 221_870 };
const PERIOD_BUCKETS: Record<TrafficPeriod, number> = { "7d": 7, "30d": 30, "90d": 13 };

function buildDefaultData(): TrafficSourcesData {
  const rand = rng(42);
  const rows = {} as TrafficSourcesData["rows"];
  const totals = {} as TrafficSourcesData["totals"];
  for (const period of PERIODS) {
    const total = PERIOD_TOTAL[period];
    rows[period] = {} as Record<TrafficDimension, TrafficSourceRow[]>;
    for (const dim of DIMENSIONS) {
      rows[period][dim] = SEEDS[dim].map((s) => {
        const jitter = 0.82 + rand() * 0.36;
        const visitors = Math.round(total * s.weight * jitter);
        const growth = s.growth * (period === "7d" ? 1.4 : period === "90d" ? 0.7 : 1);
        const previous = Math.round(visitors / (1 + growth));
        const n = PERIOD_BUCKETS[period];
        const trend = Array.from({ length: n }, (_, i) => {
          const base = visitors / n;
          const slope = 1 - growth / 2 + (growth * i) / Math.max(1, n - 1);
          return Math.round(base * slope * (0.8 + rand() * 0.4));
        });
        const split = [0.52, 0.31, 0.17];
        return {
          id: s.id,
          label: s.label,
          domain: s.domain,
          icon: s.icon,
          visitors,
          previous,
          bounceRate: Math.min(0.95, s.bounce + (rand() - 0.5) * 0.06),
          conversionRate: s.conversion * (0.9 + rand() * 0.2),
          trend,
          landingPages: s.pages.map((path, i) => ({
            path,
            visitors: Math.round(visitors * (split[i] ?? 0.1) * 0.9),
          })),
        };
      });
    }
    totals[period] = {
      visitors: total,
      previous: Math.round(total / (period === "7d" ? 1.09 : period === "30d" ? 1.064 : 1.041)),
    };
  }
  return { totals, rows };
}

const DEFAULT_DATA = buildDefaultData();

/* -------------------------------------------------------------- pieces */

export interface ChangeDeltaProps {
  from: number;
  to: number;
  variant?: "inline" | "pill";
  className?: string;
}

export function ChangeDelta({ from, to, variant = "inline", className }: ChangeDeltaProps) {
  const change = from === 0 ? 0 : (to - from) / from;
  const up = change >= 0;
  const text = `${up ? "+" : "−"}${Math.abs(change * 100).toFixed(1)}%`;
  return (
    <span
      className={cn(
        "font-medium tabular-nums",
        up ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400",
        variant === "pill"
          ? cn("rounded-full px-1.5 py-0.5 text-xs", up ? "bg-emerald-500/10" : "bg-rose-500/10")
          : "text-[11px]",
        className,
      )}
    >
      {text}
    </span>
  );
}

const ICONS = {
  search: Search,
  email: Mail,
  paid: MousePointerClick,
  campaign: Megaphone,
  direct: ArrowRight,
  social: Share2,
  referral: Link2,
} as const;

const MONO_TINTS = [
  "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  "bg-rose-500/15 text-rose-700 dark:text-rose-300",
  "bg-orange-500/15 text-orange-700 dark:text-orange-300",
];

export interface SourceFaviconProps {
  domain?: string;
  icon?: TrafficSourceIcon;
  label: string;
  className?: string;
}

/** Monogram for domains (tinted by a stable hash), lucide glyph for channels. */
export function SourceFavicon({ domain, icon, label, className }: SourceFaviconProps) {
  const base = "grid size-5 shrink-0 place-items-center rounded-md";
  if (domain) {
    let hash = 0;
    for (const ch of domain) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return (
      <span
        aria-hidden="true"
        className={cn(base, "font-semibold text-[10px] uppercase", MONO_TINTS[hash % MONO_TINTS.length], className)}
      >
        {domain.replace(/^www\./, "").charAt(0)}
      </span>
    );
  }
  if (icon) {
    const Icon = ICONS[icon];
    return (
      <span aria-hidden="true" className={cn(base, "bg-muted text-muted-foreground", className)}>
        <Icon className="size-3" />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={cn(base, "bg-muted font-semibold text-[10px] text-muted-foreground uppercase", className)}>
      {label.charAt(0)}
    </span>
  );
}

function Sparkline({ values, trendKey, strokeClassName, reduce }: { values: number[]; trendKey: string; strokeClassName: string; reduce: boolean }) {
  const w = 56;
  const h = 18;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const d = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * w;
      const y = h - 1 - ((v - min) / (max - min || 1)) * (h - 2);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-[18px] w-14 shrink-0 overflow-visible" aria-hidden="true">
      <motion.path
        key={trendKey}
        d={d}
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={strokeClassName}
        initial={reduce ? { opacity: 0 } : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: reduce ? 0.2 : 0.7, ease: EASE_OUT }}
      />
    </svg>
  );
}

export interface SourceDetailProps {
  id: string;
  pages: TrafficLandingPage[];
  total: number;
  heading: string;
  reduce: boolean;
  formatNumber: (value: number) => string;
  formatPercent: (value: number) => string;
}

export function SourceDetail({ id, pages, total, heading, reduce, formatNumber, formatPercent }: SourceDetailProps) {
  return (
    <motion.div
      id={id}
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0, transition: { duration: 0.18, ease: EASE_OUT } }}
      transition={reduce ? { duration: 0.15 } : SPRING_LAYOUT}
      className="overflow-hidden"
    >
      <div className="px-2 pt-1 pb-2.5 pl-9">
        <h4 className="mb-1 font-medium text-[11px] text-muted-foreground uppercase tracking-wide">{heading}</h4>
        <ul className="flex flex-col gap-1">
          {pages.map((p, i) => (
            <motion.li
              key={p.path}
              initial={{ opacity: 0, x: reduce ? 0 : -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.22, delay: 0.04 * i, ease: EASE_OUT }}
              className="flex items-center justify-between gap-3 text-xs"
            >
              <span className="truncate font-mono text-foreground">{p.path}</span>
              <span className="shrink-0 text-muted-foreground tabular-nums">
                {formatNumber(p.visitors)} · {formatPercent(total ? p.visitors / total : 0)}
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

export interface SourceRowProps {
  row: TrafficSourceRow;
  share: number;
  visitShare: number;
  trendKey: string;
  delay: number;
  reduce: boolean;
  expanded: boolean;
  onToggle: () => void;
  barClassName: string;
  strokeClassName: string;
  labels: TrafficSourcesLabels;
  formatNumber: (value: number) => string;
  formatPercent: (value: number) => string;
  ref?: Ref<HTMLLIElement>;
}

export function SourceRow({
  row,
  share,
  visitShare,
  trendKey,
  delay,
  reduce,
  expanded,
  onToggle,
  barClassName,
  strokeClassName,
  labels,
  formatNumber,
  formatPercent,
  ref,
}: SourceRowProps) {
  const detailId = useId();
  const [hover, setHover] = useState(false);
  const pages = row.landingPages ?? [];
  return (
    <motion.li
      ref={ref}
      layout={reduce ? false : "position"}
      initial={{ opacity: 0, y: reduce ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ ...SPRING_LAYOUT, opacity: { duration: 0.2, delay }, y: { ...SPRING_LAYOUT, delay } }}
      className="relative"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={pages.length ? detailId : undefined}
        aria-label={`${row.label}: ${formatNumber(row.visitors)}. ${labels.expand}`}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        className="relative flex h-10 w-full items-center gap-3 rounded-lg px-2 text-left text-sm outline-none transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="relative flex h-7 min-w-0 flex-1 items-center gap-2 px-1.5">
          <motion.span
            aria-hidden="true"
            className={cn("absolute inset-y-0 left-0 rounded-md", barClassName)}
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${Math.max(3, share * 100)}%` }}
            transition={reduce ? { duration: 0 } : { ...SPRING_LAYOUT, delay }}
          />
          <SourceFavicon domain={row.domain} icon={row.icon} label={row.label} className="relative" />
          <span className="relative truncate text-foreground">{row.label}</span>
        </span>
        <Sparkline values={row.trend} trendKey={trendKey} strokeClassName={strokeClassName} reduce={reduce} />
        <span className="flex w-24 shrink-0 flex-col items-end leading-tight">
          <span className="font-medium text-foreground tabular-nums">
            <NumberTicker value={row.visitors} format={formatNumber} startOnView={false} duration={0.6} />
          </span>
          <ChangeDelta from={row.previous} to={row.visitors} />
        </span>
        <motion.span
          aria-hidden="true"
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
          className="text-muted-foreground"
        >
          <ChevronDown className="size-3.5" />
        </motion.span>
      </button>
      <AnimatePresence>
        {hover && !expanded ? (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, y: reduce ? 0 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className="pointer-events-none absolute top-full left-10 z-20 mt-1 grid min-w-44 grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 rounded-lg border border-border bg-popover px-2.5 py-2 text-popover-foreground text-xs shadow-lg"
          >
            <span className="text-muted-foreground">{labels.share}</span>
            <span className="text-right tabular-nums">{formatPercent(visitShare)}</span>
            <span className="text-muted-foreground">{labels.bounce}</span>
            <span className="text-right tabular-nums">{formatPercent(row.bounceRate)}</span>
            <span className="text-muted-foreground">{labels.conversion}</span>
            <span className="text-right tabular-nums">{formatPercent(row.conversionRate)}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            key="stats"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0, transition: { duration: 0.18, ease: EASE_OUT } }}
            transition={reduce ? { duration: 0.15 } : SPRING_LAYOUT}
            className="flex gap-4 overflow-hidden px-2 pl-11 text-xs"
          >
            <span className="text-muted-foreground">
              {labels.bounce} <span className="text-foreground tabular-nums">{formatPercent(row.bounceRate)}</span>
            </span>
            <span className="text-muted-foreground">
              {labels.conversion} <span className="text-foreground tabular-nums">{formatPercent(row.conversionRate)}</span>
            </span>
          </motion.div>
        ) : null}
        {expanded && pages.length ? (
          <SourceDetail
            key="pages"
            id={detailId}
            pages={pages}
            total={row.visitors}
            heading={labels.landing}
            reduce={reduce}
            formatNumber={formatNumber}
            formatPercent={formatPercent}
          />
        ) : null}
      </AnimatePresence>
    </motion.li>
  );
}

function Segmented<T extends string>({
  items,
  value,
  onChange,
  label,
  getLabel,
  groupId,
  reduce,
  fullWidth = false,
}: {
  items: T[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  getLabel: (v: T) => string;
  groupId: string;
  reduce: boolean;
  fullWidth?: boolean;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "gap-0.5 rounded-lg bg-muted p-0.5",
        fullWidth ? "grid w-full grid-cols-3" : "flex",
      )}
    >
      <LayoutGroup id={groupId}>
        {items.map((it) => {
          const selected = it === value;
          return (
            <button
              key={it}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onChange(it)}
              className={cn(
                "relative rounded-md px-2.5 py-1 font-medium text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                fullWidth && "text-center",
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
              <span className="relative">{getLabel(it)}</span>
            </button>
          );
        })}
      </LayoutGroup>
    </div>
  );
}

export interface SourceListProps {
  rows: TrafficSourceRow[];
  total: number;
  period: TrafficPeriod;
  dimension: TrafficDimension;
  dimensions: TrafficDimension[];
  onDimensionChange: (dimension: TrafficDimension) => void;
  maxRows: number;
  reduce: boolean;
  labels: TrafficSourcesLabels;
  barClassNames: Record<TrafficDimension, string>;
  strokeClassNames: Record<TrafficDimension, string>;
  formatNumber: (value: number) => string;
  formatPercent: (value: number) => string;
}

export function SourceList({
  rows,
  total,
  period,
  dimension,
  dimensions,
  onDimensionChange,
  maxRows,
  reduce,
  labels,
  barClassNames,
  strokeClassNames,
  formatNumber,
  formatPercent,
}: SourceListProps) {
  const groupId = useId();
  const [expanded, setExpanded] = useState<string | null>(null);
  const sorted = useMemo(
    () => [...rows].sort((a, b) => b.visitors - a.visitors).slice(0, maxRows),
    [rows, maxRows],
  );
  const top = Math.max(1, sorted[0]?.visitors ?? 1);
  const [cascadeKey, setCascadeKey] = useState<TrafficDimension | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setCascadeKey(dimension), 600);
    return () => window.clearTimeout(t);
  }, [dimension]);
  const cascade = cascadeKey !== dimension;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2">
        <Segmented
          items={dimensions}
          value={dimension}
          onChange={(d) => {
            setExpanded(null);
            onDimensionChange(d);
          }}
          label={labels.dimensions}
          getLabel={(d) => labels[d]}
          groupId={`${groupId}-dim`}
          reduce={reduce}
          fullWidth
        />
      </div>
      <motion.ul
        className="relative flex flex-col"
        layout={reduce ? false : "size"}
        transition={SPRING_LAYOUT}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {sorted.length === 0 ? (
            <motion.li key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-8 text-center text-muted-foreground text-sm">
              {labels.empty}
            </motion.li>
          ) : (
            sorted.map((row, i) => (
              <SourceRow
                key={`${dimension}-${row.id}`}
                row={row}
                share={row.visitors / top}
                visitShare={total ? row.visitors / total : 0}
                trendKey={`${period}-${dimension}`}
                delay={cascade ? i * 0.04 : 0}
                reduce={reduce}
                expanded={expanded === row.id}
                onToggle={() => setExpanded((e) => (e === row.id ? null : row.id))}
                barClassName={barClassNames[dimension]}
                strokeClassName={strokeClassNames[dimension]}
                labels={labels}
                formatNumber={formatNumber}
                formatPercent={formatPercent}
              />
            ))
          )}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}

export interface TrafficHeaderProps {
  total: TrafficPeriodTotal;
  period: TrafficPeriod;
  periods: TrafficPeriod[];
  periodLabels: Record<TrafficPeriod, string>;
  onPeriodChange: (period: TrafficPeriod) => void;
  labels: TrafficSourcesLabels;
}

export function TrafficHeader({ total, period, periods, periodLabels, onPeriodChange, labels }: TrafficHeaderProps) {
  const reduce = useReducedMotion() ?? false;
  const groupId = useId();
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex flex-col gap-1">
        <h3 className="font-medium text-muted-foreground text-sm">{labels.title}</h3>
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-semibold text-3xl text-foreground tracking-tight">
            <NumberTicker value={total.visitors} format={defaultNumber} startOnView={false} duration={0.7} />
          </span>
          <span className="text-muted-foreground text-sm">{labels.visitors}</span>
          <span className="inline-flex items-center gap-1.5">
            <ChangeDelta from={total.previous} to={total.visitors} variant="pill" />
            <span className="text-muted-foreground text-xs">{labels.delta}</span>
          </span>
        </div>
      </div>
      <Segmented
        items={periods}
        value={period}
        onChange={onPeriodChange}
        label={labels.periods}
        getLabel={(p) => periodLabels[p]}
        groupId={`${groupId}-period`}
        reduce={reduce}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ root */

export function TrafficSources({
  data = DEFAULT_DATA,
  period: periodProp,
  defaultPeriod = "30d",
  onPeriodChange,
  dimension: dimensionProp,
  defaultDimension = "source",
  onDimensionChange,
  maxRows = 6,
  periodLabels,
  barClassNames,
  strokeClassNames,
  formatNumber = defaultNumber,
  formatPercent = defaultPercent,
  formatFooter = defaultFooter,
  labels: labelsProp,
  className,
}: TrafficSourcesProps) {
  const reduce = useReducedMotion() ?? false;
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelsProp }), [labelsProp]);
  const pLabels = useMemo(() => ({ ...DEFAULT_PERIOD_LABELS, ...periodLabels }), [periodLabels]);
  const bars = useMemo(() => ({ ...DEFAULT_BARS, ...barClassNames }), [barClassNames]);
  const strokes = useMemo(() => ({ ...DEFAULT_STROKES, ...strokeClassNames }), [strokeClassNames]);

  const [innerPeriod, setInnerPeriod] = useState<TrafficPeriod>(defaultPeriod);
  const [innerDim, setInnerDim] = useState<TrafficDimension>(defaultDimension);
  const period = periodProp ?? innerPeriod;
  const dimension = dimensionProp ?? innerDim;

  const rows = data.rows[period]?.[dimension] ?? [];
  const total = data.totals[period] ?? { visitors: 0, previous: 0 };
  const topRow = rows.reduce<TrafficSourceRow | undefined>((best, r) => (!best || r.visitors > best.visitors ? r : best), undefined);
  const footer = formatFooter({
    dimension,
    top: topRow,
    share: topRow && total.visitors ? topRow.visitors / total.visitors : 0,
    count: rows.length,
  });

  return (
    <div className={cn("flex w-full flex-col gap-4 rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm", className)}>
      <TrafficHeader
        total={total}
        period={period}
        periods={PERIODS}
        periodLabels={pLabels}
        onPeriodChange={(p) => {
          if (periodProp === undefined) setInnerPeriod(p);
          onPeriodChange?.(p);
        }}
        labels={labels}
      />
      <SourceList
        rows={rows}
        total={total.visitors}
        period={period}
        dimension={dimension}
        dimensions={DIMENSIONS}
        onDimensionChange={(d) => {
          if (dimensionProp === undefined) setInnerDim(d);
          onDimensionChange?.(d);
        }}
        maxRows={maxRows}
        reduce={reduce}
        labels={labels}
        barClassNames={bars}
        strokeClassNames={strokes}
        formatNumber={formatNumber}
        formatPercent={formatPercent}
      />
      {footer ? <p className="border-border border-t pt-3 text-muted-foreground text-xs">{footer}</p> : null}
    </div>
  );
}
