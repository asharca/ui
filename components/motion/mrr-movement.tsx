"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import { ArrowRight, ChevronDown, TrendingDown, TrendingUp } from "lucide-react";
import { type Ref, useId, useMemo, useState } from "react";
import { NumberTicker } from "@/components/motion/number-ticker";
import { EASE_OUT, SPRING_LAYOUT, SPRING_PANEL } from "@/lib/ease";
import { cn } from "@/lib/utils";

export type MrrMovementKind =
  | "new"
  | "expansion"
  | "reactivation"
  | "contraction"
  | "churn";

export interface MrrCustomer {
  id: string;
  company: string;
  avatar: string;
  fromPlan?: string;
  toPlan?: string;
  amount: number;
}

export interface MrrMovement {
  amount: number;
  customers: number;
  top: MrrCustomer[];
}

export interface MrrMonth {
  id: string;
  label: string;
  startingMrr: number;
  movements: Partial<Record<MrrMovementKind, MrrMovement>>;
}

export interface MrrMovementColors {
  bar: string;
  row: string;
  text: string;
}

export interface MrrMovementLabels {
  title: string;
  month: string;
  endingMrr: string;
  vsStart: string;
  starting: string;
  ending: string;
  chart: string;
  tabs: string;
  amount: string;
  customers: string;
  share: string;
  showing: string;
  netNew: string;
  quickRatio: string;
  churned: string;
  canceled: string;
  empty: string;
  kinds: Record<MrrMovementKind, string>;
}

export const MRR_KINDS: MrrMovementKind[] = [
  "new",
  "expansion",
  "reactivation",
  "contraction",
  "churn",
];

const GAINS: MrrMovementKind[] = ["new", "expansion", "reactivation"];

export const DEFAULT_MRR_LABELS: MrrMovementLabels = {
  title: "MRR movement",
  month: "Month",
  endingMrr: "Ending MRR",
  vsStart: "vs start of month",
  starting: "Start",
  ending: "End",
  chart: "MRR bridge chart",
  tabs: "Movement type",
  amount: "MRR",
  customers: "Customers",
  share: "Of starting MRR",
  showing: "Showing",
  netNew: "Net new MRR",
  quickRatio: "Quick ratio",
  churned: "Churned customers",
  canceled: "Canceled",
  empty: "No customers moved this way this month.",
  kinds: {
    new: "New",
    expansion: "Expansion",
    reactivation: "Reactivation",
    contraction: "Contraction",
    churn: "Churn",
  },
};

export const DEFAULT_MRR_COLORS: Record<MrrMovementKind, MrrMovementColors> = {
  new: {
    bar: "bg-[#00d084]",
    row: "bg-[#00d084]/12",
    text: "text-[#00d084]",
  },
  expansion: {
    bar: "bg-[#06c5b3]",
    row: "bg-[#06c5b3]/12",
    text: "text-[#06c5b3]",
  },
  reactivation: {
    bar: "bg-[#84cc16]",
    row: "bg-[#84cc16]/12",
    text: "text-[#84cc16]",
  },
  contraction: {
    bar: "bg-[#f59e0b]",
    row: "bg-[#f59e0b]/12",
    text: "text-[#f59e0b]",
  },
  churn: {
    bar: "bg-[#f43f5e]",
    row: "bg-[#f43f5e]/12",
    text: "text-[#f43f5e]",
  },
};

const avatar = (n: number) => `https://i.pravatar.cc/80?img=${n}`;

function customers(
  prefix: string,
  rows: [string, string | undefined, string | undefined, number][],
): MrrCustomer[] {
  return rows.map(([company, fromPlan, toPlan, amount], i) => ({
    id: `${prefix}-${i}`,
    company,
    avatar: avatar((prefix.length * 7 + i * 5) % 70),
    fromPlan,
    toPlan,
    amount,
  }));
}

