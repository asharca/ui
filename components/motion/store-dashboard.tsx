"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Download,
  Loader2,
  PackageCheck,
  RotateCcw,
  Truck,
  X,
} from "lucide-react";
import { type PointerEvent, useId, useMemo, useState } from "react";
import { EASE_OUT, SPRING_LAYOUT, SPRING_PANEL, SPRING_PRESS } from "@/lib/ease";
import { cn } from "@/lib/utils";

export type StorePeriod = 7 | 30 | 90;
export type StoreOrderStatus = "paid" | "packed" | "shipped" | "delivered";

export interface StoreProduct {
  id: string;
  name: string;
  variant: string;
  image: string;
  price: number;
  stock: number;
  reorderAt: number;
}

export interface StoreOrder {
  id: string;
  customer: {
    /** Full name. */
    name: string;
    /** Email address. */
    email: string;
    /** Portrait photo URL. */
    avatar: string;
    /** City and country for shipping. */
    location: string;
  };
  placedAt: string;
  items: { productId: string; quantity: number }[];
  shipping: number;
  status: StoreOrderStatus;
  channelId: string;
}

export interface StoreChannel {
  id: string;
  name: string;
  color: string;
}

export interface StoreDay {
  date: string;
  visitors: number;
  orders: number;
  units: Record<string, number>;
  channelShare: Record<string, number>;
}

export interface StoreDashboardData {
  currency: string;
  asOf: string;
  products: StoreProduct[];
  channels: StoreChannel[];
  days: StoreDay[];
  orders: StoreOrder[];
}

export interface StoreDashboardProps {
  data?: StoreDashboardData;
  name?: string;
  defaultPeriod?: StorePeriod;
  onPeriodChange?: (period: StorePeriod) => void;
  onOrderStatusChange?: (order: StoreOrder, status: StoreOrderStatus) => void;
  onReorder?: (product: StoreProduct) => void;
  onProductOpen?: (product: StoreProduct) => void;
  onExport?: (orders: readonly StoreOrder[]) => void;
  className?: string;
}

const STATUSES: readonly StoreOrderStatus[] = ["paid", "packed", "shipped", "delivered"];
const STATUS_LABEL: Record<StoreOrderStatus, string> = {
  paid: "To pack",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
};
const NEXT_ACTION: Partial<Record<StoreOrderStatus, string>> = {
  paid: "Mark as packed",
  packed: "Mark as shipped",
  shipped: "Mark as delivered",
};
const STATUS_TONE: Record<StoreOrderStatus, string> = {
  paid: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  packed: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  shipped: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  delivered: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
};
const PERIODS: readonly StorePeriod[] = [7, 30, 90];

// Deterministic sample generator so server and client render the same store.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function addDays(iso: string, delta: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

