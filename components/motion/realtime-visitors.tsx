"use client";

import { Pause, Play } from "lucide-react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "motion/react";
import { type Ref, useCallback, useEffect, useMemo, useState } from "react";
import { NumberTicker } from "@/components/motion/number-ticker";
import { EASE_OUT, SPRING_LAYOUT, SPRING_PRESS } from "@/lib/ease";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ types */

export type RealtimeTab = "pages" | "referrers" | "countries";

export interface RealtimeCity {
  id: string;
  city: string;
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
  visitors: number;
}

export interface RealtimeRow {
  id: string;
  label: string;
  visitors: number;
  code?: string;
}

export interface RealtimeEvent {
  id: string;
  cityId: string;
  city: string;
  countryCode: string;
  page: string;
  referrer: string;
  at: number;
}

export interface RealtimeVisitorsLabels {
  title: string;
  live: string;
  paused: string;
  visitors: string;
  unit: string;
  minutes: string;
  minutesStart: string;
  minutesEnd: string;
  delta: string;
  activity: string;
  now: string;
  from: string;
  map: string;
  pages: string;
  referrers: string;
  countries: string;
  tabs: string;
  count: string;
  empty: string;
}

export interface RealtimeVisitorsProps {
  cities?: RealtimeCity[];
  pages?: RealtimeRow[];
  referrers?: RealtimeRow[];
  minutes?: number[];
  events?: RealtimeEvent[];
  maxEvents?: number;
  live?: boolean;
  intervalMs?: number;
  ticksPerMinute?: number;
  maxRows?: number;
  tab?: RealtimeTab;
  defaultTab?: RealtimeTab;
  onTabChange?: (tab: RealtimeTab) => void;
  accentColor?: string;
  accentClassName?: string;
  barClassNames?: Partial<Record<RealtimeTab, string>>;
  formatValue?: (value: number) => string;
  labels?: Partial<RealtimeVisitorsLabels>;
  className?: string;
}

/* --------------------------------------------------------------- defaults */

const numberFormat = new Intl.NumberFormat("en-US");
const defaultFormat = (value: number) => numberFormat.format(value);

const DEFAULT_LABELS: RealtimeVisitorsLabels = {
  title: "Realtime",
  live: "Live",
  paused: "Paused",
  visitors: "visitors online",
  unit: "visitors",
  minutes: "Visitors per minute, last 30 minutes",
  minutesStart: "30 min ago",
  minutesEnd: "now",
  delta: "vs 30 min ago",
  activity: "Latest arrivals",
  now: "now",
  from: "from",
  map: "Map of visitor locations",
  pages: "Pages",
  referrers: "Referrers",
  countries: "Countries",
  tabs: "Active visitors by",
  count: "Visitors",
  empty: "No one here right now",
};

const DEFAULT_BARS: Record<RealtimeTab, string> = {
  pages: "bg-emerald-500/15",
  referrers: "bg-sky-500/15",
  countries: "bg-violet-500/15",
};

const DEFAULT_CITIES: RealtimeCity[] = [
  { id: "sf", city: "San Francisco", country: "United States", countryCode: "US", lat: 37.77, lng: -122.42, visitors: 38 },
  { id: "nyc", city: "New York", country: "United States", countryCode: "US", lat: 40.71, lng: -74.0, visitors: 31 },
  { id: "tor", city: "Toronto", country: "Canada", countryCode: "CA", lat: 43.65, lng: -79.38, visitors: 12 },
  { id: "sao", city: "São Paulo", country: "Brazil", countryCode: "BR", lat: -23.55, lng: -46.63, visitors: 9 },
  { id: "lon", city: "London", country: "United Kingdom", countryCode: "GB", lat: 51.51, lng: -0.13, visitors: 27 },
  { id: "ber", city: "Berlin", country: "Germany", countryCode: "DE", lat: 52.52, lng: 13.4, visitors: 19 },
  { id: "par", city: "Paris", country: "France", countryCode: "FR", lat: 48.86, lng: 2.35, visitors: 11 },
  { id: "lag", city: "Lagos", country: "Nigeria", countryCode: "NG", lat: 6.52, lng: 3.38, visitors: 5 },
  { id: "blr", city: "Bengaluru", country: "India", countryCode: "IN", lat: 12.97, lng: 77.59, visitors: 21 },
  { id: "sin", city: "Singapore", country: "Singapore", countryCode: "SG", lat: 1.35, lng: 103.82, visitors: 8 },
  { id: "tok", city: "Tokyo", country: "Japan", countryCode: "JP", lat: 35.68, lng: 139.69, visitors: 14 },
  { id: "syd", city: "Sydney", country: "Australia", countryCode: "AU", lat: -33.87, lng: 151.21, visitors: 7 },
];