export const DEFAULT_MRR_MONTHS: MrrMonth[] = [
  {
    id: "2026-09",
    label: "Sep 2026",
    startingMrr: 54120,
    movements: {
      new: {
        amount: 6240,
        customers: 21,
        top: customers("sep-new", [
          ["Northwind", undefined, "Scale", 1490],
          ["Lumen Labs", undefined, "Growth", 640],
          ["Kestrel AI", undefined, "Growth", 640],
          ["Paperplane", undefined, "Starter", 199],
          ["Orbitly", undefined, "Starter", 199],
        ]),
      },
      expansion: {
        amount: 2910,
        customers: 9,
        top: customers("sep-exp", [
          ["Acme Corp", "Growth", "Scale", 850],
          ["Halcyon", "Starter", "Growth", 441],
          ["Fernway", "Growth", "Scale", 850],
        ]),
      },
      reactivation: {
        amount: 420,
        customers: 2,
        top: customers("sep-re", [
          ["Quill & Co", undefined, "Starter", 199],
          ["Brightside", undefined, "Starter", 221],
        ]),
      },
      contraction: {
        amount: -980,
        customers: 4,
        top: customers("sep-con", [
          ["Tandem", "Scale", "Growth", -850],
          ["Mosaic", "Growth", "Starter", -130],
        ]),
      },
      churn: {
        amount: -2300,
        customers: 7,
        top: customers("sep-churn", [
          ["Driftwood", "Growth", undefined, -640],
          ["Copperline", "Growth", undefined, -640],
          ["Nimbus", "Starter", undefined, -399],
          ["Glasshouse", "Starter", undefined, -199],
        ]),
      },
    },
  },
  {
    id: "2026-10",
    label: "Oct 2026",
    startingMrr: 60410,
    movements: {
      new: {
        amount: 7820,
        customers: 26,
        top: customers("oct-new", [
          ["Vertex Health", undefined, "Scale", 1990],
          ["Pinecrest", undefined, "Scale", 1490],
          ["Atlas Freight", undefined, "Growth", 640],
          ["Sundial", undefined, "Growth", 640],
          ["Ledgerly", undefined, "Starter", 199],
          ["Tidepool", undefined, "Starter", 199],
        ]),
      },
      expansion: {
        amount: 3460,
        customers: 11,
        top: customers("oct-exp", [
          ["Northwind", "Scale", "Enterprise", 1510],
          ["Kestrel AI", "Growth", "Scale", 850],
          ["Lumen Labs", "Growth", "Scale", 850],
        ]),
      },
      contraction: {
        amount: -1240,
        customers: 5,
        top: customers("oct-con", [
          ["Halcyon", "Growth", "Starter", -441],
          ["Bramble", "Scale", "Growth", -850],
        ]),
      },
      churn: {
        amount: -3260,
        customers: 9,
        top: customers("oct-churn", [
          ["Saltmarsh", "Scale", undefined, -1490],
          ["Orbitly", "Starter", undefined, -199],
          ["Kiln Studio", "Growth", undefined, -640],
          ["Redwood", "Growth", undefined, -640],
        ]),
      },
    },
  },
  {
    id: "2026-11",
    label: "Nov 2026",
    startingMrr: 67190,
    movements: {
      new: {
        amount: 6980,
        customers: 23,
        top: customers("nov-new", [
          ["Meridian Bank", undefined, "Enterprise", 2490],
          ["Cobalt", undefined, "Growth", 640],
          ["Featherweight", undefined, "Growth", 640],
          ["Juniper", undefined, "Starter", 199],
          ["Lattice", undefined, "Starter", 199],
        ]),
      },
      expansion: {
        amount: 4120,
        customers: 13,
        top: customers("nov-exp", [
          ["Vertex Health", "Scale", "Enterprise", 1510],
          ["Atlas Freight", "Growth", "Scale", 850],
          ["Acme Corp", "Scale", "Enterprise", 1510],
          ["Sundial", "Growth", "Scale", 850],
        ]),
      },
      reactivation: {
        amount: 860,
        customers: 3,
        top: customers("nov-re", [
          ["Driftwood", undefined, "Growth", 640],
          ["Nimbus", undefined, "Starter", 220],
        ]),
      },
      contraction: {
        amount: -1490,
        customers: 6,
        top: customers("nov-con", [
          ["Pinecrest", "Scale", "Growth", -850],
          ["Tidepool", "Growth", "Starter", -441],
          ["Mosaic", "Growth", "Starter", -199],
        ]),
      },
      churn: {
        amount: -2940,
        customers: 8,
        top: customers("nov-churn", [
          ["Copperline", "Scale", undefined, -1490],
          ["Ledgerly", "Starter", undefined, -199],
          ["Glasshouse", "Growth", undefined, -640],
          ["Bramble", "Growth", undefined, -611],
        ]),
      },
    },
  },
];

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function defaultCurrency(v: number) {
  return usd.format(v);
}