function buildSampleData(): StoreDashboardData {
  const asOf = "2026-12-10";
  const products: StoreProduct[] = [
    { id: "p-mug", name: "Stoneware mug", variant: "Sand · 350 ml", image: "", price: 28, stock: 14, reorderAt: 30 },
    { id: "p-tote", name: "Canvas tote", variant: "Natural", image: "", price: 34, stock: 120, reorderAt: 25 },
    { id: "p-lamp", name: "Arc desk lamp", variant: "Matte black", image: "", price: 129, stock: 6, reorderAt: 10 },
    { id: "p-candle", name: "Cedar candle", variant: "220 g", image: "", price: 22, stock: 210, reorderAt: 40 },
    { id: "p-throw", name: "Wool throw", variant: "Oat", image: "", price: 96, stock: 18, reorderAt: 15 },
    { id: "p-vase", name: "Ribbed vase", variant: "Clay", image: "", price: 48, stock: 64, reorderAt: 20 },
  ];
  const channels: StoreChannel[] = [
    { id: "web", name: "Online store", color: "oklch(0.62 0.17 255)" },
    { id: "ig", name: "Instagram", color: "oklch(0.66 0.2 350)" },
    { id: "pos", name: "Point of sale", color: "oklch(0.72 0.15 160)" },
    { id: "wholesale", name: "Wholesale", color: "oklch(0.78 0.14 80)" },
  ];
  const rand = seeded(42);
  const weights: Record<string, number> = { "p-mug": 9, "p-tote": 6, "p-lamp": 1.6, "p-candle": 11, "p-throw": 2.2, "p-vase": 3.5 };
  const days: StoreDay[] = [];
  for (let i = 179; i >= 0; i--) {
    const date = addDays(asOf, -i);
    const dow = new Date(`${date}T00:00:00Z`).getUTCDay();
    const trend = 0.75 + (179 - i) / 340;
    const weekend = dow === 0 || dow === 6 ? 1.25 : 1;
    const units: Record<string, number> = {};
    let total = 0;
    for (const p of products) {
      const u = Math.max(0, Math.round((weights[p.id] ?? 1) * trend * weekend * (0.6 + rand() * 0.8)));
      units[p.id] = u;
      total += u;
    }
    const orders = Math.max(1, Math.round(total / (1.6 + rand() * 0.5)));
    const raw = [0.5 + rand() * 0.15, 0.18 + rand() * 0.1, 0.12 + rand() * 0.06, 0.06 + rand() * 0.05];
    const sum = raw.reduce((a, b) => a + b, 0);
    const channelShare: Record<string, number> = {};
    channels.forEach((c, idx) => {
      channelShare[c.id] = (raw[idx] ?? 0) / sum;
    });
    days.push({ date, visitors: Math.round(orders * (38 + rand() * 14)), orders, units, channelShare });
  }
  const people = [
    ["Maya Okafor", "Lisbon, PT"],
    ["Jonas Berg", "Oslo, NO"],
    ["Priya Raman", "Austin, US"],
    ["Leo Martins", "São Paulo, BR"],
    ["Hana Sato", "Osaka, JP"],
    ["Elena Rossi", "Milan, IT"],
    ["Sam Whitaker", "Leeds, UK"],
    ["Noor Haddad", "Dubai, AE"],
  ] as const;
  const orders: StoreOrder[] = people.map(([name, location], idx) => {
    const status: StoreOrderStatus = idx < 3 ? "paid" : idx < 5 ? "packed" : idx < 7 ? "shipped" : "delivered";
    const first = products[idx % products.length] ?? products[0];
    const second = products[(idx + 3) % products.length] ?? products[0];
    const items = [{ productId: first?.id ?? "p-mug", quantity: 1 + (idx % 3) }];
    if (idx % 2 === 0) items.push({ productId: second?.id ?? "p-tote", quantity: 1 });
    return {
      id: `#${1048 - idx}`,
      customer: {
        name,
        email: `${name.split(" ")[0]?.toLowerCase()}@example.com`,
        avatar: "",
        location,
      },
      placedAt: new Date(Date.UTC(2026, 11, 10, 17 - idx * 2, (idx * 17) % 60)).toISOString(),
      items,
      shipping: idx % 3 === 0 ? 0 : 6,
      status,
      channelId: channels[idx % channels.length]?.id ?? "web",
    };
  });
  return { currency: "USD", asOf, products, channels, days, orders };
}

const SAMPLE_DATA = buildSampleData();

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Thumb({ src, label, round }: { src: string; label: string; round?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-9 shrink-0 items-center justify-center bg-muted bg-center bg-cover font-medium text-muted-foreground text-xs ring-1 ring-border",
        round ? "rounded-full" : "rounded-lg",
      )}
      style={src ? { backgroundImage: `url("${src}")` } : undefined}
    >
      {src ? null : initials(label)}
    </span>
  );
}

function Delta({ value }: { value: number }) {
  const up = value >= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium text-xs tabular-nums",
        up
          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          : "bg-rose-500/10 text-rose-600 dark:text-rose-400",
      )}
    >
      {up ? <ArrowUpRight className="size-3" aria-hidden /> : <ArrowDownRight className="size-3" aria-hidden />}
      {Math.abs(value * 100).toFixed(1)}%
    </span>
  );
}

