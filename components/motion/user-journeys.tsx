"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useMemo, useState } from "react";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

export type JourneyOutcome = "converted" | "dropped";

export interface Journey {
  pages: string[];
  outcome: JourneyOutcome;
  users: number;
}

export interface JourneyGoal {
  id: string;
  label: string;
  convertedLabel: string;
  journeys: Journey[];
}

export interface UserJourneysLabels {
  title: string;
  description: string;
  goalsAriaLabel: string;
  chartAriaLabel: string;
  columns: string[];
  droppedLabel: string;
  users: string;
  shareOf: string;
  conversion: string;
  topPath: string;
  biggestDrop: string;
  at: string;
  none: string;
}

export interface JourneySummary {
  total: number;
  conversion: number;
  topPath: string[] | null;
  biggestDrop: { page: string; column: number; users: number } | null;
}

export interface SankeyHighlight {
  /** Node key: `${column}:${name}`. */
  nodeId: string;
  column: number;
  name: string;
  users: number;
}

const DEFAULT_LABELS: UserJourneysLabels = {
  title: "User journeys",
  description: "How visitors move from their entry page to the goal.",
  goalsAriaLabel: "Goal",
  chartAriaLabel: "User journey sankey diagram",
  columns: ["Entry", "Step 2", "Step 3", "Outcome"],
  droppedLabel: "Dropped off",
  users: "users",
  shareOf: "of",
  conversion: "Conversion",
  topPath: "Top path",
  biggestDrop: "Biggest drop",
  at: "at",
  none: "None",
};

const j = (pages: string[], outcome: JourneyOutcome, users: number): Journey => ({ pages, outcome, users });

const SAMPLE_GOALS: JourneyGoal[] = [
  {
    id: "signup",
    label: "Signup",
    convertedLabel: "Signed up",
    journeys: [
      j(["/", "/pricing", "/signup"], "converted", 820),
      j(["/", "/features", "/signup"], "converted", 460),
      j(["/", "/pricing"], "dropped", 640),
      j(["/", "/features", "/pricing"], "dropped", 380),
      j(["/blog", "/features", "/signup"], "converted", 290),
      j(["/blog"], "dropped", 910),
      j(["/blog", "/pricing", "/signup"], "converted", 210),
      j(["/pricing", "/signup"], "converted", 540),
      j(["/pricing", "/docs"], "dropped", 300),
      j(["/docs", "/pricing", "/signup"], "converted", 180),
      j(["/docs"], "dropped", 420),
    ],
  },
  {
    id: "purchase",
    label: "Purchase",
    convertedLabel: "Purchased",
    journeys: [
      j(["/", "/pricing", "/checkout"], "converted", 380),
      j(["/", "/pricing"], "dropped", 900),
      j(["/", "/features", "/pricing"], "dropped", 520),
      j(["/pricing", "/checkout"], "converted", 610),
      j(["/pricing", "/checkout"], "dropped", 340),
      j(["/blog", "/pricing", "/checkout"], "converted", 120),
      j(["/blog"], "dropped", 1100),
      j(["/docs", "/pricing", "/checkout"], "converted", 160),
      j(["/docs", "/features"], "dropped", 380),
    ],
  },
  {
    id: "activation",
    label: "Activation",
    convertedLabel: "Activated",
    journeys: [
      j(["/signup", "/onboarding", "/dashboard"], "converted", 1240),
      j(["/signup", "/onboarding"], "dropped", 520),
      j(["/signup", "/dashboard", "/docs"], "converted", 430),
      j(["/invite", "/onboarding", "/dashboard"], "converted", 610),
      j(["/invite", "/dashboard"], "dropped", 260),
      j(["/docs", "/dashboard", "/docs"], "converted", 190),
      j(["/docs", "/onboarding"], "dropped", 310),
    ],
  },
];

const DEFAULT_PALETTE = [
  "fill-sky-500",
  "fill-violet-500",
  "fill-orange-500",
  "fill-pink-500",
  "fill-teal-500",
  "fill-amber-500",
  "fill-indigo-500",
  "fill-lime-500",
];