const DEFAULT_PAGES: RealtimeRow[] = [
  { id: "home", label: "/", visitors: 64 },
  { id: "pricing", label: "/pricing", visitors: 41 },
  { id: "docs", label: "/docs/getting-started", visitors: 33 },
  { id: "blog", label: "/blog/launch-week", visitors: 29 },
  { id: "changelog", label: "/changelog", visitors: 17 },
  { id: "signup", label: "/signup", visitors: 12 },
  { id: "about", label: "/about", visitors: 6 },
];

const DEFAULT_REFERRERS: RealtimeRow[] = [
  { id: "direct", label: "Direct", visitors: 71 },
  { id: "google", label: "google.com", visitors: 54 },
  { id: "x", label: "x.com", visitors: 32 },
  { id: "hn", label: "news.ycombinator.com", visitors: 26 },
  { id: "github", label: "github.com", visitors: 13 },
  { id: "reddit", label: "reddit.com", visitors: 6 },
];

const DEFAULT_MINUTES: number[] = [
  148, 152, 157, 150, 161, 166, 159, 170, 174, 168, 176, 181, 175, 183, 188,
  179, 186, 192, 185, 194, 190, 197, 201, 193, 199, 196, 204, 198, 200, 202,
  202,
];

const DEFAULT_EVENTS: RealtimeEvent[] = [
  { id: "e3", cityId: "lon", city: "London", countryCode: "GB", page: "/pricing", referrer: "google.com", at: -4 },
  { id: "e2", cityId: "sf", city: "San Francisco", countryCode: "US", page: "/docs/getting-started", referrer: "github.com", at: -19 },
  { id: "e1", cityId: "tok", city: "Tokyo", countryCode: "JP", page: "/", referrer: "x.com", at: -47 },
];

/* ------------------------------------------------------------- feed hook */

export interface UseVisitorFeedOptions {
  cities: RealtimeCity[];
  pages: RealtimeRow[];
  referrers: RealtimeRow[];
  minutes: number[];
  events: RealtimeEvent[];
  maxEvents: number;
  active: boolean;
  intervalMs: number;
  ticksPerMinute: number;
}

type PulsingCity = RealtimeCity & { pulse: number };

interface FeedState {
  cities: PulsingCity[];
  pages: RealtimeRow[];
  referrers: RealtimeRow[];
  minutes: number[];
  minuteTick: number;
  events: RealtimeEvent[];
  tick: number;
  serial: number;
}

function pickWeighted<T extends { visitors: number }>(items: T[], bias = 1) {
  const total = items.reduce((s, it) => s + it.visitors + bias, 0);
  let r = Math.random() * total;
  for (const it of items) {
    r -= it.visitors + bias;
    if (r <= 0) return it;
  }
  return items[items.length - 1];
}

function bump(rows: RealtimeRow[], id: string | undefined, by: number) {
  return rows.map((r) =>
    r.id === id ? { ...r, visitors: Math.max(0, r.visitors + by) } : r,
  );
}

function sumVisitors(rows: { visitors: number }[]) {
  return rows.reduce((s, r) => s + r.visitors, 0);
}