export function StoreDashboard({
  data = SAMPLE_DATA,
  name = "Avery",
  defaultPeriod = 30,
  onPeriodChange,
  onOrderStatusChange,
  onReorder,
  onProductOpen,
  onExport,
  className,
}: StoreDashboardProps) {
  const reduce = useReducedMotion();
  const uid = useId();
  const [period, setPeriod] = useState<StorePeriod>(defaultPeriod);
  const [orders, setOrders] = useState<StoreOrder[]>(() => data.orders.map((o) => ({ ...o })));
  const [stockAdds, setStockAdds] = useState<Record<string, number>>({});
  const [reordering, setReordering] = useState<Record<string, "pending" | "done">>({});
  const [filter, setFilter] = useState<StoreOrderStatus | "all">("all");
  const [openOrderId, setOpenOrderId] = useState<string | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const money = useMemo(
    () => new Intl.NumberFormat("en-US", { style: "currency", currency: data.currency, maximumFractionDigits: 0 }),
    [data.currency],
  );
  const moneyExact = useMemo(
    () => new Intl.NumberFormat("en-US", { style: "currency", currency: data.currency }),
    [data.currency],
  );
  const productMap = useMemo(() => new Map(data.products.map((p) => [p.id, p])), [data.products]);
  const channelMap = useMemo(() => new Map(data.channels.map((c) => [c.id, c])), [data.channels]);

  const stats = useMemo(() => {
    const endIdx = data.days.findIndex((d) => d.date === data.asOf);
    const end = endIdx === -1 ? data.days.length - 1 : endIdx;
    const current = data.days.slice(Math.max(0, end - period + 1), end + 1);
    const previous = data.days.slice(Math.max(0, end - 2 * period + 1), Math.max(0, end - period + 1));
    const revenueOf = (day: StoreDay) =>
      Object.entries(day.units).reduce((sum, [id, u]) => sum + u * (productMap.get(id)?.price ?? 0), 0);
    const sumOf = (days: StoreDay[], pick: (d: StoreDay) => number) => days.reduce((s, d) => s + pick(d), 0);
    const curRevenue = current.map(revenueOf);
    const prevRevenue = previous.map(revenueOf);
    const revenue = curRevenue.reduce((a, b) => a + b, 0);
    const prevTotal = prevRevenue.reduce((a, b) => a + b, 0);
    const ordersN = sumOf(current, (d) => d.orders);
    const prevOrders = sumOf(previous, (d) => d.orders);
    const visitors = sumOf(current, (d) => d.visitors);
    const prevVisitors = sumOf(previous, (d) => d.visitors);
    const conv = visitors ? ordersN / visitors : 0;
    const prevConv = prevVisitors ? prevOrders / prevVisitors : 0;
    const aov = ordersN ? revenue / ordersN : 0;
    const prevAov = prevOrders ? prevTotal / prevOrders : 0;
    const change = (a: number, b: number) => (b ? (a - b) / b : 0);

    const units = new Map<string, number>();
    for (const d of current) for (const [id, u] of Object.entries(d.units)) units.set(id, (units.get(id) ?? 0) + u);
    const best = data.products
      .map((p) => ({ product: p, units: units.get(p.id) ?? 0, revenue: (units.get(p.id) ?? 0) * p.price }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const byChannel = data.channels.map((c) => ({
      channel: c,
      revenue: current.reduce((s, d, i) => s + (curRevenue[i] ?? 0) * (d.channelShare[c.id] ?? 0), 0),
    }));

    const last30 = data.days.slice(Math.max(0, end - 29), end + 1);
    const daily = new Map<string, number>();
    for (const d of last30) for (const [id, u] of Object.entries(d.units)) daily.set(id, (daily.get(id) ?? 0) + u / last30.length);

    return {
      current,
      curRevenue,
      prevRevenue,
      revenue,
      kpis: [
        { label: "Revenue", value: money.format(revenue), delta: change(revenue, prevTotal) },
        { label: "Orders", value: ordersN.toLocaleString("en-US"), delta: change(ordersN, prevOrders) },
        { label: "Conversion", value: `${(conv * 100).toFixed(2)}%`, delta: change(conv, prevConv) },
        { label: "Avg. order", value: moneyExact.format(aov), delta: change(aov, prevAov) },
      ],
      best,
      byChannel,
      daily,
    };
  }, [data, period, productMap, money, moneyExact]);

  const lowStock = data.products
    .map((p) => {
      const stock = p.stock + (stockAdds[p.id] ?? 0);
      const perDay = stats.daily.get(p.id) ?? 0;
      return { product: p, stock, daysLeft: perDay > 0 ? Math.floor(stock / perDay) : null };
    })
    .filter((row) => row.stock <= row.product.reorderAt || reordering[row.product.id] === "done")
    .sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999));

  const orderTotal = (o: StoreOrder) =>
    o.items.reduce((s, item) => s + item.quantity * (productMap.get(item.productId)?.price ?? 0), 0) + o.shipping;
  const visibleOrders = filter === "all" ? orders : orders.filter((o) => o.status === filter);
  const openOrder = orders.find((o) => o.id === openOrderId) ?? null;

  function changePeriod(p: StorePeriod) {
    setPeriod(p);
    setHoverIndex(null);
    onPeriodChange?.(p);
  }

  function advance(order: StoreOrder) {
    const idx = STATUSES.indexOf(order.status);
    const next = STATUSES[idx + 1];
    if (!next) return;
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: next } : o)));
    onOrderStatusChange?.(order, next);
  }

  function reorder(product: StoreProduct) {
    if (reordering[product.id]) return;
    setReordering((r) => ({ ...r, [product.id]: "pending" }));
    onReorder?.(product);
    setTimeout(() => {
      setReordering((r) => ({ ...r, [product.id]: "done" }));
      setStockAdds((s) => ({ ...s, [product.id]: (s[product.id] ?? 0) + product.reorderAt * 3 }));
    }, 900);
  }

  function exportOrders() {
    if (onExport) {
      onExport(orders);
      return;
    }
    const rows = [
      ["order", "customer", "email", "placed", "status", "channel", "total"],
      ...orders.map((o) => [
        o.id,
        o.customer.name,
        o.customer.email,
        o.placedAt,
        o.status,
        channelMap.get(o.channelId)?.name ?? o.channelId,
        orderTotal(o).toFixed(2),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `orders-${data.asOf}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Chart geometry in a fixed viewBox; strokes stay crisp via non-scaling-stroke.
  const W = 600;
  const H = 200;
  const PAD = 8;
  const series = stats.curRevenue;
  const prev = stats.prevRevenue;
  const max = Math.max(1, ...series, ...prev) * 1.1;
  const toPath = (values: number[]) =>
    values
      .map((v, i) => {
        const x = values.length > 1 ? (i / (values.length - 1)) * W : W / 2;
        const y = H - PAD - (v / max) * (H - PAD * 2);
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  const linePath = toPath(series);
  const areaPath = `${linePath} L${W},${H} L0,${H} Z`;
  const prevPath = toPath(prev.slice(-series.length));
  const hover = hoverIndex === null ? null : { day: stats.current[hoverIndex], value: series[hoverIndex] ?? 0, prev: prev[hoverIndex] ?? 0 };
  const hoverX = hoverIndex === null ? 0 : series.length > 1 ? (hoverIndex / (series.length - 1)) * 100 : 50;

  function onChartMove(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    setHoverIndex(Math.round(ratio * (series.length - 1)));
  }

  const channelTotal = stats.byChannel.reduce((s, c) => s + c.revenue, 0) || 1;
  const bestMax = Math.max(1, ...stats.best.map((b) => b.revenue));
  const card = "rounded-2xl border border-border bg-card p-5";

  return (
    <section
      aria-label="Store dashboard"
      className={cn("relative w-full space-y-4 bg-background p-4 text-foreground sm:p-6", className)}
    >
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-sm">
            {new Date(`${data.asOf}T00:00:00Z`).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              timeZone: "UTC",
            })}
          </p>
          <h2 className="font-semibold text-2xl tracking-tight">Store overview, {name}</h2>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full border border-border bg-card p-1 text-sm">
            {PERIODS.map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={period === p}
                onClick={() => changePeriod(p)}
                className={cn(
                  "relative rounded-full px-3 py-1 font-medium transition-colors",
                  period === p ? "text-background" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {period === p && (
                  <motion.span
                    layoutId={`${uid}-period`}
                    transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                    className="absolute inset-0 rounded-full bg-foreground"
                  />
                )}
                <span className="relative">{p}d</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={exportOrders}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 font-medium text-sm transition-colors hover:bg-muted"
          >
            <Download className="size-4" aria-hidden />
            Export
          </button>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.kpis.map((kpi) => (
          <div key={kpi.label} className={cn(card, "p-4")}>
            <p className="text-muted-foreground text-xs">{kpi.label}</p>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p
                key={`${kpi.label}-${period}`}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
                className="mt-1 font-semibold text-xl tabular-nums tracking-tight sm:text-2xl"
              >
                {kpi.value}
              </motion.p>
            </AnimatePresence>
            <div className="mt-2 flex items-center gap-1.5 text-muted-foreground text-xs">
              <Delta value={kpi.delta} />
              vs previous {period}d
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className={cn(card, "lg:col-span-2")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-medium text-sm">Revenue</h3>
            <div className="flex items-center gap-3 text-muted-foreground text-xs">
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded bg-primary" /> This period
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0 w-4 border-muted-foreground border-t border-dashed" /> Previous
              </span>
            </div>
          </div>
          <div
            className="relative mt-4 h-52 touch-none"
            onPointerMove={onChartMove}
            onPointerLeave={() => setHoverIndex(null)}
          >
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="size-full overflow-visible text-primary" aria-hidden="true">
              <defs>
                <linearGradient id={`${uid}-area`} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0.25, 0.5, 0.75].map((f) => (
                <line
                  key={f}
                  x1="0"
                  x2={W}
                  y1={H * f}
                  y2={H * f}
                  className="stroke-border"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              <motion.path
                d={prevPath}
                fill="none"
                className="stroke-muted-foreground/60"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                vectorEffect="non-scaling-stroke"
                initial={false}
                animate={{ d: prevPath }}
                transition={{ duration: reduce ? 0 : 0.5, ease: EASE_OUT }}
              />
              <motion.path
                d={areaPath}
                fill={`url(#${uid}-area)`}
                initial={false}
                animate={{ d: areaPath }}
                transition={{ duration: reduce ? 0 : 0.5, ease: EASE_OUT }}
              />
              <motion.path
                key={period}
                d={linePath}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7, ease: EASE_OUT }}
              />
            </svg>
            {hover?.day && (
              <>
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 w-px bg-border"
                  style={{ left: `${hoverX}%` }}
                />
                <div
                  className="pointer-events-none absolute top-0 z-10 min-w-36 -translate-x-1/2 rounded-xl border border-border bg-popover px-3 py-2 text-popover-foreground text-xs shadow-lg"
                  style={{ left: `clamp(4.5rem, ${hoverX}%, calc(100% - 4.5rem))` }}
                >
                  <p className="font-medium">
                    {new Date(`${hover.day.date}T00:00:00Z`).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      timeZone: "UTC",
                    })}
                  </p>
                  <p className="mt-1 flex justify-between gap-3 tabular-nums">
                    <span className="text-muted-foreground">Revenue</span>
                    {money.format(hover.value)}
                  </p>
                  <p className="flex justify-between gap-3 tabular-nums">
                    <span className="text-muted-foreground">Previous</span>
                    {money.format(hover.prev)}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        <div className={card}>
          <h3 className="font-medium text-sm">Sales by channel</h3>
          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-muted">
            {stats.byChannel.map(({ channel, revenue }) => (
              <motion.span
                key={channel.id}
                initial={false}
                animate={{ width: `${(revenue / channelTotal) * 100}%` }}
                transition={{ duration: reduce ? 0 : 0.5, ease: EASE_OUT }}
                style={{ backgroundColor: channel.color }}
                className="h-full"
              />
            ))}
          </div>
          <ul className="mt-4 space-y-3 text-sm">
            {stats.byChannel.map(({ channel, revenue }) => (
              <li key={channel.id} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: channel.color }} />
                  {channel.name}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {money.format(revenue)}
                  <span className="ml-2 inline-block w-10 text-right text-foreground">
                    {Math.round((revenue / channelTotal) * 100)}%
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className={cn(card, "relative overflow-hidden lg:col-span-2")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-medium text-sm">Orders</h3>
            <div className="flex flex-wrap gap-1 text-xs">
              {(["all", ...STATUSES] as const).map((s) => {
                const count = s === "all" ? orders.length : orders.filter((o) => o.status === s).length;
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={filter === s}
                    onClick={() => setFilter(s)}
                    className={cn(
                      "relative rounded-full px-2.5 py-1 font-medium transition-colors",
                      filter === s ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {filter === s && (
                      <motion.span
                        layoutId={`${uid}-filter`}
                        transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                        className="absolute inset-0 rounded-full bg-muted"
                      />
                    )}
                    <span className="relative">
                      {s === "all" ? "All" : STATUS_LABEL[s]}{" "}
                      <span className="tabular-nums opacity-60">{count}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <ul className="mt-3 divide-y divide-border">
            <AnimatePresence initial={false}>
              {visibleOrders.map((order) => (
                <motion.li
                  key={order.id}
                  layout={!reduce}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenOrderId(order.id)}
                    className="flex w-full items-center gap-3 rounded-lg px-1 py-2.5 text-left transition-colors hover:bg-muted/60"
                  >
                    <Thumb src={order.customer.avatar} label={order.customer.name} round />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-sm">{order.customer.name}</span>
                      <span className="block truncate text-muted-foreground text-xs">
                        {order.id} · {channelMap.get(order.channelId)?.name ?? order.channelId}
                      </span>
                    </span>
                    <span
                      className={cn("hidden rounded-full px-2 py-0.5 font-medium text-xs sm:inline", STATUS_TONE[order.status])}
                    >
                      {STATUS_LABEL[order.status]}
                    </span>
                    <span className="w-20 text-right font-medium text-sm tabular-nums">{moneyExact.format(orderTotal(order))}</span>
                    <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
            {visibleOrders.length === 0 && (
              <li className="py-8 text-center text-muted-foreground text-sm">No orders here.</li>
            )}
          </ul>

          <AnimatePresence>
            {openOrder && (
              <motion.div
                key="order"
                role="dialog"
                aria-label={`Order ${openOrder.id}`}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: 40, transition: { duration: 0.15 } }}
                transition={SPRING_PANEL}
                className="absolute inset-y-0 right-0 z-10 flex w-full max-w-sm flex-col border-border border-l bg-card p-5 shadow-xl"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-muted-foreground text-xs">
                      {new Date(openOrder.placedAt).toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                    <h4 className="font-semibold">Order {openOrder.id}</h4>
                  </div>
                  <button
                    type="button"
                    aria-label="Close order"
                    onClick={() => setOpenOrderId(null)}
                    className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                </div>
                <ol className="mt-4 flex items-center gap-1" aria-label="Fulfilment progress">
                  {STATUSES.map((s, i) => {
                    const reached = STATUSES.indexOf(openOrder.status) >= i;
                    return (
                      <li key={s} className="flex-1">
                        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                          <motion.div
                            initial={false}
                            animate={{ scaleX: reached ? 1 : 0 }}
                            transition={{ duration: reduce ? 0 : 0.35, ease: EASE_OUT }}
                            className="h-full origin-left bg-emerald-500"
                          />
                        </div>
                        <span className={cn("mt-1 block text-[11px]", reached ? "text-foreground" : "text-muted-foreground")}>
                          {STATUS_LABEL[s]}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                <div className="mt-4 flex items-center gap-3 rounded-xl bg-muted/60 p-3">
                  <Thumb src={openOrder.customer.avatar} label={openOrder.customer.name} round />
                  <div className="min-w-0 text-sm">
                    <p className="truncate font-medium">{openOrder.customer.name}</p>
                    <p className="truncate text-muted-foreground text-xs">
                      {openOrder.customer.email} · {openOrder.customer.location}
                    </p>
                  </div>
                </div>
                <ul className="mt-4 flex-1 space-y-2 overflow-y-auto text-sm">
                  {openOrder.items.map((item) => {
                    const p = productMap.get(item.productId);
                    if (!p) return null;
                    return (
                      <li key={item.productId} className="flex items-center gap-3">
                        <Thumb src={p.image} label={p.name} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate">{p.name}</span>
                          <span className="block text-muted-foreground text-xs">
                            {p.variant} · ×{item.quantity}
                          </span>
                        </span>
                        <span className="tabular-nums">{moneyExact.format(p.price * item.quantity)}</span>
                      </li>
                    );
                  })}
                  <li className="flex justify-between border-border border-t pt-2 text-muted-foreground">
                    <span>Shipping</span>
                    <span className="tabular-nums">{openOrder.shipping ? moneyExact.format(openOrder.shipping) : "Free"}</span>
                  </li>
                  <li className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span className="tabular-nums">{moneyExact.format(orderTotal(openOrder))}</span>
                  </li>
                </ul>
                {NEXT_ACTION[openOrder.status] ? (
                  <motion.button
                    type="button"
                    whileTap={reduce ? undefined : { scale: 0.97 }}
                    transition={SPRING_PRESS}
                    onClick={() => advance(openOrder)}
                    className="mt-4 flex h-10 items-center justify-center gap-2 rounded-xl bg-primary font-medium text-primary-foreground text-sm"
                  >
                    {openOrder.status === "paid" ? <PackageCheck className="size-4" aria-hidden /> : <Truck className="size-4" aria-hidden />}
                    {NEXT_ACTION[openOrder.status]}
                  </motion.button>
                ) : (
                  <p className="mt-4 flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-500/10 font-medium text-emerald-600 text-sm dark:text-emerald-400">
                    <Check className="size-4" aria-hidden /> Delivered
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-4">
          <div className={card}>
            <h3 className="font-medium text-sm">Best sellers</h3>
            <ul className="mt-3 space-y-1">
              {stats.best.map(({ product, units, revenue }) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => onProductOpen?.(product)}
                    className="w-full rounded-lg px-1 py-1.5 text-left transition-colors hover:bg-muted/60"
                  >
                    <span className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate">{product.name}</span>
                      <span className="shrink-0 text-muted-foreground text-xs tabular-nums">
                        {units} sold · {money.format(revenue)}
                      </span>
                    </span>
                    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted">
                      <motion.span
                        initial={false}
                        animate={{ scaleX: revenue / bestMax }}
                        transition={{ duration: reduce ? 0 : 0.5, ease: EASE_OUT }}
                        className="block h-full origin-left rounded-full bg-primary"
                      />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className={card}>
            <h3 className="font-medium text-sm">Low stock</h3>
            <ul className="mt-3 space-y-3">
              {lowStock.length === 0 && <li className="text-muted-foreground text-sm">Everything is stocked.</li>}
              {lowStock.map(({ product, stock, daysLeft }) => {
                const state = reordering[product.id];
                const urgent = daysLeft !== null && daysLeft <= 3 && state !== "done";
                return (
                  <li key={product.id} className="flex items-center gap-3">
                    <Thumb src={product.image} label={product.name} />
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="block truncate font-medium">{product.name}</span>
                      <span className={cn("block text-xs", urgent ? "text-rose-600 dark:text-rose-400" : "text-muted-foreground")}>
                        {stock} left
                        {daysLeft !== null && ` · ${daysLeft === 0 ? "out today" : `${daysLeft} days`}`}
                      </span>
                    </span>
                    <motion.button
                      type="button"
                      disabled={Boolean(state)}
                      onClick={() => reorder(product)}
                      whileTap={reduce ? undefined : { scale: 0.95 }}
                      transition={SPRING_PRESS}
                      aria-live="polite"
                      className={cn(
                        "inline-flex h-8 min-w-24 items-center justify-center gap-1.5 rounded-full px-3 font-medium text-xs transition-colors",
                        state === "done"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "border border-border hover:bg-muted",
                      )}
                    >
                      {state === "pending" ? (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden />
                      ) : state === "done" ? (
                        <Check className="size-3.5" aria-hidden />
                      ) : (
                        <RotateCcw className="size-3.5" aria-hidden />
                      )}
                      {state === "done" ? "Reordered" : state === "pending" ? "Ordering" : "Reorder"}
                    </motion.button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
