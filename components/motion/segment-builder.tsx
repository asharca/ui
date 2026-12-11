"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  ChevronDown,
  CreditCard,
  Globe,
  Layers,
  Loader2,
  MousePointerClick,
  Plus,
  RotateCcw,
  Smartphone,
  Timer,
  X,
} from "lucide-react";
import {
  type ComponentType,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { NumberTicker } from "@/components/motion/number-ticker";
import { EASE_OUT, SPRING_LAYOUT, SPRING_SWAP } from "@/lib/ease";
import { cn } from "@/lib/utils";

/* ----------------------------- Types ----------------------------- */

export type SegmentJoin = "and" | "or";
export type SegmentValueInput = "number" | "option" | "text";
export type SegmentSaveState = "error" | "loading" | "idle" | "success";

export interface ChartSeries {
  id: string;
  label: string;
  color: string;
  stroke?: string;
}

export interface SegmentOption {
  value: string;
  label: string;
  share?: number;
}

export interface SegmentOperator {
  id: string;
  label: string;
  input?: SegmentValueInput;
  unit?: string;
}

export interface SegmentProperty {
  id: string;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  input: SegmentValueInput;
  operators: string[];
  options?: SegmentOption[];
  defaultValue?: string;
  placeholder?: string;
  unit?: string;
  narrow?: (operator: string, value: string) => number;
}

export interface SegmentRule {
  id: string;
  property: string;
  operator: string;
  value: string;
}

export interface SegmentGroup {
  id: string;
  join: SegmentJoin;
  rules: SegmentRule[];
  groups: SegmentGroup[];
}

export interface Segment {
  name: string;
  root: SegmentGroup;
}

export interface SavedSegment {
  id: string;
  segment: Segment;
}

export interface SegmentBreakdownValue {
  id: string;
  value: number;
}

export interface SegmentEstimate {
  count: number;
  total: number;
  daily: number[];
  breakdown: SegmentBreakdownValue[];
}

export interface SegmentEstimateContext {
  properties: SegmentProperty[];
  breakdownIds: string[];
}

export interface SegmentSummaryInfo {
  rules: number;
  groups: number;
  join: SegmentJoin;
}

export interface SegmentBuilderLabels {
  name: string;
  users: string;
  ofAll: string;
  estimating: string;
  saved: string;
  rules: string;
  empty: string;
  and: string;
  or: string;
  toggleJoin: string;
  addRule: string;
  addGroup: string;
  removeRule: string;
  removeGroup: string;
  property: string;
  operator: string;
  value: string;
  choose: string;
  trend: string;
  breakdown: string;
  save: string;
  saving: string;
  savedDone: string;
  reset: string;
}

export interface RuleGroupActions {
  addRule: (groupId: string) => void;
  removeRule: (groupId: string, ruleId: string) => void;
  setProperty: (groupId: string, ruleId: string, propertyId: string) => void;
  setOperator: (groupId: string, ruleId: string, operatorId: string) => void;
  setValue: (groupId: string, ruleId: string, value: string) => void;
  toggleJoin: (groupId: string) => void;
  addGroup: () => void;
  removeGroup: (groupId: string) => void;
}

/* ----------------------------- Defaults ----------------------------- */

export const DEFAULT_SEGMENT_LABELS: SegmentBuilderLabels = {
  name: "Segment name",
  users: "users",
  ofAll: "of all users",
  estimating: "Estimating…",
  saved: "Saved segments",
  rules: "Segment rules",
  empty: "No rules yet. Everyone matches.",
  and: "AND",
  or: "OR",
  toggleJoin: "Switch how rules combine",
  addRule: "Add rule",
  addGroup: "Add group",
  removeRule: "Remove rule",
  removeGroup: "Remove group",
  property: "Property",
  operator: "Operator",
  value: "Value",
  choose: "Choose…",
  trend: "Daily active, last 30 days",
  breakdown: "Plan mix",
  save: "Save segment",
  saving: "Saving…",
  savedDone: "Saved",
  reset: "Reset",
};

export const DEFAULT_SEGMENT_OPERATORS: SegmentOperator[] = [
  { id: "is", label: "is" },
  { id: "is_not", label: "is not" },
  { id: "contains", label: "contains", input: "text" },
  { id: "gt", label: "more than" },
  { id: "lt", label: "less than" },
  { id: "within", label: "within last", input: "number", unit: "days" },
];

export const DEFAULT_SEGMENT_PROPERTIES: SegmentProperty[] = [
  {
    id: "country",
    label: "Country",
    icon: Globe,
    input: "option",
    operators: ["is", "is_not"],
    options: [
      { value: "us", label: "United States", share: 0.38 },
      { value: "gb", label: "United Kingdom", share: 0.12 },
      { value: "de", label: "Germany", share: 0.1 },
      { value: "in", label: "India", share: 0.14 },
      { value: "br", label: "Brazil", share: 0.07 },
    ],
  },
  {
    id: "plan",
    label: "Plan",
    icon: CreditCard,
    input: "option",
    operators: ["is", "is_not"],
    options: [
      { value: "free", label: "Free", share: 0.62 },
      { value: "pro", label: "Pro", share: 0.27 },
      { value: "team", label: "Team", share: 0.08 },
      { value: "enterprise", label: "Enterprise", share: 0.03 },
    ],
  },
  {
    id: "device",
    label: "Device",
    icon: Smartphone,
    input: "option",
    operators: ["is", "is_not"],
    options: [
      { value: "desktop", label: "Desktop", share: 0.54 },
      { value: "mobile", label: "Mobile", share: 0.39 },
      { value: "tablet", label: "Tablet", share: 0.07 },
    ],
  },
  {
    id: "sessions",
    label: "Sessions",
    icon: MousePointerClick,
    input: "number",
    operators: ["gt", "lt"],
    defaultValue: "5",
    unit: "sessions",
    placeholder: "5",
    narrow: (op, v) => {
      const n = Number(v) || 0;
      const above = Math.exp(-n / 9);
      return op === "gt" ? above : 1 - above;
    },
  },
  {
    id: "last_seen",
    label: "Last seen",
    icon: Timer,
    input: "number",
    operators: ["within"],
    defaultValue: "7",
    narrow: (_op, v) => 1 - Math.exp(-(Number(v) || 0) / 10),
  },
  {
    id: "email",
    label: "Email",
    icon: Layers,
    input: "text",
    operators: ["contains", "is"],
    placeholder: "@company.com",
  },
];

export const DEFAULT_BREAKDOWN_SERIES: ChartSeries[] = [
  { id: "free", label: "Free", color: "bg-zinc-400 dark:bg-zinc-500" },
  { id: "pro", label: "Pro", color: "bg-sky-500" },
  { id: "team", label: "Team", color: "bg-violet-500" },
  { id: "enterprise", label: "Enterprise", color: "bg-amber-500" },
];

export const DEFAULT_SEGMENT: Segment = {
  name: "Engaged US customers",
  root: {
    id: "root",
    join: "and",
    rules: [
      { id: "r1", property: "country", operator: "is", value: "us" },
      { id: "r2", property: "sessions", operator: "gt", value: "5" },
    ],
    groups: [
      {
        id: "g1",
        join: "or",
        rules: [
          { id: "r3", property: "plan", operator: "is", value: "pro" },
          { id: "r4", property: "plan", operator: "is", value: "team" },
        ],
        groups: [],
      },
    ],
  },
};

export const DEFAULT_SAVED_SEGMENTS: SavedSegment[] = [
  { id: "default", segment: DEFAULT_SEGMENT },
  {
    id: "mobile-trial",
    segment: {
      name: "Mobile free users",
      root: {
        id: "root",
        join: "and",
        rules: [
          { id: "m1", property: "device", operator: "is", value: "mobile" },
          { id: "m2", property: "plan", operator: "is", value: "free" },
        ],
        groups: [],
      },
    },
  },
  {
    id: "at-risk",
    segment: {
      name: "At-risk paid accounts",
      root: {
        id: "root",
        join: "and",
        rules: [
          { id: "a1", property: "plan", operator: "is_not", value: "free" },
          { id: "a2", property: "sessions", operator: "lt", value: "3" },
        ],
        groups: [],
      },
    },
  },
];

const TOTAL_USERS = 48_620;

/* ----------------------------- Sample estimate ----------------------------- */

function ruleShare(rule: SegmentRule, props: SegmentProperty[]) {
  const p = props.find((x) => x.id === rule.property);
  if (!p) return 1;
  if (p.narrow) return Math.min(1, Math.max(0, p.narrow(rule.operator, rule.value)));
  if (p.input === "option") {
    const s = p.options?.find((o) => o.value === rule.value)?.share ?? 0.2;
    return rule.operator === "is_not" ? 1 - s : s;
  }
  if (p.input === "text") return rule.value.trim() ? 0.18 : 1;
  return 0.5;
}

function groupShare(g: SegmentGroup, props: SegmentProperty[]): number {
  const parts = [...g.rules.map((r) => ruleShare(r, props)), ...g.groups.map((c) => groupShare(c, props))];
  if (parts.length === 0) return 1;
  return g.join === "and"
    ? parts.reduce((a, b) => a * b, 1)
    : 1 - parts.reduce((a, b) => a * (1 - b), 1);
}

function collectPlanRules(g: SegmentGroup): SegmentRule[] {
  return [...g.rules.filter((r) => r.property === "plan"), ...g.groups.flatMap(collectPlanRules)];
}

function seedOf(g: SegmentGroup): number {
  const text = JSON.stringify(g);
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function sampleSegmentEstimate(root: SegmentGroup, context: SegmentEstimateContext): SegmentEstimate {
  const share = groupShare(root, context.properties);
  const count = Math.round(TOTAL_USERS * share);
  const seed = seedOf(root);
  const daily = Array.from({ length: 30 }, (_, i) => {
    const wave = 1 + 0.12 * Math.sin((i + (seed % 7)) / 2.2) + 0.05 * Math.sin(i * 1.7 + seed);
    const growth = 0.85 + (i / 29) * 0.3 * ((seed % 3) - 0.5);
    return Math.max(0, count * 0.32 * wave * growth);
  });
  const planOpts = context.properties.find((p) => p.id === "plan")?.options ?? [];
  const planRules = collectPlanRules(root);
  const weights = context.breakdownIds.map((id) => {
    let w = planOpts.find((o) => o.value === id)?.share ?? 1 / Math.max(1, context.breakdownIds.length);
    for (const r of planRules) {
      if (r.operator === "is" && r.value === id) w *= 4;
      if (r.operator === "is" && r.value !== id && root.join === "and" && root.rules.includes(r)) w *= 0.05;
      if (r.operator === "is_not" && r.value === id) w = 0;
    }
    return w;
  });
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  return {
    count,
    total: TOTAL_USERS,
    daily,
    breakdown: context.breakdownIds.map((id, i) => ({ id, value: Math.round((count * (weights[i] ?? 0)) / sum) })),
  };
}

/* ----------------------------- Hooks ----------------------------- */

let uid = 0;
const nextId = (p: string) => `${p}-${Date.now().toString(36)}-${(uid++).toString(36)}`;

function newRule(property: SegmentProperty | undefined): SegmentRule {
  return {
    id: nextId("rule"),
    property: property?.id ?? "",
    operator: property?.operators[0] ?? "",
    value: property?.defaultValue ?? property?.options?.[0]?.value ?? "",
  };
}

function mapGroup(g: SegmentGroup, id: string, fn: (g: SegmentGroup) => SegmentGroup): SegmentGroup {
  if (g.id === id) return fn(g);
  return { ...g, groups: g.groups.map((c) => mapGroup(c, id, fn)) };
}

export interface UseSegmentStateOptions {
  initial: Segment;
  properties: SegmentProperty[];
  operators: SegmentOperator[];
  onChange?: (segment: Segment) => void;
}

export function useSegmentState({ initial, properties, operators, onChange }: UseSegmentStateOptions) {
  const [segment, setSegment] = useState(initial);
  const [cascadeKey, setCascadeKey] = useState(0);

  const commit = (next: Segment) => {
    setSegment(next);
    onChange?.(next);
  };
  const editRoot = (id: string, fn: (g: SegmentGroup) => SegmentGroup) =>
    commit({ ...segment, root: mapGroup(segment.root, id, fn) });
  const editRule = (gid: string, rid: string, fn: (r: SegmentRule) => SegmentRule) =>
    editRoot(gid, (g) => ({ ...g, rules: g.rules.map((r) => (r.id === rid ? fn(r) : r)) }));

  const actions: RuleGroupActions = {
    addRule: (gid) => editRoot(gid, (g) => ({ ...g, rules: [...g.rules, newRule(properties[0])] })),
    removeRule: (gid, rid) => editRoot(gid, (g) => ({ ...g, rules: g.rules.filter((r) => r.id !== rid) })),
    setProperty: (gid, rid, pid) => {
      const p = properties.find((x) => x.id === pid);
      editRule(gid, rid, (r) => ({ ...newRule(p), id: r.id }));
    },
    setOperator: (gid, rid, oid) => {
      const p = properties.find((x) => x.id === segmentRule(segment.root, rid)?.property);
      const prevInput = inputFor(p, operators.find((o) => o.id === segmentRule(segment.root, rid)?.operator));
      const nextInput = inputFor(p, operators.find((o) => o.id === oid));
      editRule(gid, rid, (r) => ({
        ...r,
        operator: oid,
        value: prevInput === nextInput ? r.value : nextInput === "option" ? (p?.options?.[0]?.value ?? "") : "",
      }));
    },
    setValue: (gid, rid, value) => editRule(gid, rid, (r) => ({ ...r, value })),
    toggleJoin: (gid) => editRoot(gid, (g) => ({ ...g, join: g.join === "and" ? "or" : "and" })),
    addGroup: () =>
      commit({
        ...segment,
        root: {
          ...segment.root,
          groups: [
            ...segment.root.groups,
            { id: nextId("group"), join: "or", rules: [newRule(properties[0])], groups: [] },
          ],
        },
      }),
    removeGroup: (gid) =>
      commit({ ...segment, root: { ...segment.root, groups: segment.root.groups.filter((g) => g.id !== gid) } }),
  };

  const load = (next: Segment) => {
    setCascadeKey((k) => k + 1);
    commit(next);
  };
  const setName = (name: string) => commit({ ...segment, name });
  const reset = () => load(initial);

  return { segment, actions, load, setName, reset, cascadeKey };
}

function segmentRule(g: SegmentGroup, rid: string): SegmentRule | undefined {
  return g.rules.find((r) => r.id === rid) ?? g.groups.map((c) => segmentRule(c, rid)).find(Boolean);
}

function inputFor(p: SegmentProperty | undefined, op: SegmentOperator | undefined): SegmentValueInput {
  return op?.input ?? p?.input ?? "text";
}

export interface UseSegmentEstimateOptions {
  root: SegmentGroup;
  estimate: (root: SegmentGroup, context: SegmentEstimateContext) => SegmentEstimate;
  context: SegmentEstimateContext;
  delay?: number;
}

export function useSegmentEstimate({ root, estimate, context, delay = 380 }: UseSegmentEstimateOptions) {
  const [result, setResult] = useState(() => estimate(root, context));
  const [estimating, setEstimating] = useState(false);
  const latest = useRef({ estimate, context });
  useEffect(() => {
    latest.current = { estimate, context };
  });
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setEstimating(true);
    const t = window.setTimeout(() => {
      setResult(latest.current.estimate(root, latest.current.context));
      setEstimating(false);
    }, delay);
    return () => window.clearTimeout(t);
  }, [root, delay]);
  return { estimate: result, estimating };
}