const compact = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, "")}k` : `${v}`);

const CONVERTED = "\u0000converted";
const DROPPED = "\u0000dropped";

interface SNode {
  id: string;
  column: number;
  name: string;
  users: number;
  y: number;
  h: number;
}
interface SLink {
  id: string;
  source: string;
  target: string;
  users: number;
  sy: number;
  ty: number;
  w: number;
  /** Journeys (by index) that pass through this link. */
  journeys: number[];
}

function layoutSankey(journeys: Journey[], columns: number, height: number) {
  const outcomeCol = columns - 1;
  const nodeMap = new Map<string, SNode>();
  const linkMap = new Map<string, SLink>();
  const nodeJourneys = new Map<string, Set<number>>();
  journeys.forEach((jr, ji) => {
    const pages = jr.pages.slice(0, outcomeCol);
    const keys = pages.map((p, c) => `${c}:${p}`);
    keys.push(`${outcomeCol}:${jr.outcome === "converted" ? CONVERTED : DROPPED}`);
    keys.forEach((k, i) => {
      const column = i === keys.length - 1 ? outcomeCol : i;
      const name = k.slice(k.indexOf(":") + 1);
      const n = nodeMap.get(k) ?? { id: k, column, name, users: 0, y: 0, h: 0 };
      n.users += jr.users;
      nodeMap.set(k, n);
      const set = nodeJourneys.get(k) ?? new Set<number>();
      set.add(ji);
      nodeJourneys.set(k, set);
      if (i > 0) {
        const src = keys[i - 1] ?? "";
        const lid = `${src}>${k}`;
        const l = linkMap.get(lid) ?? { id: lid, source: src, target: k, users: 0, sy: 0, ty: 0, w: 0, journeys: [] };
        l.users += jr.users;
        l.journeys.push(ji);
        linkMap.set(lid, l);
      }
    });
  });
  const nodes = [...nodeMap.values()];
  const gap = 10;
  let scale = Number.POSITIVE_INFINITY;
  for (let c = 0; c < columns; c++) {
    const col = nodes.filter((n) => n.column === c);
    const total = col.reduce((s, n) => s + n.users, 0);
    if (total > 0) scale = Math.min(scale, (height - gap * (col.length - 1)) / total);
  }
  if (!Number.isFinite(scale)) scale = 0;
  for (let c = 0; c < columns; c++) {
    const col = nodes
      .filter((n) => n.column === c)
      .sort((a, b) => {
        if (a.name === CONVERTED) return -1;
        if (b.name === CONVERTED) return 1;
        if (a.name === DROPPED) return 1;
        if (b.name === DROPPED) return -1;
        return b.users - a.users;
      });
    const used = col.reduce((s, n) => s + n.users * scale, 0) + gap * Math.max(0, col.length - 1);
    let y = (height - used) / 2;
    for (const n of col) {
      n.y = y;
      n.h = Math.max(2, n.users * scale);
      y += n.users * scale + gap;
    }
  }
  const links = [...linkMap.values()];
  const outOff = new Map<string, number>();
  const inOff = new Map<string, number>();
  const yOf = (id: string) => nodeMap.get(id)?.y ?? 0;
  links.sort((a, b) => yOf(a.target) - yOf(b.target));
  for (const l of links) {
    l.w = l.users * scale;
    const o = outOff.get(l.source) ?? 0;
    l.sy = yOf(l.source) + o + l.w / 2;
    outOff.set(l.source, o + l.w);
  }
  links.sort((a, b) => yOf(a.source) - yOf(b.source));
  for (const l of links) {
    const o = inOff.get(l.target) ?? 0;
    l.ty = yOf(l.target) + o + l.w / 2;
    inOff.set(l.target, o + l.w);
  }
  return { nodes, links, nodeJourneys };
}

function summarize(goal: JourneyGoal | undefined, outcomeCol: number): JourneySummary {
  const journeys = goal?.journeys ?? [];
  const total = journeys.reduce((s, x) => s + x.users, 0);
  const converted = journeys.filter((x) => x.outcome === "converted");
  const conv = converted.reduce((s, x) => s + x.users, 0);
  const top = converted.reduce<Journey | null>((b, x) => (!b || x.users > b.users ? x : b), null);
  const drops = new Map<string, { page: string; column: number; users: number }>();
  for (const x of journeys) {
    if (x.outcome !== "dropped") continue;
    const pages = x.pages.slice(0, outcomeCol);
    const column = pages.length - 1;
    const page = pages[column];
    if (page === undefined) continue;
    const k = `${column}:${page}`;
    const d = drops.get(k) ?? { page, column, users: 0 };
    d.users += x.users;
    drops.set(k, d);
  }
  const biggestDrop = [...drops.values()].reduce<JourneySummary["biggestDrop"]>(
    (b, d) => (!b || d.users > b.users ? d : b),
    null,
  );
  return {
    total,
    conversion: total > 0 ? (conv / total) * 100 : 0,
    topPath: top ? top.pages.slice(0, outcomeCol) : null,
    biggestDrop,
  };
}

export interface UserJourneysHeaderProps {
  goals: readonly JourneyGoal[];
  goalId: string;
  onGoalChange: (id: string) => void;
  labels: UserJourneysLabels;
}

export function UserJourneysHeader({ goals, goalId, onGoalChange, labels }: UserJourneysHeaderProps) {
  const reduce = useReducedMotion();
  const id = useId();
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="font-semibold text-foreground text-sm">{labels.title}</h3>
        <p className="mt-0.5 text-muted-foreground text-xs">{labels.description}</p>
      </div>
      <div role="tablist" aria-label={labels.goalsAriaLabel} className="flex rounded-lg bg-muted p-0.5">
        {goals.map((g) => {
          const selected = g.id === goalId;
          return (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onGoalChange(g.id)}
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
              <span className="relative">{g.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface UserJourneysFooterProps {
  summary: JourneySummary;
  labels: UserJourneysLabels;
  separator?: string;
  formatValue?: (value: number) => string;
}

export function UserJourneysFooter({ summary, labels, separator = "→", formatValue = compact }: UserJourneysFooterProps) {
  const drop = summary.biggestDrop;
  return (
    <dl className="grid gap-3 border-border border-t pt-3 text-xs sm:grid-cols-3">
      <div>
        <dt className="text-muted-foreground">{labels.conversion}</dt>
        <dd className="mt-0.5 font-medium text-foreground tabular-nums">
          {summary.conversion.toFixed(1)}%
          <span className="ml-1 font-normal text-muted-foreground">
            {labels.shareOf} {formatValue(summary.total)}
          </span>
        </dd>
      </div>
      <div className="min-w-0">
        <dt className="text-muted-foreground">{labels.topPath}</dt>
        <dd className="mt-0.5 truncate font-medium text-foreground">
          {summary.topPath ? summary.topPath.join(` ${separator} `) : labels.none}
        </dd>
      </div>
      <div className="min-w-0">
        <dt className="text-muted-foreground">{labels.biggestDrop}</dt>
        <dd className="mt-0.5 truncate font-medium text-rose-600 dark:text-rose-400">
          {drop
            ? `${drop.page} ${labels.at} ${labels.columns[drop.column] ?? drop.column + 1} · ${formatValue(drop.users)}`
            : labels.none}
        </dd>
      </div>
    </dl>
  );
}

export interface UserJourneysProps {
  goals?: JourneyGoal[];
  goalId?: string;
  defaultGoalId?: string;
  onGoalChange?: (id: string) => void;
  onHighlightChange?: (highlight: SankeyHighlight | null) => void;
  pageColors?: Record<string, string>;
  palette?: string[];
  convertedColor?: string;
  formatValue?: (value: number) => string;
  height?: number;
  labels?: Partial<UserJourneysLabels>;
  className?: string;
}

const WIDTH = 640;
const NODE_W = 10;
const PAD_X = 4;

export function UserJourneys({
  goals = SAMPLE_GOALS,
  goalId: goalProp,
  defaultGoalId,
  onGoalChange,
  onHighlightChange,
  pageColors,
  palette = DEFAULT_PALETTE,
  convertedColor = "fill-emerald-500",
  formatValue = compact,
  height = 300,
  labels: labelsProp,
  className,
}: UserJourneysProps) {
  const reduce = useReducedMotion();
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const columns = Math.max(2, labels.columns.length);
  const [inner, setInner] = useState(defaultGoalId ?? goals[0]?.id ?? "");
  const goalId = goalProp ?? inner;
  const goal = goals.find((g) => g.id === goalId) ?? goals[0];
  const [hover, setHover] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);

  const { nodes, links, nodeJourneys } = useMemo(
    () => layoutSankey(goal?.journeys ?? [], columns, height),
    [goal, columns, height],
  );
  const summary = useMemo(() => summarize(goal, columns - 1), [goal, columns]);

  const colorOf = useMemo(() => {
    const pages = [...new Set(goals.flatMap((g) => g.journeys.flatMap((x) => x.pages)))];
    const map = new Map<string, string>();
    let i = 0;
    for (const p of pages) {
      const c = pageColors?.[p];
      map.set(p, c ?? palette[i++ % Math.max(1, palette.length)] ?? "fill-sky-500");
    }
    return (name: string) =>
      name === CONVERTED ? convertedColor : name === DROPPED ? "fill-muted-foreground/50" : (map.get(name) ?? "fill-sky-500");
  }, [goals, pageColors, palette, convertedColor]);

  const focusId = hover ?? pinned;
  const focused = focusId ? nodes.find((n) => n.id === focusId) : undefined;
  const lit = focused ? nodeJourneys.get(focused.id) : undefined;

  const xOf = (c: number) => PAD_X + (c * (WIDTH - PAD_X * 2 - NODE_W)) / (columns - 1);
  const nameOf = (n: SNode) => (n.name === CONVERTED ? (goal?.convertedLabel ?? "") : n.name === DROPPED ? labels.droppedLabel : n.name);

  const togglePin = (n: SNode) => {
    const next = pinned === n.id ? null : n.id;
    setPinned(next);
    onHighlightChange?.(next ? { nodeId: n.id, column: n.column, name: nameOf(n), users: n.users } : null);
  };

  const changeGoal = (id: string) => {
    if (goalProp === undefined) setInner(id);
    setPinned(null);
    setHover(null);
    if (pinned) onHighlightChange?.(null);
    onGoalChange?.(id);
  };

  // Share of the focused node relative to its upstream (or total) for the readout.
  let readout: { share: number; baseName: string } | null = null;
  if (focused) {
    const parent = links
      .filter((l) => l.target === focused.id)
      .reduce<SLink | null>((b, l) => (!b || l.users > b.users ? l : b), null);
    const parentNode = parent ? nodes.find((n) => n.id === parent.source) : undefined;
    const root = focused.column === 0 || !parent || !parentNode;
    const base = root ? summary.total : parentNode.users;
    const users = root ? focused.users : parent.users;
    readout = {
      share: base > 0 ? (users / base) * 100 : 0,
      baseName: root ? (labels.columns[0] ?? "") : nameOf(parentNode),
    };
  }

  const t = reduce ? { duration: 0 } : { duration: 0.55, ease: EASE_OUT };

  return (
    <div className={cn("w-full rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:p-5", className)}>
      <UserJourneysHeader goals={goals} goalId={goal?.id ?? ""} onGoalChange={changeGoal} labels={labels} />
      <div className="mt-4 grid text-[11px] text-muted-foreground" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {labels.columns.map((c, i) => (
          <span key={c} className={cn(i === 0 ? "text-left" : i === columns - 1 ? "text-right" : "text-center")}>
            {c}
          </span>
        ))}
      </div>
      <div className="relative mt-2">
        <svg
          viewBox={`0 0 ${WIDTH} ${height}`}
          className="block h-auto w-full overflow-visible"
          role="img"
          aria-label={labels.chartAriaLabel}
          onMouseLeave={() => setHover(null)}
        >
          <g>
            <AnimatePresence initial={false}>
              {links.map((l) => {
                const s = nodes.find((n) => n.id === l.source);
                if (!s) return null;
                const tCol = nodes.find((n) => n.id === l.target)?.column ?? s.column + 1;
                const x0 = xOf(s.column) + NODE_W;
                const x1 = xOf(tCol);
                const mx = (x0 + x1) / 2;
                const d = `M${x0},${l.sy} C${mx},${l.sy} ${mx},${l.ty} ${x1},${l.ty}`;
                const on = !lit || l.journeys.some((ji) => lit.has(ji));
                return (
                  <motion.path
                    key={l.id}
                    fill="none"
                    className={cn("stroke-current", colorOf(s.name).replace("fill-", "text-"))}
                    initial={{ d, strokeWidth: 0, opacity: 0, pathLength: reduce ? 1 : 0 }}
                    animate={{ d, strokeWidth: Math.max(1, l.w), opacity: on ? (lit ? 0.5 : 0.28) : 0.06, pathLength: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.2 } }}
                    transition={t}
                  />
                );
              })}
            </AnimatePresence>
          </g>
          <g>
            <AnimatePresence initial={false}>
              {nodes.map((n) => {
                const x = xOf(n.column);
                const on = !lit || [...(nodeJourneys.get(n.id) ?? [])].some((ji) => lit.has(ji));
                const last = n.column === columns - 1;
                const label = `${nameOf(n)} ${formatValue(n.users)}`;
                return (
                  <motion.g
                    key={n.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: on ? 1 : 0.3 }}
                    exit={{ opacity: 0, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.25 }}
                  >
                    <motion.rect
                      x={x}
                      width={NODE_W}
                      rx={2}
                      initial={{ y: n.y, height: 0 }}
                      animate={{ y: n.y, height: n.h }}
                      transition={t}
                      className={cn(colorOf(n.name), pinned === n.id && "stroke-foreground")}
                      strokeWidth={pinned === n.id ? 1.5 : 0}
                    />
                    <motion.text
                      initial={false}
                      animate={{ y: n.y + n.h / 2 }}
                      transition={t}
                      x={last ? x - 6 : x + NODE_W + 6}
                      dominantBaseline="middle"
                      textAnchor={last ? "end" : "start"}
                      className={cn("pointer-events-none fill-foreground text-[11px]", focusId === n.id && "font-semibold")}
                    >
                      {n.h >= 10 || focusId === n.id ? label : ""}
                    </motion.text>
                  </motion.g>
                );
              })}
            </AnimatePresence>
          </g>
        </svg>
        {/* Hit targets: real buttons overlayed on each node for pointer and keyboard. */}
        <div className="absolute inset-0">
          {nodes.map((n) => (
            <button
              key={n.id}
              type="button"
              aria-pressed={pinned === n.id}
              aria-label={`${labels.columns[n.column] ?? ""}: ${nameOf(n)}, ${formatValue(n.users)} ${labels.users}`}
              onMouseEnter={() => setHover(n.id)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(n.id)}
              onBlur={() => setHover(null)}
              onClick={() => togglePin(n)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && pinned) {
                  setPinned(null);
                  onHighlightChange?.(null);
                }
              }}
              className="absolute rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{
                left: `${((xOf(n.column) - 4) / WIDTH) * 100}%`,
                width: `${((NODE_W + 8) / WIDTH) * 100}%`,
                top: `${(n.y / height) * 100}%`,
                height: `${(Math.max(n.h, 8) / height) * 100}%`,
              }}
            />
          ))}
        </div>
        <AnimatePresence>
          {focused && readout && (
            <motion.div
              key="readout"
              role="status"
              initial={{ opacity: 0, y: reduce ? 0 : 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="pointer-events-none absolute top-0 left-1/2 z-10 -translate-x-1/2 rounded-lg border border-border bg-popover px-3 py-2 text-popover-foreground text-xs shadow-lg"
            >
              <div className="font-medium">{nameOf(focused)}</div>
              <div className="mt-0.5 text-muted-foreground tabular-nums">
                <span className="font-medium text-foreground">{formatValue(focused.users)}</span> {labels.users} ·{" "}
                {readout.share.toFixed(0)}% {labels.shareOf} {readout.baseName}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-4">
        <UserJourneysFooter summary={summary} labels={labels} formatValue={formatValue} />
      </div>
    </div>
  );
}