function defaultCompact(v: number) {
  const a = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  if (a >= 1000) return `${sign}$${(a / 1000).toFixed(1)}k`;
  return `${sign}$${Math.round(a)}`;
}

function activeKinds(month: MrrMonth) {
  return MRR_KINDS.filter((k) => (month.movements[k]?.amount ?? 0) !== 0);
}

function endingOf(month: MrrMonth) {
  return MRR_KINDS.reduce(
    (sum, k) => sum + (month.movements[k]?.amount ?? 0),
    month.startingMrr,
  );
}

/* ----------------------------- Header ----------------------------- */

export interface MrrHeaderProps {
  months: MrrMonth[];
  monthId: string;
  onMonthChange: (id: string) => void;
  starting: number;
  ending: number;
  formatCurrency: (value: number) => string;
  labels: MrrMovementLabels;
}

export function MrrHeader({
  months,
  monthId,
  onMonthChange,
  starting,
  ending,
  formatCurrency,
  labels,
}: MrrHeaderProps) {
  const change = starting === 0 ? 0 : (ending - starting) / starting;
  const up = change >= 0;
  const selectId = useId();
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="font-medium text-muted-foreground text-sm">
          {labels.title}
        </p>
        <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
          <div className="font-semibold text-3xl text-foreground tabular-nums tracking-tight">
            <NumberTicker value={ending} format={formatCurrency} />
          </div>
          <div className="flex items-center gap-2 text-muted-foreground text-xs">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-medium tabular-nums",
                up
                  ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                  : "bg-rose-500/12 text-rose-600 dark:text-rose-400",
              )}
            >
              {up ? (
                <TrendingUp className="size-3" aria-hidden />
              ) : (
                <TrendingDown className="size-3" aria-hidden />
              )}
              {`${up ? "+" : ""}${(change * 100).toFixed(1)}%`}
            </span>
            <span>{labels.vsStart}</span>
            <span className="sr-only">{labels.endingMrr}</span>
          </div>
        </div>
      </div>
      <div className="relative">
        <label htmlFor={selectId} className="sr-only">
          {labels.month}
        </label>
        <select
          id={selectId}
          value={monthId}
          onChange={(e) => onMonthChange(e.target.value)}
          className="h-9 cursor-pointer appearance-none rounded-lg border border-border bg-background py-0 pr-8 pl-3 font-medium text-foreground text-sm outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          {months.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
      </div>
    </div>
  );
}

/* ----------------------------- Bridge ----------------------------- */

export interface MrrBridgeProps {
  month: MrrMonth;
  kinds: MrrMovementKind[];
  selected: MrrMovementKind;
  onSelect: (kind: MrrMovementKind) => void;
  colors: Record<MrrMovementKind, MrrMovementColors>;
  totalColor: string;
  formatCurrency: (value: number) => string;
  formatCompact: (value: number) => string;
  labels: MrrMovementLabels;
}

interface BridgeBar {
  key: string;
  kind: MrrMovementKind | null;
  label: string;
  from: number;
  to: number;
  amount: number;
  customers?: number;
}

const CHART_H = 200;