export function useVisitorFeed({
  cities,
  pages,
  referrers,
  minutes,
  events,
  maxEvents,
  active,
  intervalMs,
  ticksPerMinute,
}: UseVisitorFeedOptions) {
  const [state, setState] = useState<FeedState>(() => ({
    cities: cities.map((c) => ({ ...c, pulse: 0 })),
    pages,
    referrers,
    minutes,
    minuteTick: 0,
    events: events.slice(0, Math.max(0, maxEvents)),
    tick: 0,
    serial: 0,
  }));

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setState((s) => {
        const tick = s.tick + 1;
        const clock = (tick * intervalMs) / 1000;
        const total = sumVisitors(s.cities);
        const arrive = total === 0 || Math.random() < 0.58;
        let next: FeedState = { ...s, tick };
        if (arrive && s.cities.length > 0) {
          const city = pickWeighted(s.cities);
          const page = s.pages.length ? pickWeighted(s.pages) : undefined;
          const ref = s.referrers.length ? pickWeighted(s.referrers) : undefined;
          const serial = s.serial + 1;
          next = {
            ...next,
            serial,
            cities: s.cities.map((c) =>
              c.id === city.id
                ? { ...c, visitors: c.visitors + 1, pulse: c.pulse + 1 }
                : c,
            ),
            pages: bump(s.pages, page?.id, 1),
            referrers: bump(s.referrers, ref?.id, 1),
            events: [
              {
                id: `live-${serial}`,
                cityId: city.id,
                city: city.city,
                countryCode: city.countryCode,
                page: page?.label ?? "/",
                referrer: ref?.label ?? "Direct",
                at: clock,
              },
              ...s.events,
            ].slice(0, Math.max(0, maxEvents)),
          };
        } else if (!arrive) {
          const pool = s.cities.filter((c) => c.visitors > 0);
          const city = pickWeighted(pool, 0);
          const page = pickWeighted(
            s.pages.filter((p) => p.visitors > 0),
            0,
          ) as RealtimeRow | undefined;
          const ref = pickWeighted(
            s.referrers.filter((p) => p.visitors > 0),
            0,
          ) as RealtimeRow | undefined;
          next = {
            ...next,
            cities: s.cities.map((c) =>
              c.id === city.id ? { ...c, visitors: c.visitors - 1 } : c,
            ),
            pages: bump(s.pages, page?.id, -1),
            referrers: bump(s.referrers, ref?.id, -1),
          };
        }
        if (ticksPerMinute > 0 && tick % ticksPerMinute === 0) {
          next = {
            ...next,
            minutes: [...next.minutes.slice(1), sumVisitors(next.cities)],
            minuteTick: next.minuteTick + 1,
          };
        }
        return next;
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [active, intervalMs, maxEvents, ticksPerMinute]);

  const total = sumVisitors(state.cities);
  const minuteValues = useMemo(() => {
    if (state.minutes.length === 0) return [total];
    return [...state.minutes.slice(0, -1), total];
  }, [state.minutes, total]);

  return {
    cities: state.cities,
    pages: state.pages,
    referrers: state.referrers,
    events: state.events,
    minutes: minuteValues,
    minuteTick: state.minuteTick,
    clock: (state.tick * intervalMs) / 1000,
    total,
  };
}

/* ------------------------------------------------------------ delta pill */

export interface DeltaPillProps {
  from: number;
  to: number;
  suffix: string;
  className?: string;
}

export function DeltaPill({ from, to, suffix, className }: DeltaPillProps) {
  const change = from === 0 ? 0 : (to - from) / from;
  const up = change >= 0;
  const pct = `${up ? "+" : "−"}${Math.abs(change * 100).toFixed(1)}%`;
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs", className)}>
      <span
        className={cn(
          "rounded-full px-1.5 py-0.5 font-medium tabular-nums",
          up
            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            : "bg-rose-500/10 text-rose-600 dark:text-rose-400",
        )}
      >
        {pct}
      </span>
      <span className="text-muted-foreground">{suffix}</span>
    </span>
  );
}

/* ----------------------------------------------------------- minute bars */

export interface MinuteBarsProps {
  values: number[];
  tick: number;
  reduce: boolean;
  barClassName?: string;
  restClassName?: string;
  label: string;
  className?: string;
}