export interface UseSegmentSaveOptions {
  initialSaved: SavedSegment[];
  initialActiveId: string | null;
  onSave?: (segment: Segment) => void | Promise<void>;
  minLoading?: number;
  successFor?: number;
}

export function useSegmentSave({
  initialSaved,
  initialActiveId,
  onSave,
  minLoading = 700,
  successFor = 1600,
}: UseSegmentSaveOptions) {
  const [saved, setSaved] = useState(initialSaved);
  const [activeId, setActiveId] = useState(initialActiveId);
  const [state, setState] = useState<SegmentSaveState>("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const save = async (segment: Segment) => {
    if (state === "loading") return;
    window.clearTimeout(timer.current);
    setState("loading");
    const started = Date.now();
    try {
      await onSave?.(segment);
      await new Promise((r) => setTimeout(r, Math.max(0, minLoading - (Date.now() - started))));
      const existing = saved.find((s) => s.id === activeId);
      if (existing && existing.segment.name === segment.name) {
        setSaved((list) => list.map((s) => (s.id === existing.id ? { ...s, segment } : s)));
      } else {
        const id = nextId("saved");
        setSaved((list) => [...list, { id, segment }]);
        setActiveId(id);
      }
      setState("success");
    } catch {
      setState("error");
    }
    timer.current = window.setTimeout(() => setState("idle"), successFor);
  };

  return { saved, activeId, setActiveId, saveState: state, save };
}