export function MrrBridge({
  month,
  kinds,
  selected,
  onSelect,
  colors,
  totalColor,
  formatCurrency,
  formatCompact,
  labels,
}: MrrBridgeProps) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<string | null>(null);

  const bars = useMemo<BridgeBar[]>(() => {
    const out: BridgeBar[] = [
      {
        key: "start",
        kind: null,
        label: labels.starting,
        from: 0,
        to: month.startingMrr,
        amount: month.startingMrr,
      },
    ];
    let run = month.startingMrr;
    for (const k of kinds) {
      const m = month.movements[k];
      if (!m) continue;
      out.push({
        key: k,
        kind: k,
        label: labels.kinds[k],
        from: run,
        to: run + m.amount,
        amount: m.amount,
        customers: m.customers,
      });
      run += m.amount;
    }
    out.push({
      key: "end",
      kind: null,
      label: labels.ending,
      from: 0,
      to: run,
      amount: run,
    });
    return out;
  }, [month, kinds, labels]);

  // Truncated axis so the movements read against large totals.
  const levels = bars.flatMap((b) => (b.kind ? [b.from, b.to] : [b.to]));
  const hi = Math.max(...levels) * 1.04;
  const lo = Math.max(0, Math.min(...levels) * 0.82);
  const y = (v: number) =>
    CHART_H - ((Math.max(v, lo) - lo) / (hi - lo || 1)) * CHART_H;

  const ticks = [0, 1, 2, 3].map((i) => lo + ((hi - lo) * i) / 3);
  const hovered = bars.find((b) => b.key === hover) ?? null;
  const hoveredIndex = hovered ? bars.indexOf(hovered) : -1;

  return (
    <div className="relative">
      <section
        className="relative flex gap-2 pl-12"
        style={{ height: CHART_H + 28 }}
        aria-label={labels.chart}
      >
        {/* gridlines */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0" style={{ height: CHART_H }}>
          {ticks.map((t) => (
            <div
              key={t}
              className="absolute inset-x-0 flex items-center gap-2"
              style={{ top: y(t) }}
            >
              <span className="w-10 -translate-y-1/2 text-right text-[10px] text-muted-foreground tabular-nums">
                {formatCompact(t)}
              </span>
              <span className="h-px flex-1 -translate-y-1/2 border-border border-t border-dashed" />
            </div>
          ))}
        </div>
        {bars.map((b, i) => {
          const top = y(Math.max(b.from, b.to));
          const bottom = y(Math.min(b.from, b.to));
          const height = Math.max(2, bottom - top);
          const isSel = b.kind === selected;
          const fill = b.kind ? colors[b.kind].bar : totalColor;
          const content = (
            <>
              <div className="relative w-full" style={{ height: CHART_H }}>
                <motion.div
                  className={cn(
                    "absolute inset-x-1 origin-bottom rounded-md sm:inset-x-2",
                    fill,
                    b.kind && !isSel && "opacity-70",
                  )}
                  initial={false}
                  animate={{ top, height }}
                  transition={reduce ? { duration: 0 } : { ...SPRING_LAYOUT, delay: i * 0.04 }}
                >
                  <motion.span
                    key={`${month.id}-${b.key}`}
                    className="absolute inset-0 rounded-md bg-background"
                    initial={reduce ? { opacity: 0 } : { opacity: 1 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 0.28, delay: reduce ? 0 : i * 0.07, ease: EASE_OUT }}
                  />
                </motion.div>
                <motion.span
                  className="absolute inset-x-0 text-center font-medium text-[10px] text-foreground tabular-nums"
                  initial={false}
                  animate={{ top: top - 16 }}
                  transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                >
                  {b.kind && b.amount > 0 ? "+" : ""}
                  {formatCompact(b.amount)}
                </motion.span>
                {i < bars.length - 1 && (
                  <motion.span
                    aria-hidden
                    className="absolute -right-2 left-[calc(100%-0.5rem)] h-px bg-border"
                    initial={false}
                    animate={{ top: y(b.to) }}
                    transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                  />
                )}
              </div>
              <span
                className={cn(
                  "mt-2 block truncate text-center text-[11px] transition-colors",
                  isSel ? "font-medium text-foreground" : "text-muted-foreground",
                )}
              >
                {b.label}
              </span>
            </>
          );
          const handlers = {
            onMouseEnter: () => setHover(b.key),
            onMouseLeave: () => setHover((h) => (h === b.key ? null : h)),
            onFocus: () => setHover(b.key),
            onBlur: () => setHover((h) => (h === b.key ? null : h)),
          };
          const kind = b.kind;
          return kind ? (
            <button
              key={b.key}
              type="button"
              aria-pressed={isSel}
              aria-label={`${b.label} ${formatCurrency(b.amount)}`}
              onClick={() => onSelect(kind)}
              className="relative min-w-0 flex-1 cursor-pointer rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...handlers}
            >
              {content}
            </button>
          ) : (
            <div key={b.key} className="relative min-w-0 flex-1" {...handlers}>
              {content}
            </div>
          );
        })}
      </section>
      <AnimatePresence>
        {hovered && (
          <motion.div
            key="tip"
            role="tooltip"
            className="pointer-events-none absolute z-10 w-44 rounded-lg border border-border bg-popover p-2.5 text-popover-foreground text-xs shadow-lg"
            style={{
              left: `calc(3rem + (100% - 3rem) * ${(hoveredIndex + 0.5) / bars.length})`,
              top: Math.max(0, y(Math.max(hovered.from, hovered.to)) - 84),
            }}
            initial={{ opacity: 0, x: "-50%", y: reduce ? 0 : 4, scale: reduce ? 1 : 0.96 }}
            animate={{ opacity: 1, x: "-50%", y: 0, scale: 1 }}
            exit={{ opacity: 0, x: "-50%", transition: { duration: 0.1 } }}
            transition={SPRING_PANEL}
          >
            <div className="flex items-center gap-1.5 font-medium">
              <span
                className={cn(
                  "size-2 rounded-full",
                  hovered.kind ? colors[hovered.kind].bar : totalColor,
                )}
              />
              {hovered.label}
            </div>
            <div className="mt-1 font-semibold text-sm tabular-nums">
              {hovered.kind && hovered.amount > 0 ? "+" : ""}
              {formatCurrency(hovered.amount)}
            </div>
            {hovered.kind && (
              <div className="mt-1.5 space-y-0.5 text-muted-foreground">
                <div className="flex justify-between">
                  <span>{labels.customers}</span>
                  <span className="text-foreground tabular-nums">
                    {hovered.customers}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{labels.share}</span>
                  <span className="text-foreground tabular-nums">
                    {`${((Math.abs(hovered.amount) / (month.startingMrr || 1)) * 100).toFixed(1)}%`}
                  </span>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ----------------------------- Customers ----------------------------- */

export interface CustomerRowProps {
  customer: MrrCustomer;
  share: number;
  delay: number;
  reduce: boolean;
  barClassName: string;
  amountClassName: string;
  canceledLabel: string;
  formatCurrency: (value: number) => string;
  ref?: Ref<HTMLLIElement>;
}

export function CustomerRow({
  customer,
  share,
  delay,
  reduce,
  barClassName,
  amountClassName,
  canceledLabel,
  formatCurrency,
  ref,
}: CustomerRowProps) {
  const initials = customer.company
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  return (
    <motion.li
      ref={ref}
      layout={!reduce}
      className="relative flex items-center gap-3 overflow-hidden rounded-lg px-2.5 py-2"
      initial={{ opacity: 0, y: reduce ? 0 : 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ ...SPRING_LAYOUT, delay }}
    >
      <motion.span
        aria-hidden
        className={cn("absolute inset-y-0 left-0 w-full origin-left rounded-lg", barClassName)}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: Math.max(0.04, share) }}
        transition={reduce ? { duration: 0 } : { duration: 0.5, ease: EASE_OUT, delay: delay + 0.05 }}
      />
      <span
        aria-hidden
        className="relative flex size-7 shrink-0 items-center justify-center rounded-full bg-muted bg-center bg-cover font-medium text-[10px] text-muted-foreground"
        style={{ backgroundImage: `url(${customer.avatar})` }}
      >
        {customer.avatar ? null : initials}
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="block truncate font-medium text-foreground text-sm">
          {customer.company}
        </span>
        <span className="flex items-center gap-1 text-muted-foreground text-xs">
          {customer.fromPlan && <span>{customer.fromPlan}</span>}
          {customer.fromPlan && <ArrowRight className="size-3" aria-hidden />}
          <span>{customer.toPlan ?? canceledLabel}</span>
        </span>
      </span>
      <span className={cn("relative font-medium text-sm tabular-nums", amountClassName)}>
        {customer.amount > 0 ? "+" : ""}
        {formatCurrency(customer.amount)}
      </span>
    </motion.li>
  );
}

export interface MovementCustomersProps {
  kinds: MrrMovementKind[];
  selected: MrrMovementKind;
  onSelect: (kind: MrrMovementKind) => void;
  movement: MrrMovement | undefined;
  listKey: string;
  maxRows: number;
  colors: Record<MrrMovementKind, MrrMovementColors>;
  formatCurrency: (value: number) => string;
  reduce: boolean;
  labels: MrrMovementLabels;
}

export function MovementCustomers({
  kinds,
  selected,
  onSelect,
  movement,
  listKey,
  maxRows,
  colors,
  formatCurrency,
  reduce,
  labels,
}: MovementCustomersProps) {
  const tabId = useId();
  const rows = (movement?.top ?? [])
    .slice()
    .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
    .slice(0, maxRows);
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.amount)));
  const c = colors[selected];
  return (
    <div>
      <div
        role="tablist"
        aria-label={labels.tabs}
        className="flex gap-1 overflow-x-auto rounded-lg bg-muted p-1"
      >
        {kinds.map((k) => {
          const on = k === selected;
          return (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => onSelect(k)}
              className={cn(
                "relative flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 font-medium text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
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
              <span className={cn("relative size-1.5 rounded-full", colors[k].bar)} />
              <span className="relative">{labels.kinds[k]}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between px-2.5 text-muted-foreground text-xs">
        <span>
          {`${labels.showing} ${rows.length} / ${movement?.customers ?? 0}`}
        </span>
        <span>{labels.amount}</span>
      </div>
      <ul className="mt-1.5 space-y-1" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          {rows.length === 0 ? (
            <motion.li
              key={`${listKey}-empty`}
              className="px-2.5 py-6 text-center text-muted-foreground text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {labels.empty}
            </motion.li>
          ) : (
            rows.map((r, i) => (
              <CustomerRow
                key={`${listKey}-${r.id}`}
                customer={r}
                share={Math.abs(r.amount) / max}
                delay={reduce ? 0 : i * 0.05}
                reduce={reduce}
                barClassName={c.row}
                amountClassName={c.text}
                canceledLabel={labels.canceled}
                formatCurrency={formatCurrency}
              />
            ))
          )}
        </AnimatePresence>
      </ul>
    </div>
  );
}

/* ----------------------------- Footer ----------------------------- */

export interface MrrFooterProps {
  net: number;
  quickRatio: number;
  churned: number;
  formatCompact: (value: number) => string;
  labels: MrrMovementLabels;
}

export function MrrFooter({
  net,
  quickRatio,
  churned,
  formatCompact,
  labels,
}: MrrFooterProps) {
  const items = [
    {
      label: labels.netNew,
      value: net,
      format: (v: number) => `${v >= 0 ? "+" : ""}${formatCompact(v)}`,
    },
    {
      label: labels.quickRatio,
      value: quickRatio,
      format: (v: number) =>
        Number.isFinite(v) ? `${v.toFixed(1)}×` : "∞",
    },
    { label: labels.churned, value: churned, format: (v: number) => `${Math.round(v)}` },
  ];
  return (
    <dl className="grid grid-cols-3 divide-x divide-border border-border border-t">
      {items.map((it) => (
        <div key={it.label} className="px-4 py-3 first:pl-0">
          <dt className="text-muted-foreground text-xs">{it.label}</dt>
          <dd className="mt-0.5 font-semibold text-foreground text-sm tabular-nums">
            {Number.isFinite(it.value) ? (
              <NumberTicker value={it.value} decimals={it.label === labels.quickRatio ? 1 : 0} format={it.format} />
            ) : (
              it.format(it.value)
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ----------------------------- Root ----------------------------- */

export interface MrrMovementProps {
  months?: MrrMonth[];
  monthId?: string;
  defaultMonthId?: string;
  onMonthChange?: (id: string) => void;
  movement?: MrrMovementKind;
  defaultMovement?: MrrMovementKind;
  onMovementChange?: (kind: MrrMovementKind) => void;
  maxRows?: number;
  colors?: Partial<Record<MrrMovementKind, MrrMovementColors>>;
  totalColor?: string;
  formatCurrency?: (value: number) => string;
  formatCompact?: (value: number) => string;
  labels?: Partial<MrrMovementLabels>;
  className?: string;
}

export function MrrMovement({
  months = DEFAULT_MRR_MONTHS,
  monthId: monthIdProp,
  defaultMonthId,
  onMonthChange,
  movement: movementProp,
  defaultMovement = "new",
  onMovementChange,
  maxRows = 4,
  colors: colorsProp,
  totalColor = "bg-foreground/15",
  formatCurrency = defaultCurrency,
  formatCompact = defaultCompact,
  labels: labelsProp,
  className,
}: MrrMovementProps) {
  const reduce = useReducedMotion() ?? false;
  const labels = useMemo(
    () => ({
      ...DEFAULT_MRR_LABELS,
      ...labelsProp,
      kinds: { ...DEFAULT_MRR_LABELS.kinds, ...labelsProp?.kinds },
    }),
    [labelsProp],
  );
  const colors = useMemo(
    () => ({ ...DEFAULT_MRR_COLORS, ...colorsProp }),
    [colorsProp],
  );

  const [innerMonth, setInnerMonth] = useState(
    defaultMonthId ?? months[months.length - 1]?.id ?? "",
  );
  const monthId = monthIdProp ?? innerMonth;
  const month =
    months.find((m) => m.id === monthId) ?? months[months.length - 1];

  const [innerMovement, setInnerMovement] =
    useState<MrrMovementKind>(defaultMovement);
  const selected = movementProp ?? innerMovement;

  if (!month) return null;

  const kinds = activeKinds(month);
  const ending = endingOf(month);
  const amt = (k: MrrMovementKind) => month.movements[k]?.amount ?? 0;
  const gains = GAINS.reduce((s, k) => s + amt(k), 0);
  const losses = -(amt("contraction") + amt("churn"));
  const quickRatio = losses === 0 ? Number.POSITIVE_INFINITY : gains / losses;

  const selectMonth = (id: string) => {
    if (monthIdProp === undefined) setInnerMonth(id);
    onMonthChange?.(id);
  };
  const selectMovement = (k: MrrMovementKind) => {
    if (movementProp === undefined) setInnerMovement(k);
    onMovementChange?.(k);
  };

  return (
    <div
      className={cn(
        "w-full max-w-2xl space-y-6 rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
    >
      <MrrHeader
        months={months}
        monthId={month.id}
        onMonthChange={selectMonth}
        starting={month.startingMrr}
        ending={ending}
        formatCurrency={formatCurrency}
        labels={labels}
      />
      <MrrBridge
        month={month}
        kinds={kinds}
        selected={selected}
        onSelect={selectMovement}
        colors={colors}
        totalColor={totalColor}
        formatCurrency={formatCurrency}
        formatCompact={formatCompact}
        labels={labels}
      />
      <MovementCustomers
        kinds={kinds.length ? kinds : MRR_KINDS}
        selected={selected}
        onSelect={selectMovement}
        movement={month.movements[selected]}
        listKey={`${month.id}-${selected}`}
        maxRows={maxRows}
        colors={colors}
        formatCurrency={formatCurrency}
        reduce={reduce}
        labels={labels}
      />
      <MrrFooter
        net={ending - month.startingMrr}
        quickRatio={quickRatio}
        churned={month.movements.churn?.customers ?? 0}
        formatCompact={formatCompact}
        labels={labels}
      />
    </div>
  );
}