export function MinuteBars({
  values,
  tick,
  reduce,
  barClassName = "bg-emerald-500",
  restClassName = "bg-foreground/30",
  label,
  className,
}: MinuteBarsProps) {
  const visible = Math.max(1, values.length - 1);
  const max = Math.max(1, ...values);
  const min = Math.min(...values);
  const floor = Math.max(0, min - (max - min) * 0.6);
  const step = 100 / values.length;
  return (
    <div
      role="img"
      aria-label={`${label}: ${values.slice(1).join(", ")}`}
      className={cn("relative h-12 w-full overflow-hidden", className)}
    >
      <motion.div
        key={tick}
        className="flex h-full items-end"
        style={{ width: `${(values.length / visible) * 100}%` }}
        initial={tick === 0 || reduce ? false : { x: "0%" }}
        animate={{ x: `-${step}%` }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
      >
        {values.map((v, i) => {
          const h = ((v - floor) / (max - floor || 1)) * 100;
          const newest = i === values.length - 1;
          return (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: bars are positional minutes
              key={i}
              className="flex h-full flex-1 items-end px-[1px]"
            >
              <motion.div
                className={cn(
                  "w-full rounded-full",
                  newest ? barClassName : restClassName,
                )}
                initial={reduce ? false : { scaleY: 0 }}
                animate={{ scaleY: 1, height: `${Math.max(6, h)}%` }}
                style={{ originY: 1 }}
                transition={{
                  scaleY: { duration: 0.5, ease: EASE_OUT, delay: i * 0.012 },
                  height: reduce ? { duration: 0 } : SPRING_LAYOUT,
                }}
              />
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}

/* ----------------------------------------------------------- live header */

export interface LiveHeaderProps {
  total: number;
  minutes: number[];
  minuteTick: number;
  running: boolean;
  reduce: boolean;
  labels: RealtimeVisitorsLabels;
  accentClassName: string;
}

export function LiveHeader({
  total,
  minutes,
  minuteTick,
  running,
  reduce,
  labels,
  accentClassName,
}: LiveHeaderProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 text-muted-foreground text-xs">
        <span className="font-medium text-foreground">{labels.title}</span>
        <div className="flex items-center gap-2">
          <span className="relative flex size-2">
            {running && !reduce ? (
              <motion.span
                className={cn("absolute inset-0 rounded-full", accentClassName)}
                animate={{ scale: [1, 2.4], opacity: [0.6, 0] }}
                transition={{ duration: 1.4, repeat: Number.POSITIVE_INFINITY, ease: EASE_OUT }}
              />
            ) : null}
            <span
              className={cn(
                "relative size-2 rounded-full transition-colors",
                running ? accentClassName : "bg-muted-foreground/50",
              )}
            />
          </span>
          <span aria-live="polite">{running ? labels.live : labels.paused}</span>
        </div>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-semibold text-4xl text-foreground tracking-tight">
          <NumberTicker value={total} format={defaultFormat} startOnView={false} duration={0.6} />
        </span>
        <span className="text-muted-foreground text-sm">{labels.visitors}</span>
        <DeltaPill from={minutes[1] ?? minutes[0] ?? total} to={total} suffix={labels.delta} />
      </div>
      <div>
        <MinuteBars
          values={minutes}
          tick={minuteTick}
          reduce={reduce}
          barClassName={accentClassName}
          label={labels.minutes}
        />
        <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
          <span>{labels.minutesStart}</span>
          <span>{labels.minutesEnd}</span>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- map */

// Rough continent outlines in [lng, lat]; sampled into a dot grid once.
const LAND: [number, number][][] = [
  [[-168, 66], [-162, 70], [-140, 70], [-120, 73], [-95, 74], [-80, 73], [-62, 60], [-55, 52], [-66, 45], [-70, 42], [-76, 35], [-81, 31], [-80, 25], [-83, 29], [-90, 30], [-97, 27], [-97, 21], [-87, 21], [-88, 16], [-83, 10], [-78, 8], [-85, 11], [-92, 15], [-105, 20], [-112, 29], [-117, 33], [-124, 40], [-124, 48], [-133, 56], [-150, 60], [-165, 60]],
  [[-55, 60], [-44, 60], [-20, 70], [-20, 82], [-60, 82], [-72, 77], [-55, 68]],
  [[-80, 8], [-60, 10], [-50, 0], [-35, -6], [-40, -22], [-48, -28], [-58, -38], [-65, -42], [-68, -55], [-75, -50], [-73, -38], [-71, -18], [-81, -5]],
  [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [10, 58], [5, 62], [15, 69], [28, 71], [40, 68], [60, 70], [80, 73], [105, 78], [140, 72], [160, 70], [180, 68], [180, 64], [165, 60], [160, 55], [143, 50], [140, 42], [130, 35], [121, 31], [121, 24], [110, 20], [106, 10], [100, 13], [100, 3], [98, 8], [92, 22], [80, 15], [78, 8], [72, 20], [67, 25], [57, 25], [52, 27], [48, 30], [56, 24], [59, 22], [52, 16], [44, 12], [38, 20], [34, 28], [35, 36], [28, 36], [26, 40], [22, 37], [18, 40], [12, 44], [12, 38], [8, 44], [3, 43], [-1, 37]],
  [[-17, 21], [-10, 30], [-5, 36], [10, 37], [20, 32], [32, 31], [35, 28], [43, 12], [51, 12], [40, -5], [40, -15], [35, -25], [20, -35], [17, -29], [12, -17], [13, -6], [9, 3], [-8, 4], [-17, 14]],
  [[114, -22], [123, -16], [131, -11], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [140, -38], [130, -32], [115, -34]],
  [[-6, 50], [2, 51], [-2, 56], [-5, 59], [-6, 56]],
  [[130, 31], [140, 35], [142, 40], [145, 44], [141, 45], [139, 38], [132, 34]],
  [[95, 5], [105, -6], [120, -9], [140, -9], [141, -3], [130, 0], [118, 5], [108, 2], [100, 0]],
  [[43, -12], [50, -15], [48, -25], [44, -24]],
  [[166, -46], [174, -41], [178, -38], [173, -35], [168, -44]],
];

const MAP_TOP = 80;
const MAP_BOTTOM = -58;
const MAP_W = 360;
const MAP_H = MAP_TOP - MAP_BOTTOM;
const DOT_STEP = 3.6;

function inside([x, y]: [number, number], poly: [number, number][]) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      hit = !hit;
    }
  }
  return hit;
}

const MAP_DOTS: { x: number; y: number }[] = (() => {
  const dots: { x: number; y: number }[] = [];
  for (let lat = MAP_TOP - DOT_STEP / 2; lat > MAP_BOTTOM; lat -= DOT_STEP) {
    for (let lng = -180 + DOT_STEP / 2; lng < 180; lng += DOT_STEP) {
      if (LAND.some((p) => inside([lng, lat], p))) {
        dots.push({ x: lng + 180, y: MAP_TOP - lat });
      }
    }
  }
  return dots;
})();

export interface VisitorMapProps {
  cities: PulsingCity[];
  color: string;
  label: string;
  unit: string;
  formatValue: (value: number) => string;
  activeId: string | null;
  onActiveChange: (id: string | null) => void;
  className?: string;
}

export function VisitorMap({
  cities,
  color,
  label,
  unit,
  formatValue,
  activeId,
  onActiveChange,
  className,
}: VisitorMapProps) {
  const reduce = useReducedMotion() ?? false;
  const max = Math.max(1, ...cities.map((c) => c.visitors));
  const active = cities.find((c) => c.id === activeId && c.visitors > 0);
  return (
    <figure
      aria-label={label}
      className={cn("relative w-full", className)}
      style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}
    >
      <svg
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        className="absolute inset-0 size-full text-foreground/15"
        aria-hidden="true"
      >
        {MAP_DOTS.map((d) => (
          <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r={0.95} fill="currentColor" />
        ))}
      </svg>
      {cities.map((c) => {
        if (c.visitors <= 0) return null;
        const left = ((c.lng + 180) / MAP_W) * 100;
        const top = ((MAP_TOP - c.lat) / MAP_H) * 100;
        const size = 6 + Math.sqrt(c.visitors / max) * 8;
        const lit = activeId === c.id;
        return (
          <button
            key={c.id}
            type="button"
            aria-label={`${c.city}, ${c.country}: ${formatValue(c.visitors)} ${unit}`}
            onMouseEnter={() => onActiveChange(c.id)}
            onMouseLeave={() => onActiveChange(null)}
            onFocus={() => onActiveChange(c.id)}
            onBlur={() => onActiveChange(null)}
            className="-translate-x-1/2 -translate-y-1/2 absolute grid size-5 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
            style={{ left: `${left}%`, top: `${top}%` }}
          >
            {!reduce ? (
              <motion.span
                key={c.pulse}
                aria-hidden="true"
                className="absolute rounded-full"
                style={{ width: size, height: size, backgroundColor: color }}
                initial={{ scale: 1, opacity: c.pulse === 0 ? 0 : 0.55 }}
                animate={{ scale: 3.2, opacity: 0 }}
                transition={{ duration: 1.2, ease: EASE_OUT }}
              />
            ) : null}
            <motion.span
              aria-hidden="true"
              className="relative rounded-full ring-2 ring-background"
              style={{ backgroundColor: color }}
              animate={{
                width: size,
                height: size,
                scale: lit && !reduce ? 1.35 : 1,
                opacity: activeId && !lit ? 0.45 : 1,
              }}
              transition={SPRING_PRESS}
            />
          </button>
        );
      })}
      <AnimatePresence>
        {active ? (
          <motion.div
            key={active.id}
            aria-hidden="true"
            className="-translate-x-1/2 pointer-events-none absolute z-10 whitespace-nowrap rounded-md border border-border bg-popover px-2 py-1 text-popover-foreground text-xs shadow-md"
            style={{
              left: `${((active.lng + 180) / MAP_W) * 100}%`,
              top: `calc(${((MAP_TOP - active.lat) / MAP_H) * 100}% - 3rem)`,
            }}
            initial={{ opacity: 0, y: reduce ? 0 : 4, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
          >
            <div className="font-medium">{active.city}</div>
            <div className="text-muted-foreground">
              {active.country} · {formatValue(active.visitors)} {unit}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </figure>
  );
}

/* ------------------------------------------------------------ list rows */

function CodeChip({ code }: { code: string }) {
  return (
    <span className="inline-flex h-4 min-w-6 shrink-0 items-center justify-center rounded-sm bg-muted px-1 font-medium font-mono text-[9px] text-muted-foreground">
      {code}
    </span>
  );
}

export interface ActiveRowProps {
  row: RealtimeRow;
  tab: RealtimeTab;
  share: number;
  delay: number;
  reduce: boolean;
  barClassName: string;
  ref?: Ref<HTMLLIElement>;
}

export function ActiveRow({ row, tab, share, delay, reduce, barClassName, ref }: ActiveRowProps) {
  return (
    <motion.li
      ref={ref}
      layout={reduce ? false : "position"}
      initial={{ opacity: 0, y: reduce ? 0 : 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ ...SPRING_LAYOUT, opacity: { duration: 0.2, delay } , y: { ...SPRING_LAYOUT, delay } }}
      className="relative flex h-8 items-center justify-between gap-3 px-2 text-sm"
    >
      <motion.span
        aria-hidden="true"
        className={cn("absolute inset-y-0.5 left-0 rounded-md", barClassName)}
        initial={reduce ? false : { width: 0 }}
        animate={{ width: `${Math.max(2, share * 100)}%` }}
        transition={reduce ? { duration: 0 } : { ...SPRING_LAYOUT, delay }}
      />
      <span className="relative flex min-w-0 items-center gap-2">
        {row.code ? <CodeChip code={row.code} /> : null}
        <span className={cn("truncate text-foreground", tab === "pages" && "font-mono text-[13px]")}>
          {row.label}
        </span>
      </span>
      <span className="relative font-medium text-foreground tabular-nums">
        <NumberTicker value={row.visitors} format={defaultFormat} startOnView={false} duration={0.5} />
      </span>
    </motion.li>
  );
}

const TABS: RealtimeTab[] = ["pages", "referrers", "countries"];

export interface ActiveListProps {
  rows: Record<RealtimeTab, RealtimeRow[]>;
  tab: RealtimeTab;
  onTabChange: (tab: RealtimeTab) => void;
  maxRows: number;
  reduce: boolean;
  labels: RealtimeVisitorsLabels;
  barClassNames: Record<RealtimeTab, string>;
  onPauseChange: (paused: boolean) => void;
}

export function ActiveList({
  rows,
  tab,
  onTabChange,
  maxRows,
  reduce,
  labels,
  barClassNames,
  onPauseChange,
}: ActiveListProps) {
  const sorted = useMemo(
    () =>
      [...rows[tab]]
        .filter((r) => r.visitors > 0)
        .sort((a, b) => b.visitors - a.visitors)
        .slice(0, maxRows),
    [rows, tab, maxRows],
  );
  const top = Math.max(1, sorted[0]?.visitors ?? 1);
  const [mountedTab, setMountedTab] = useState<RealtimeTab | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setMountedTab(tab), 600);
    return () => window.clearTimeout(t);
  }, [tab]);
  const cascade = mountedTab !== tab;

  return (
    <section
      aria-label={labels.tabs}
      className="flex flex-col gap-2"
      onPointerEnter={() => onPauseChange(true)}
      onPointerLeave={() => onPauseChange(false)}
      onFocus={() => onPauseChange(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onPauseChange(false);
      }}
    >
      <div
        role="tablist"
        aria-label={labels.tabs}
        className="grid w-full grid-cols-3 gap-0.5 rounded-full bg-muted p-1"
      >
        <LayoutGroup id="realtime-tabs">
          {TABS.map((t) => {
            const selected = t === tab;
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onTabChange(t)}
                className={cn(
                  "relative rounded-full px-2.5 py-1 text-center font-medium text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  selected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId="realtime-tab-pill"
                    className="absolute inset-0 rounded-full bg-background shadow-sm"
                    transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                  />
                ) : null}
                <span className="relative">{labels[t]}</span>
              </button>
            );
          })}
        </LayoutGroup>
      </div>
      <div className="flex items-center justify-between px-1 text-muted-foreground text-xs">
        <span>{labels[tab]}</span>
        <span>{labels.count}</span>
      </div>
      <ul className="relative flex flex-col" style={{ minHeight: `${maxRows * 2}rem` }}>
        <AnimatePresence mode="popLayout" initial={false}>
          {sorted.length === 0 ? (
            <motion.li
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-6 text-center text-muted-foreground text-sm"
            >
              {labels.empty}
            </motion.li>
          ) : (
            sorted.map((row, i) => (
              <ActiveRow
                key={`${tab}-${row.id}`}
                row={row}
                tab={tab}
                share={row.visitors / top}
                delay={cascade ? i * 0.04 : 0}
                reduce={reduce}
                barClassName={barClassNames[tab]}
              />
            ))
          )}
        </AnimatePresence>
      </ul>
    </section>
  );
}

/* --------------------------------------------------------- activity feed */

export interface ActivityFeedProps {
  events: RealtimeEvent[];
  clock: number;
  maxEvents: number;
  activeCityId: string | null;
  onActiveCityChange: (cityId: string | null) => void;
  reduce: boolean;
  labels: RealtimeVisitorsLabels;
  accentClassName: string;
  onPauseChange?: (paused: boolean) => void;
}

function age(seconds: number, now: string) {
  const s = Math.max(0, Math.floor(seconds));
  if (s < 5) return now;
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m`;
}

export function ActivityFeed({
  events,
  clock,
  maxEvents,
  activeCityId,
  onActiveCityChange,
  reduce,
  labels,
  accentClassName,
  onPauseChange,
}: ActivityFeedProps) {
  const shown = events.slice(0, maxEvents);
  return (
    <section
      aria-label={labels.activity}
      className="flex flex-col gap-1.5"
      onPointerEnter={() => onPauseChange?.(true)}
      onPointerLeave={() => onPauseChange?.(false)}
    >
      <h3 className="font-medium text-muted-foreground text-xs">{labels.activity}</h3>
      <ul className="relative flex flex-col overflow-hidden" style={{ height: `${maxEvents * 2.25}rem` }}>
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((e, i) => {
            const lit = activeCityId === e.cityId;
            return (
              <motion.li
                key={e.id}
                layout={reduce ? false : "position"}
                initial={{ opacity: 0, y: reduce ? 0 : -10, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={SPRING_LAYOUT}
                className="h-9"
              >
                <button
                  type="button"
                  onMouseEnter={() => onActiveCityChange(e.cityId)}
                  onMouseLeave={() => onActiveCityChange(null)}
                  onFocus={() => onActiveCityChange(e.cityId)}
                  onBlur={() => onActiveCityChange(null)}
                  aria-pressed={lit}
                  className={cn(
                    "flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                    lit ? "bg-muted" : "hover:bg-muted/60",
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 shrink-0 rounded-full",
                      i === 0 ? accentClassName : "bg-muted-foreground/40",
                    )}
                  />
                  <CodeChip code={e.countryCode} />
                  <span className="shrink-0 font-medium text-foreground">{e.city}</span>
                  <span className="min-w-0 truncate text-muted-foreground">
                    <span className="font-mono">{e.page}</span> {labels.from} {e.referrer}
                  </span>
                  <span className="ml-auto shrink-0 text-muted-foreground tabular-nums">
                    {age(clock - e.at, labels.now)}
                  </span>
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ root */

export function RealtimeVisitors({
  cities = DEFAULT_CITIES,
  pages = DEFAULT_PAGES,
  referrers = DEFAULT_REFERRERS,
  minutes = DEFAULT_MINUTES,
  events = DEFAULT_EVENTS,
  maxEvents = 3,
  live = true,
  intervalMs = 1600,
  ticksPerMinute = 6,
  maxRows = 5,
  tab: tabProp,
  defaultTab = "pages",
  onTabChange,
  accentColor = "#10b981",
  accentClassName = "bg-emerald-500",
  barClassNames,
  formatValue = defaultFormat,
  labels: labelsProp,
  className,
}: RealtimeVisitorsProps) {
  const reduce = useReducedMotion() ?? false;
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelsProp }), [labelsProp]);
  const bars = useMemo(() => ({ ...DEFAULT_BARS, ...barClassNames }), [barClassNames]);

  const [innerTab, setInnerTab] = useState<RealtimeTab>(defaultTab);
  const tab = tabProp ?? innerTab;
  const selectTab = useCallback(
    (t: RealtimeTab) => {
      if (tabProp === undefined) setInnerTab(t);
      onTabChange?.(t);
    },
    [tabProp, onTabChange],
  );

  const [userPaused, setUserPaused] = useState(false);
  const [listHold, setListHold] = useState(false);
  const [feedHold, setFeedHold] = useState(false);
  const running = live && !userPaused;
  const feed = useVisitorFeed({
    cities,
    pages,
    referrers,
    minutes,
    events,
    maxEvents,
    active: running && !listHold && !feedHold,
    intervalMs,
    ticksPerMinute,
  });

  const [activeCity, setActiveCity] = useState<string | null>(null);

  const countries = useMemo<RealtimeRow[]>(() => {
    const map = new Map<string, RealtimeRow>();
    for (const c of feed.cities) {
      const prev = map.get(c.countryCode);
      map.set(c.countryCode, {
        id: c.countryCode,
        label: c.country,
        code: c.countryCode,
        visitors: (prev?.visitors ?? 0) + c.visitors,
      });
    }
    return [...map.values()];
  }, [feed.cities]);

  const rows = useMemo(
    () => ({ pages: feed.pages, referrers: feed.referrers, countries }),
    [feed.pages, feed.referrers, countries],
  );

  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm",
        className,
      )}
    >
      <div className="grid grid-cols-1 divide-y divide-border lg:grid-cols-[1.35fr_1fr] lg:divide-x lg:divide-y-0">
        <div className="flex flex-col gap-5 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <LiveHeader
                total={feed.total}
                minutes={feed.minutes}
                minuteTick={feed.minuteTick}
                running={running}
                reduce={reduce}
                labels={labels}
                accentClassName={accentClassName}
              />
            </div>
            {live ? (
              <motion.button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? labels.live : labels.paused}
                aria-pressed={userPaused}
                whileTap={reduce ? undefined : { scale: 0.92 }}
                transition={SPRING_PRESS}
                className="grid size-7 shrink-0 place-items-center rounded-full border border-border bg-background text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                {userPaused ? <Play className="size-3" /> : <Pause className="size-3" />}
              </motion.button>
            ) : null}
          </div>
          <VisitorMap
            cities={feed.cities}
            color={accentColor}
            label={labels.map}
            unit={labels.unit}
            formatValue={formatValue}
            activeId={activeCity}
            onActiveChange={setActiveCity}
            className="mt-auto"
          />
        </div>
        <div className="flex flex-col gap-5 p-5">
          <ActiveList
            rows={rows}
            tab={tab}
            onTabChange={selectTab}
            maxRows={maxRows}
            reduce={reduce}
            labels={labels}
            barClassNames={bars}
            onPauseChange={setListHold}
          />
          {maxEvents > 0 ? (
            <ActivityFeed
              events={feed.events}
              clock={feed.clock}
              maxEvents={maxEvents}
              activeCityId={activeCity}
              onActiveCityChange={setActiveCity}
              reduce={reduce}
              labels={labels}
              accentClassName={accentClassName}
              onPauseChange={setFeedHold}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
