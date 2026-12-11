"use client";

import { motion, useReducedMotion } from "motion/react";
import { Download, Trophy, TrendingDown, TrendingUp } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Card, CardHeader, PageContainer, PageHeader } from "@/components/shell/page-header";
import { MONTHLY_REVENUE, REPS, STAGES, WIN_LOSS, getCompany, getRep, getStage } from "@/features/crm/data";
import { scoreDeal, weightedValue } from "@/features/crm/insights";
import { useCrm } from "@/features/crm/store";
import type { Deal, MonthRevenue } from "@/features/crm/types";
import { EASE_OUT } from "@/lib/ease";
import { formatMoney, formatMoneyFull, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

type Range = "quarter" | "year";

/** Revenue booked earlier in the quarter, before the deals in this workspace. */
const BOOKED_BEFORE: Record<string, number> = { maya: 186_000, jonah: 142_000, priya: 251_000, sam: 97_000 };

function wonValue(deals: Deal[]) {
  return deals.filter((deal) => deal.stage === "won").reduce((sum, deal) => sum + deal.value, 0);
}

function exportCsv(deals: Deal[]) {
  const header = ["Deal", "Company", "Stage", "Value", "Weighted", "Health", "Owner", "Close in (days)"];
  const escapeCsvCell = (value: string | number) => {
    const text = String(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const rows = deals.map((deal) => [
    deal.name,
    getCompany(deal.companyId).name,
    getStage(deal.stage).label,
    deal.value,
    Math.round(weightedValue(deal)),
    scoreDeal(deal).score,
    getRep(deal.ownerId).name,
    deal.closeInDays,
  ]);
  const csv = [header, ...rows].map((row) => row.map(escapeCsvCell).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "harbor-pipeline.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function ReportsView() {
  const { data, notify } = useCrm();
  const [range, setRange] = useState<Range>("year");
  // The current month reflects deals closed in this workspace, so moving a deal to Won updates the chart.
  const liveWon = wonValue(data.deals);
  const months = MONTHLY_REVENUE.map((month, index) => (index === MONTHLY_REVENUE.length - 1 ? { ...month, won: liveWon } : month));
  const shown = range === "year" ? months : months.slice(-3);
  const revenue = shown.reduce((sum, month) => sum + month.won, 0);
  const target = shown.reduce((sum, month) => sum + month.target, 0);
  const winRate = WIN_LOSS.won / (WIN_LOSS.won + WIN_LOSS.lost);
  const avgDeal = data.deals.reduce((sum, deal) => sum + deal.value, 0) / Math.max(1, data.deals.length);

  const kpis = [
    { label: range === "year" ? "Revenue this year" : "Revenue this quarter", value: formatMoney(revenue), delta: revenue / target - 1, note: `vs ${formatMoney(target)} target` },
    { label: "Win rate", value: formatPercent(winRate), delta: 0.04, note: "vs last year" },
    { label: "Average deal size", value: formatMoney(avgDeal), delta: 0.12, note: "vs last year" },
    { label: "Sales cycle", value: "34 days", delta: -0.08, note: "Faster than last year", invert: true },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Reports"
        description="Revenue, forecast and team performance — calculated from the live pipeline."
        actions={
          <>
            <Segmented<Range>
              id="report-range"
              label="Report range"
              value={range}
              onChange={setRange}
              options={[
                { value: "quarter", label: "Quarter" },
                { value: "year", label: "Year" },
              ]}
            />
            <Button
              onClick={() => {
                exportCsv(data.deals);
                notify("Pipeline exported as CSV.");
              }}
            >
              <Download className="size-4" />
              Export CSV
            </Button>
          </>
        }
      />

      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const good = kpi.invert ? kpi.delta < 0 : kpi.delta >= 0;
          const Trend = kpi.delta >= 0 ? TrendingUp : TrendingDown;
          return (
            <div key={kpi.label} className="rounded-2xl border border-line bg-surface px-4 py-3.5 shadow-card">
              <dt className="text-[12.5px] text-ink-subtle">{kpi.label}</dt>
              <dd className="mt-1 text-[22px] font-semibold tabular tracking-[-0.03em] text-ink">{kpi.value}</dd>
              <dd className="mt-0.5 flex items-center gap-1.5 text-[12px] text-ink-subtle">
                <span className={cn("inline-flex items-center gap-0.5 font-medium", good ? "text-good" : "text-risk")}>
                  <Trend className="size-3.5" />
                  {kpi.delta > 0 ? "+" : ""}
                  {formatPercent(kpi.delta)}
                </span>
                {kpi.note}
              </dd>
            </div>
          );
        })}
      </dl>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader
            title="Revenue by month"
            description="Closed won against target"
            actions={
              <span className="flex items-center gap-3 text-[12px] text-ink-subtle">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-sm bg-accent" />
                  Won
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-0 w-3 border-t-2 border-dashed border-ink-subtle" />
                  Target
                </span>
              </span>
            }
          />
          <RevenueChart key={range} months={shown} />
        </Card>
        <ForecastCard deals={data.deals} quarterWon={months.slice(-3).reduce((sum, month) => sum + month.won, 0)} quarterTarget={months.slice(-3).reduce((sum, month) => sum + month.target, 0)} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <FunnelCard deals={data.deals} />
        <WinLossCard />
        <LeaderboardCard deals={data.deals} />
      </div>
    </PageContainer>
  );
}

function RevenueChart({ months }: { months: MonthRevenue[] }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const width = 640;
  const height = 240;
  const pad = { top: 16, right: 12, bottom: 28, left: 44 };
  const max = Math.ceil(Math.max(...months.flatMap((month) => [month.won, month.target])) / 50_000) * 50_000;
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const slot = plotW / months.length;
  const barW = Math.min(36, slot * 0.56);
  const y = (value: number) => pad.top + plotH - (value / max) * plotH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ratio * max);
  const targetPath = months.map((month, index) => `${index === 0 ? "M" : "L"}${pad.left + slot * index + slot / 2},${y(month.target)}`).join(" ");
  const active = hover === null ? null : months[hover];

  return (
    <div className="relative px-3 pb-3 pt-2">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Monthly closed-won revenue against target">
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} stroke="var(--color-line)" strokeDasharray={tick === 0 ? undefined : "2 4"} />
            <text x={pad.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" fontSize="10.5" fill="var(--color-ink-subtle)">
              {formatMoney(tick)}
            </text>
          </g>
        ))}
        {months.map((month, index) => {
          const x = pad.left + slot * index + (slot - barW) / 2;
          const hit = month.won >= month.target;
          return (
            // biome-ignore lint/a11y/noStaticElementInteractions: SVG chart hover hit area
            <g key={month.month} onMouseEnter={() => setHover(index)} onMouseLeave={() => setHover(null)}>
              <rect x={pad.left + slot * index} y={pad.top} width={slot} height={plotH} fill="transparent" />
              <motion.rect
                x={x}
                y={y(month.won)}
                width={barW}
                height={Math.max(0, pad.top + plotH - y(month.won))}
                rx={5}
                fill={hit ? "var(--color-accent)" : "color-mix(in srgb, var(--color-accent) 45%, white)"}
                opacity={hover === null || hover === index ? 1 : 0.45}
                style={{ transformBox: "fill-box", transformOrigin: "bottom" }}
                initial={reduce ? false : { scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: reduce ? 0 : index * 0.035, duration: 0.6, ease: EASE_OUT }}
              />
              <text x={pad.left + slot * index + slot / 2} y={height - 8} textAnchor="middle" fontSize="11" fill={hover === index ? "var(--color-ink)" : "var(--color-ink-subtle)"}>
                {month.month}
              </text>
            </g>
          );
        })}
        <motion.path
          d={targetPath}
          fill="none"
          stroke="var(--color-ink-subtle)"
          strokeWidth={1.75}
          strokeDasharray="5 5"
          strokeLinecap="round"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          pointerEvents="none"
        />
      </svg>
      {active && hover !== null ? (
        <div
          className="pointer-events-none absolute top-2 z-10 w-40 -translate-x-1/2 rounded-xl border border-line bg-surface px-3 py-2 text-[12px] shadow-raised"
          style={{ left: `${Math.min(84, Math.max(16, ((pad.left + slot * hover + slot / 2) / width) * 100))}%` }}
        >
          <p className="font-semibold text-ink">{active.month} 2026</p>
          <p className="mt-1 flex justify-between text-ink-muted">
            Won <span className="font-medium tabular text-ink">{formatMoneyFull(active.won)}</span>
          </p>
          <p className="flex justify-between text-ink-muted">
            Target <span className="tabular">{formatMoneyFull(active.target)}</span>
          </p>
          <p className={cn("mt-1 font-medium", active.won >= active.target ? "text-good" : "text-warn")}>
            {formatPercent(active.won / active.target)} of target
          </p>
        </div>
      ) : null}
      <table className="sr-only">
        <caption>Monthly revenue</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Won</th>
            <th scope="col">Target</th>
          </tr>
        </thead>
        <tbody>
          {months.map((month) => (
            <tr key={month.month}>
              <th scope="row">{month.month}</th>
              <td>{formatMoneyFull(month.won)}</td>
              <td>{formatMoneyFull(month.target)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ForecastCard({ deals, quarterWon, quarterTarget }: { deals: Deal[]; quarterWon: number; quarterTarget: number }) {
  const reduce = useReducedMotion();
  const sum = (stage: Deal["stage"]) => deals.filter((deal) => deal.stage === stage).reduce((total, deal) => total + deal.value, 0);
  const commit = sum("negotiation");
  const best = sum("proposal");
  const pipeline = deals.filter((deal) => deal.stage === "lead" || deal.stage === "qualified").reduce((total, deal) => total + weightedValue(deal), 0);
  const segments = [
    { label: "Closed won", value: quarterWon, color: "var(--color-good)" },
    { label: "Commit", value: commit, color: "var(--color-accent)" },
    { label: "Best case", value: best, color: "color-mix(in srgb, var(--color-accent) 40%, white)" },
    { label: "Weighted early pipeline", value: pipeline, color: "var(--color-line-strong)" },
  ];
  const scale = Math.max(quarterTarget * 1.15, segments.reduce((total, segment) => total + segment.value, 0));
  const projected = quarterWon + commit;
  let offset = 0;

  return (
    <Card className="flex flex-col">
      <CardHeader title="Quarter forecast" description="Won, commit and best case against the team target" />
      <div className="px-5 pb-5 pt-4">
        <p className="text-[28px] font-semibold tabular tracking-[-0.03em] text-ink">{formatMoney(projected)}</p>
        <p className="text-[12.5px] text-ink-subtle">
          Projected with commit · <span className={projected >= quarterTarget ? "text-good" : "text-warn"}>{formatPercent(projected / quarterTarget)} of {formatMoney(quarterTarget)}</span>
        </p>
        <div className="relative mt-5">
          <div className="flex h-4 overflow-hidden rounded-full bg-ink/[0.05]">
            {segments.map((segment, index) => {
              const width = (segment.value / scale) * 100;
              const left = offset;
              offset += width;
              return (
                <motion.span
                  key={segment.label}
                  className="h-full origin-left"
                  style={{ width: `${width}%`, background: segment.color, marginLeft: index === 0 ? 0 : 2 }}
                  initial={reduce ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: reduce ? 0 : 0.1 + left / 400, duration: 0.5, ease: EASE_OUT }}
                  title={`${segment.label}: ${formatMoney(segment.value)}`}
                />
              );
            })}
          </div>
          <span
            className="absolute -top-1.5 h-7 w-0.5 rounded-full bg-ink"
            style={{ left: `${(quarterTarget / scale) * 100}%` }}
            aria-hidden="true"
          />
          <span className="absolute -top-6 -translate-x-1/2 text-[11px] font-medium text-ink" style={{ left: `${(quarterTarget / scale) * 100}%` }}>
            Target
          </span>
        </div>
        <ul className="mt-5 flex flex-col gap-2.5">
          {segments.map((segment) => (
            <li key={segment.label} className="flex items-center gap-2.5 text-[13px]">
              <span className="size-2.5 rounded-sm" style={{ background: segment.color }} aria-hidden="true" />
              <span className="text-ink-muted">{segment.label}</span>
              <span className="ml-auto font-medium tabular text-ink">{formatMoney(segment.value)}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

function FunnelCard({ deals }: { deals: Deal[] }) {
  const reduce = useReducedMotion();
  // A deal has "reached" every stage up to and including its current one.
  const reached = STAGES.map((stage, index) => ({
    stage,
    count: deals.filter((deal) => STAGES.findIndex((entry) => entry.id === deal.stage) >= index).length,
  }));
  const top = reached[0]?.count || 1;
  return (
    <Card>
      <CardHeader title="Stage conversion" description="Deals reaching each stage" />
      <ol className="flex flex-col gap-1 px-5 pb-5 pt-4">
        {reached.map(({ stage, count }, index) => {
          const previous = reached[index - 1]?.count;
          const width = Math.max(14, (count / top) * 100);
          return (
            <li key={stage.id}>
              {previous !== undefined ? (
                <p className="py-0.5 text-center text-[11px] text-ink-subtle">↓ {previous ? formatPercent(count / previous) : "—"} convert</p>
              ) : null}
              <div className="flex items-center gap-3">
                <span className="w-20 shrink-0 text-[12.5px] text-ink-muted">{stage.label}</span>
                <div className="flex flex-1 justify-center">
                  <motion.div
                    className="flex h-8 items-center justify-center rounded-lg text-[12.5px] font-semibold text-white"
                    style={{ width: `${width}%`, background: stage.color }}
                    initial={reduce ? false : { scaleX: 0.2, opacity: 0 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    transition={{ delay: reduce ? 0 : index * 0.06, duration: 0.45, ease: EASE_OUT }}
                  >
                    {count}
                  </motion.div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

function WinLossCard() {
  const reduce = useReducedMotion();
  const total = WIN_LOSS.won + WIN_LOSS.lost;
  const rate = WIN_LOSS.won / total;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const maxReason = Math.max(...WIN_LOSS.reasons.map((reason) => reason.count));
  return (
    <Card>
      <CardHeader title="Win / loss" description={`${total} closed deals this year`} />
      <div className="flex items-center gap-5 px-5 pt-4">
        <div className="relative size-[132px] shrink-0">
          <svg viewBox="0 0 132 132" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="66" cy="66" r={radius} fill="none" stroke="var(--color-risk-soft)" strokeWidth="14" />
            <motion.circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke="var(--color-good)"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={reduce ? false : { strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: circumference * (1 - rate) }}
              transition={{ duration: 0.9, ease: EASE_OUT }}
            />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <p className="text-[22px] font-semibold tabular tracking-[-0.03em] text-ink">{formatPercent(rate)}</p>
              <p className="text-[11px] text-ink-subtle">win rate</p>
            </div>
          </div>
        </div>
        <dl className="flex flex-col gap-2 text-[13px]">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-sm bg-good" />
            <dt className="text-ink-muted">Won</dt>
            <dd className="ml-2 font-semibold tabular text-ink">{WIN_LOSS.won}</dd>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-sm bg-risk-soft ring-1 ring-risk/20" />
            <dt className="text-ink-muted">Lost</dt>
            <dd className="ml-2 font-semibold tabular text-ink">{WIN_LOSS.lost}</dd>
          </div>
        </dl>
      </div>
      <div className="px-5 pb-5 pt-5">
        <p className="mb-2 text-[12px] font-medium text-ink-subtle">Top loss reasons</p>
        <ul className="flex flex-col gap-2">
          {WIN_LOSS.reasons.map((reason, index) => (
            <li key={reason.label} className="text-[12.5px]">
              <div className="flex justify-between text-ink-muted">
                {reason.label}
                <span className="tabular text-ink">{reason.count}</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink/[0.05]">
                <motion.div
                  className="h-full origin-left rounded-full bg-risk/70"
                  style={{ width: `${(reason.count / maxReason) * 100}%` }}
                  initial={reduce ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: reduce ? 0 : 0.2 + index * 0.05, duration: 0.5, ease: EASE_OUT }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

function LeaderboardCard({ deals }: { deals: Deal[] }) {
  const reduce = useReducedMotion();
  const rows = REPS.map((rep) => {
    const booked = (BOOKED_BEFORE[rep.id] ?? 0) + wonValue(deals.filter((deal) => deal.ownerId === rep.id));
    const pipeline = deals.filter((deal) => deal.ownerId === rep.id && deal.stage !== "won").reduce((sum, deal) => sum + deal.value, 0);
    return { rep, booked, pipeline, attainment: booked / rep.quota };
  }).sort((a, b) => b.attainment - a.attainment);
  return (
    <Card className="lg:col-span-2 xl:col-span-1">
      <CardHeader title="Rep leaderboard" description="Quota attainment this quarter" actions={<Trophy className="size-4 text-warn" aria-hidden="true" />} />
      <ol className="flex flex-col gap-1 px-3 pb-3 pt-3">
        {rows.map((row, index) => (
          <motion.li key={row.rep.id} layout={!reduce} transition={{ duration: 0.3, ease: EASE_OUT }} className="rounded-xl px-2 py-2.5 hover:bg-ink/[0.025]">
            <div className="flex items-center gap-3">
              <span className={cn("w-4 text-center text-[12.5px] font-semibold tabular", index === 0 ? "text-warn" : "text-ink-subtle")}>{index + 1}</span>
              <Avatar name={row.rep.name} color={row.rep.color} size={32} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-medium text-ink">{row.rep.name}</p>
                <p className="truncate text-[12px] text-ink-subtle">
                  {formatMoney(row.booked)} booked · {formatMoney(row.pipeline)} open
                </p>
              </div>
              <span className="text-[13.5px] font-semibold tabular text-ink">{formatPercent(row.attainment)}</span>
            </div>
            <div className="ml-7 mt-2 h-1.5 overflow-hidden rounded-full bg-ink/[0.05]">
              <motion.div
                className="h-full origin-left rounded-full"
                style={{ width: `${Math.min(100, row.attainment * 100)}%`, background: row.rep.color }}
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: reduce ? 0 : 0.15 + index * 0.06, duration: 0.6, ease: EASE_OUT }}
              />
            </div>
          </motion.li>
        ))}
      </ol>
    </Card>
  );
}