/* ----------------------------- Pieces ----------------------------- */

export interface AudienceDeltaProps {
  count: number;
  format: (value: number) => string;
  duration?: number;
}

export function AudienceDelta({ count, format, duration = 2400 }: AudienceDeltaProps) {
  const reduce = useReducedMotion();
  const prev = useRef(count);
  const [delta, setDelta] = useState<{ value: number; key: number } | null>(null);
  useEffect(() => {
    const d = count - prev.current;
    prev.current = count;
    if (d === 0) return;
    setDelta((x) => ({ value: d, key: (x?.key ?? 0) + 1 }));
    const t = window.setTimeout(() => setDelta(null), duration);
    return () => window.clearTimeout(t);
  }, [count, duration]);
  return (
    <AnimatePresence mode="popLayout">
      {delta && (
        <motion.span
          key={delta.key}
          className={cn(
            "inline-flex rounded-full px-1.5 py-0.5 font-medium text-[11px] tabular-nums",
            delta.value > 0
              ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
              : "bg-rose-500/12 text-rose-600 dark:text-rose-400",
          )}
          initial={{ opacity: 0, y: reduce ? 0 : 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : -4, transition: { duration: 0.15 } }}
          transition={SPRING_SWAP}
        >
          {`${delta.value > 0 ? "+" : "−"}${format(Math.abs(delta.value))}`}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

export interface JoinChipProps {
  join: SegmentJoin;
  labels: Record<SegmentJoin, string>;
  hint: string;
  onToggle: () => void;
  className?: string;
}

export function JoinChip({ join, labels, hint, onToggle, className }: JoinChipProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${labels[join]}. ${hint}`}
      title={hint}
      className={cn(
        "relative inline-flex h-5 min-w-9 items-center justify-center overflow-hidden rounded-md px-1.5 font-semibold text-[10px] tracking-wide outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
        join === "and"
          ? "bg-sky-500/12 text-sky-700 dark:text-sky-300"
          : "bg-amber-500/14 text-amber-700 dark:text-amber-300",
        className,
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={join}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={SPRING_SWAP}
        >
          {labels[join]}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

const fieldClass =
  "h-8 rounded-lg border border-border bg-background px-2.5 text-foreground text-sm outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring";

function SelectField({
  value,
  onChange,
  label,
  options,
  placeholder,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  options: { value: string; label: string }[];
  placeholder?: string;
  className?: string;
}) {
  return (
    <span className={cn("relative inline-flex", className)}>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(fieldClass, "w-full cursor-pointer appearance-none pr-7")}
      >
        {placeholder && !value && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
    </span>
  );
}

export interface RuleValueFieldProps {
  input: SegmentValueInput;
  value: string;
  onChange: (value: string) => void;
  options?: SegmentOption[];
  placeholder?: string;
  unit?: string;
  label: string;
  choose: string;
}

export function RuleValueField({ input, value, onChange, options = [], placeholder, unit, label, choose }: RuleValueFieldProps) {
  if (input === "option") {
    return (
      <SelectField
        className="min-w-32 flex-1"
        value={value}
        onChange={onChange}
        label={label}
        options={options}
        placeholder={choose}
      />
    );
  }
  return (
    <span className="relative inline-flex min-w-28 flex-1">
      <input
        aria-label={label}
        type={input === "number" ? "number" : "text"}
        inputMode={input === "number" ? "numeric" : undefined}
        min={input === "number" ? 0 : undefined}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn(fieldClass, "w-full tabular-nums", unit && "pr-16")}
      />
      {unit && (
        <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground text-xs">
          {unit}
        </span>
      )}
    </span>
  );
}

export interface RuleRowProps {
  rule: SegmentRule;
  properties: SegmentProperty[];
  operators: SegmentOperator[];
  onPropertyChange: (propertyId: string) => void;
  onOperatorChange: (operatorId: string) => void;
  onValueChange: (value: string) => void;
  onRemove: () => void;
  labels: SegmentBuilderLabels;
}

export function RuleRow({
  rule,
  properties,
  operators,
  onPropertyChange,
  onOperatorChange,
  onValueChange,
  onRemove,
  labels,
}: RuleRowProps) {
  const prop = properties.find((p) => p.id === rule.property);
  const ops = (prop?.operators ?? []).flatMap((id) => operators.filter((o) => o.id === id));
  const op = operators.find((o) => o.id === rule.operator);
  const Icon = prop?.icon;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="relative inline-flex">
        {Icon && (
          <Icon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        )}
        <SelectField
          className={cn("min-w-32", Icon && "[&_select]:pl-7")}
          value={rule.property}
          onChange={onPropertyChange}
          label={labels.property}
          options={properties.map((p) => ({ value: p.id, label: p.label }))}
        />
      </span>
      <SelectField
        className="min-w-24"
        value={rule.operator}
        onChange={onOperatorChange}
        label={labels.operator}
        options={ops.map((o) => ({ value: o.id, label: o.label }))}
      />
      <RuleValueField
        input={inputFor(prop, op)}
        value={rule.value}
        onChange={onValueChange}
        options={prop?.options}
        placeholder={prop?.placeholder}
        unit={op?.unit ?? prop?.unit}
        label={labels.value}
        choose={labels.choose}
      />
      <button
        type="button"
        onClick={onRemove}
        aria-label={labels.removeRule}
        title={labels.removeRule}
        className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}

export interface RuleGroupProps {
  group: SegmentGroup;
  depth?: number;
  properties: SegmentProperty[];
  operators: SegmentOperator[];
  actions: RuleGroupActions;
  cascade: boolean;
  allowGroups: boolean;
  reduce: boolean;
  labels: SegmentBuilderLabels;
}

export function RuleGroup({
  group,
  depth = 0,
  properties,
  operators,
  actions,
  cascade,
  allowGroups,
  reduce,
  labels,
}: RuleGroupProps) {
  const joinLabels = { and: labels.and, or: labels.or };
  const items = [
    ...group.rules.map((r) => ({ kind: "rule" as const, id: r.id, rule: r })),
    ...group.groups.map((g) => ({ kind: "group" as const, id: g.id, group: g })),
  ];
  const enter = (i: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 6, scale: reduce ? 1 : 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, scale: reduce ? 1 : 0.97, transition: { duration: 0.14 } },
    transition: { ...SPRING_LAYOUT, delay: cascade ? i * 0.05 : 0 },
  });
  return (
    <div className={cn(depth > 0 && "rounded-xl border border-border border-dashed bg-muted/40 p-3")}>
      <ul aria-label={depth === 0 ? labels.rules : undefined} className="space-y-2">
        <AnimatePresence initial={cascade} mode="popLayout">
          {items.length === 0 && (
            <motion.li key="empty" className="py-3 text-center text-muted-foreground text-sm" {...enter(0)}>
              {labels.empty}
            </motion.li>
          )}
          {items.map((it, i) => (
            <motion.li key={it.id} layout={!reduce} className="flex items-start gap-2" {...enter(i)}>
              <span className="flex h-8 w-11 shrink-0 items-center">
                {i === 0 ? (
                  <span className="pl-1 text-muted-foreground text-xs">{depth === 0 ? "Where" : "If"}</span>
                ) : (
                  <JoinChip
                    join={group.join}
                    labels={joinLabels}
                    hint={labels.toggleJoin}
                    onToggle={() => actions.toggleJoin(group.id)}
                  />
                )}
              </span>
              <div className="min-w-0 flex-1">
                {it.kind === "rule" ? (
                  <RuleRow
                    rule={it.rule}
                    properties={properties}
                    operators={operators}
                    onPropertyChange={(p) => actions.setProperty(group.id, it.rule.id, p)}
                    onOperatorChange={(o) => actions.setOperator(group.id, it.rule.id, o)}
                    onValueChange={(v) => actions.setValue(group.id, it.rule.id, v)}
                    onRemove={() => actions.removeRule(group.id, it.rule.id)}
                    labels={labels}
                  />
                ) : (
                  <div className="relative">
                    <RuleGroup
                      group={it.group}
                      depth={depth + 1}
                      properties={properties}
                      operators={operators}
                      actions={actions}
                      cascade={cascade}
                      allowGroups={false}
                      reduce={reduce}
                      labels={labels}
                    />
                    <button
                      type="button"
                      onClick={() => actions.removeGroup(it.group.id)}
                      aria-label={labels.removeGroup}
                      title={labels.removeGroup}
                      className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X className="size-3" aria-hidden />
                    </button>
                  </div>
                )}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <div className="mt-3 flex gap-2 pl-13">
        <button
          type="button"
          onClick={() => actions.addRule(group.id)}
          className="inline-flex h-7 items-center gap-1 rounded-lg px-2 font-medium text-muted-foreground text-xs outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Plus className="size-3.5" aria-hidden />
          {labels.addRule}
        </button>
        {depth === 0 && allowGroups && (
          <button
            type="button"
            onClick={actions.addGroup}
            className="inline-flex h-7 items-center gap-1 rounded-lg px-2 font-medium text-muted-foreground text-xs outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Layers className="size-3.5" aria-hidden />
            {labels.addGroup}
          </button>
        )}
      </div>
    </div>
  );
}

export interface SavedSegmentsProps {
  saved: SavedSegment[];
  activeId: string | null;
  onLoad: (saved: SavedSegment) => void;
  label: string;
  reduce: boolean;
}

export function SavedSegments({ saved, activeId, onLoad, label, reduce }: SavedSegmentsProps) {
  const id = useId();
  return (
    <div>
      <p className="mb-2 text-muted-foreground text-xs">{label}</p>
      <ul aria-label={label} className="flex flex-wrap gap-1.5">
        <AnimatePresence initial={false}>
          {saved.map((s) => {
            const on = s.id === activeId;
            return (
              <motion.li
                key={s.id}
                layout={!reduce}
                initial={{ opacity: 0, scale: reduce ? 1 : 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={SPRING_SWAP}
              >
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => onLoad(s)}
                  className={cn(
                    "relative rounded-full border px-3 py-1 font-medium text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                    on
                      ? "border-transparent text-primary-foreground"
                      : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {on && (
                    <motion.span
                      layoutId={`${id}-chip`}
                      className="absolute inset-0 rounded-full bg-primary"
                      transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                    />
                  )}
                  <span className="relative">{s.segment.name}</span>
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}

export interface SegmentHeaderProps {
  name: string;
  onNameChange: (name: string) => void;
  count: number;
  total: number;
  estimating: boolean;
  formatNumber: (value: number) => string;
  labels: SegmentBuilderLabels;
}

export function SegmentHeader({ name, onNameChange, count, total, estimating, formatNumber, labels }: SegmentHeaderProps) {
  const share = total ? (count / total) * 100 : 0;
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <input
        aria-label={labels.name}
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        className="-mx-1.5 min-w-0 flex-1 rounded-md bg-transparent px-1.5 py-0.5 font-semibold text-foreground text-lg outline-none transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      />
      <div className={cn("text-right transition-opacity", estimating && "opacity-60")} aria-live="polite">
        <div className="flex items-center justify-end gap-2">
          <AudienceDelta count={count} format={formatNumber} />
          <span className="font-semibold text-2xl text-foreground tracking-tight">
            <NumberTicker value={count} format={formatNumber} startOnView={false} />
          </span>
          <span className="text-muted-foreground text-sm">{labels.users}</span>
        </div>
        <p className="text-muted-foreground text-xs tabular-nums">
          {estimating ? labels.estimating : `${share.toFixed(1)}% ${labels.ofAll}`}
        </p>
      </div>
    </div>
  );
}

export interface SegmentTrendChartProps {
  values: number[];
  colorClassName?: string;
  label: string;
  className?: string;
}

const TW = 280;
const TH = 72;

export function SegmentTrendChart({ values, colorClassName = "text-sky-500", label, className }: SegmentTrendChartProps) {
  const reduce = useReducedMotion();
  const gradId = useId();
  const max = Math.max(1, ...values) * 1.1;
  const pts = values.map((v, i) => [
    values.length > 1 ? (i / (values.length - 1)) * TW : TW / 2,
    TH - (v / max) * (TH - 4),
  ]);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x?.toFixed(2)} ${y?.toFixed(2)}`).join(" ");
  const area = `${line} L${TW} ${TH} L0 ${TH} Z`;
  const t = reduce ? { duration: 0.2 } : { duration: 0.6, ease: EASE_OUT };
  return (
    <svg
      viewBox={`0 0 ${TW} ${TH}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
      className={cn("h-20 w-full overflow-visible", colorClassName, className)}
    >
      <defs>
        <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity={0.25} />
          <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
        </linearGradient>
      </defs>
      <motion.path initial={false} animate={{ d: area }} transition={t} fill={`url(#${gradId})`} />
      <motion.path
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ d: line, pathLength: 1 }}
        transition={t}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export interface SegmentPreviewProps {
  estimate: SegmentEstimate;
  breakdownSeries: ChartSeries[];
  trendColorClassName?: string;
  estimating: boolean;
  formatNumber: (value: number) => string;
  labels: SegmentBuilderLabels;
}

export function SegmentPreview({ estimate, breakdownSeries, trendColorClassName, estimating, formatNumber, labels }: SegmentPreviewProps) {
  const reduce = useReducedMotion();
  const sum = estimate.breakdown.reduce((s, b) => s + b.value, 0) || 1;
  return (
    <div className={cn("grid gap-5 transition-opacity sm:grid-cols-2", estimating && "opacity-60")}>
      <div>
        <p className="mb-2 font-medium text-muted-foreground text-xs">{labels.trend}</p>
        <SegmentTrendChart values={estimate.daily} colorClassName={trendColorClassName} label={labels.trend} />
      </div>
      <div>
        <p className="mb-2 font-medium text-muted-foreground text-xs">{labels.breakdown}</p>
        <div className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-muted">
          {breakdownSeries.map((s) => {
            const v = estimate.breakdown.find((b) => b.id === s.id)?.value ?? 0;
            return (
              <motion.span
                key={s.id}
                className={cn("h-full rounded-full", s.color)}
                initial={false}
                animate={{ flexGrow: v / sum, opacity: v > 0 ? 1 : 0 }}
                style={{ flexBasis: 0 }}
                transition={reduce ? { duration: 0.2 } : SPRING_LAYOUT}
              />
            );
          })}
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
          {breakdownSeries.map((s) => {
            const v = estimate.breakdown.find((b) => b.id === s.id)?.value ?? 0;
            return (
              <li key={s.id} className="flex items-center gap-2 text-xs">
                <span className={cn("size-2 rounded-full", s.color)} />
                <span className="text-muted-foreground">{s.label}</span>
                <span className="ml-auto font-medium text-foreground tabular-nums">{formatNumber(v)}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export interface SegmentFooterProps {
  summary: string;
  saveState: SegmentSaveState;
  onSave: () => void;
  onReset: () => void;
  labels: SegmentBuilderLabels;
}

export function SegmentFooter({ summary, saveState, onSave, onReset, labels }: SegmentFooterProps) {
  const text =
    saveState === "loading" ? labels.saving : saveState === "success" ? labels.savedDone : labels.save;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-border border-t pt-4">
      <p className="text-muted-foreground text-xs">{summary}</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 font-medium text-muted-foreground text-sm outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          {labels.reset}
        </button>
        <motion.button
          type="button"
          onClick={onSave}
          disabled={saveState === "loading"}
          aria-live="polite"
          whileTap={{ scale: 0.97 }}
          className={cn(
            "inline-flex h-8 min-w-28 items-center justify-center gap-1.5 rounded-full px-3.5 font-medium text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-blue-500/50 disabled:cursor-wait",
            saveState === "error" ? "bg-rose-600 text-white" : "bg-blue-600 text-white hover:bg-blue-500",
          )}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={saveState}
              className="inline-flex items-center gap-1.5"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={SPRING_SWAP}
            >
              {saveState === "loading" && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
              {saveState === "success" && <Check className="size-3.5" aria-hidden />}
              {text}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}

/* ----------------------------- Root ----------------------------- */

export interface SegmentBuilderProps {
  defaultSegment?: Segment;
  properties?: SegmentProperty[];
  operators?: SegmentOperator[];
  savedSegments?: SavedSegment[];
  estimate?: (root: SegmentGroup, context: SegmentEstimateContext) => SegmentEstimate;
  estimateDelay?: number;
  breakdownSeries?: ChartSeries[];
  trendColorClassName?: string;
  allowGroups?: boolean;
  onChange?: (segment: Segment) => void;
  onSave?: (segment: Segment) => void | Promise<void>;
  formatNumber?: (value: number) => string;
  formatSummary?: (info: SegmentSummaryInfo) => string;
  labels?: Partial<SegmentBuilderLabels>;
  className?: string;
}

function countRules(g: SegmentGroup): number {
  return g.rules.length + g.groups.reduce((s, c) => s + countRules(c), 0);
}

const defaultFormatNumber = (v: number) => Math.round(v).toLocaleString("en-US");
const defaultSummary = ({ rules, groups, join }: SegmentSummaryInfo) =>
  `${rules} ${rules === 1 ? "rule" : "rules"}${groups ? ` · ${groups} ${groups === 1 ? "group" : "groups"}` : ""} · matches ${join === "and" ? "all" : "any"}`;

export function SegmentBuilder({
  defaultSegment = DEFAULT_SEGMENT,
  properties = DEFAULT_SEGMENT_PROPERTIES,
  operators = DEFAULT_SEGMENT_OPERATORS,
  savedSegments = DEFAULT_SAVED_SEGMENTS,
  estimate = sampleSegmentEstimate,
  estimateDelay = 380,
  breakdownSeries = DEFAULT_BREAKDOWN_SERIES,
  trendColorClassName = "text-sky-500",
  allowGroups = true,
  onChange,
  onSave,
  formatNumber = defaultFormatNumber,
  formatSummary = defaultSummary,
  labels: labelsProp,
  className,
}: SegmentBuilderProps) {
  const reduce = useReducedMotion() ?? false;
  const labels = { ...DEFAULT_SEGMENT_LABELS, ...labelsProp };
  const { segment, actions, load, setName, reset, cascadeKey } = useSegmentState({
    initial: defaultSegment,
    properties,
    operators,
    onChange,
  });
  const context = useMemo(
    () => ({ properties, breakdownIds: breakdownSeries.map((s) => s.id) }),
    [properties, breakdownSeries],
  );
  const { estimate: est, estimating } = useSegmentEstimate({
    root: segment.root,
    estimate,
    context,
    delay: estimateDelay,
  });
  const initialActive = savedSegments.find((s) => s.segment === defaultSegment)?.id ?? null;
  const { saved, activeId, setActiveId, saveState, save } = useSegmentSave({
    initialSaved: savedSegments,
    initialActiveId: initialActive,
    onSave,
  });

  const summary = formatSummary({
    rules: countRules(segment.root),
    groups: segment.root.groups.length,
    join: segment.root.join,
  });

  return (
    <div
      className={cn(
        "flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm",
        className,
      )}
    >
      <div className="space-y-4 p-5">
        {saved.length > 0 && (
          <SavedSegments
            saved={saved}
            activeId={activeId}
            onLoad={(s) => {
              setActiveId(s.id);
              load(s.segment);
            }}
            label={labels.saved}
            reduce={reduce}
          />
        )}
        <SegmentHeader
          name={segment.name}
          onNameChange={setName}
          count={est.count}
          total={est.total}
          estimating={estimating}
          formatNumber={formatNumber}
          labels={labels}
        />
        <RuleGroup
          key={cascadeKey}
          group={segment.root}
          properties={properties}
          operators={operators}
          actions={actions}
          cascade={cascadeKey > 0}
          allowGroups={allowGroups}
          reduce={reduce}
          labels={labels}
        />
      </div>
      <div className="border-border border-t bg-muted/20 p-5">
        <SegmentPreview
          estimate={est}
          breakdownSeries={breakdownSeries}
          trendColorClassName={trendColorClassName}
          estimating={estimating}
          formatNumber={formatNumber}
          labels={labels}
        />
      </div>
      <div className="px-5 pb-5">
        <SegmentFooter
          summary={summary}
          saveState={saveState}
          onSave={() => void save(segment)}
          onReset={() => {
            setActiveId(initialActive);
            reset();
          }}
          labels={labels}
        />
      </div>
    </div>
  );
}
