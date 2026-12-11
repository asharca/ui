"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowRightLeft,
  ArrowUpRight,
  Calendar,
  Check,
  CircleCheck,
  ListTodo,
  Mail,
  Phone,
  Plus,
  Sparkles,
  StickyNote,
  TrendingUp,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ComponentType } from "react";
import { Avatar, CompanyMark } from "@/components/ui/avatar";
import { HealthBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScoreRing } from "@/components/ui/score-ring";
import { Segmented } from "@/components/ui/segmented";
import { StreamingText } from "@/components/ui/streaming-text";
import { Card, CardHeader, PageContainer, PageHeader } from "@/components/shell/page-header";
import { buildBriefing } from "@/features/ai/provider";
import { CURRENT_REP_ID, MONTHLY_REVENUE, getCompany, getRep } from "@/features/crm/data";
import { atRiskDeals, pipelineTotals } from "@/features/crm/insights";
import { useCrm } from "@/features/crm/store";
import type { ActivityKind, Task, TaskDue, TaskKind } from "@/features/crm/types";
import { EASE_OUT, SPRING_LAYOUT, SPRING_SWAP } from "@/lib/ease";
import { formatMinutesAgo, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Greeting and date come from the visitor's clock after mount, so static HTML never disagrees with it. */
function useLocalDay() {
  const [day, setDay] = useState<{ greeting: string; date: string } | null>(null);
  useEffect(() => {
    const now = new Date();
    const hour = now.getHours();
    setDay({
      greeting: hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening",
      date: now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }),
    });
  }, []);
  return day;
}

// The briefing streams once per page load; returning to Today shows it settled.
let briefingStreamed = false;

export function TodayView() {
  const { data, settings, ready } = useCrm();
  const day = useLocalDay();
  const me = getRep(CURRENT_REP_ID);
  const totals = pipelineTotals(data.deals);
  const tasksToday = data.tasks.filter((task) => task.due === "today");
  const doneToday = tasksToday.filter((task) => task.done).length;
  const monthTarget = MONTHLY_REVENUE.at(-1)?.target ?? 0;

  const stats = [
    { label: "Open pipeline", value: formatMoney(totals.openValue), note: `${totals.openCount} open deals` },
    { label: "Weighted forecast", value: formatMoney(totals.weighted), note: "Probability-adjusted" },
    { label: "Won this month", value: formatMoney(totals.wonValue), note: `of ${formatMoney(monthTarget)} target` },
    { label: "Today's tasks", value: `${doneToday}/${tasksToday.length}`, note: doneToday === tasksToday.length ? "All clear" : "In progress" },
  ];

  return (
    <PageContainer>
      <PageHeader
        eyebrow={day?.date ?? "Today"}
        title={`${day?.greeting ?? "Welcome back"}, ${me.name.split(" ")[0]}`}
        description="Here's what Harbor pulled together from your pipeline, inbox and calendar."
      />

      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 * index, duration: 0.35, ease: EASE_OUT }}
            className="rounded-2xl border border-line bg-surface px-4 py-3.5 shadow-card"
          >
            <dt className="text-[12.5px] text-ink-subtle">{stat.label}</dt>
            <dd className="mt-1 text-[22px] font-semibold tabular tracking-[-0.03em] text-ink">{stat.value}</dd>
            <dd className="text-[12px] text-ink-subtle">{stat.note}</dd>
          </motion.div>
        ))}
      </dl>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-w-0 flex-col gap-6">
          {settings.dailyBriefing ? <BriefingCard ready={ready} /> : <BriefingOff />}
          <TasksCard />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <RiskCard />
          <ActivityCard />
        </div>
      </div>
    </PageContainer>
  );
}

function BriefingOff() {
  const router = useRouter();
  return (
    <Card className="flex items-center justify-between gap-4 px-5 py-4">
      <p className="text-[13.5px] text-ink-muted">The morning briefing is turned off.</p>
      <Button size="sm" onClick={() => router.push("/settings/")}>
        Turn on
      </Button>
    </Card>
  );
}

const TONE_DOT = { good: "bg-good", warn: "bg-warn", risk: "bg-risk", info: "bg-accent" } as const;

function BriefingCard({ ready }: { ready: boolean }) {
  const { data, openDeal, selectThread, setAssistantOpen, askAssistant } = useCrm();
  const router = useRouter();
  const reduce = useReducedMotion();
  const briefing = buildBriefing(data);
  // Stream only after the saved workspace is restored, so it doesn't stream twice.
  const [stream] = useState(() => !briefingStreamed);
  const [headlineDone, setHeadlineDone] = useState(!stream);

  return (
    <section
      aria-labelledby="briefing-title"
      className="relative overflow-hidden rounded-2xl border border-accent/15 bg-surface shadow-card"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(80%_100%_at_0%_0%,rgb(0_112_243/0.09),transparent_70%)]"
        aria-hidden="true"
      />
      <div className="relative px-5 pb-5 pt-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="briefing-title" className="flex items-center gap-2 text-[13px] font-semibold text-accent-ink">
            <span className="grid size-6 place-items-center rounded-lg bg-accent text-white">
              <Sparkles className="size-3.5" />
            </span>
            Morning briefing
          </h2>
          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[12.5px] font-medium text-ink-muted hover:bg-ink/5 hover:text-ink"
          >
            Ask a follow-up
            <ArrowRight className="size-3.5" />
          </button>
        </div>
        <p className="mt-3 text-[19px] font-medium leading-snug tracking-[-0.02em] text-ink">
          {ready ? (
            <StreamingText
              text={briefing.headline}
              stream={stream}
              speed={28}
              onDone={() => {
                briefingStreamed = true;
                setHeadlineDone(true);
              }}
            />
          ) : (
            <span className="ai-shimmer">Reading your workspace…</span>
          )}
        </p>
        <ul className="mt-4 flex flex-col gap-2">
          {briefing.items.map((item, index) => (
            <motion.li
              key={item.text}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={headlineDone && ready ? { opacity: 1, y: 0 } : undefined}
              transition={{ delay: stream ? 0.08 * index : 0, duration: 0.3, ease: EASE_OUT }}
              className="flex items-start gap-3 rounded-xl border border-line bg-sunken/70 px-3.5 py-3"
            >
              <span className={cn("mt-[7px] size-1.5 shrink-0 rounded-full", TONE_DOT[item.tone])} aria-hidden="true" />
              <p className="min-w-0 flex-1 text-[13.5px] leading-relaxed text-ink">{item.text}</p>
              <div className="flex shrink-0 gap-1">
                {item.threadId ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (item.threadId) selectThread(item.threadId);
                      router.push("/inbox/");
                    }}
                    className="inline-flex h-7 items-center gap-1 rounded-lg bg-surface px-2 text-[12px] font-medium text-ink ring-1 ring-line hover:bg-accent-soft hover:text-accent-ink hover:ring-accent/25"
                  >
                    <Mail className="size-3.5" />
                    Reply
                  </button>
                ) : null}
                {item.dealId ? (
                  <button
                    type="button"
                    onClick={() => item.dealId && openDeal(item.dealId)}
                    className="inline-flex h-7 items-center gap-1 rounded-lg bg-surface px-2 text-[12px] font-medium text-ink ring-1 ring-line hover:bg-accent-soft hover:text-accent-ink hover:ring-accent/25"
                  >
                    Open
                    <ArrowUpRight className="size-3.5" />
                  </button>
                ) : null}
              </div>
            </motion.li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {["Which deals are at risk?", "What should I focus on today?"].map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => askAssistant(prompt)}
              className="inline-flex h-7 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-[12px] text-ink-muted transition-colors hover:border-accent/30 hover:text-accent-ink"
            >
              <Sparkles className="size-3 text-accent" />
              {prompt}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

const TASK_ICON: Record<TaskKind, ComponentType<{ className?: string }>> = {
  call: Phone,
  email: Mail,
  meeting: Calendar,
  todo: ListTodo,
};

function TasksCard() {
  const { data, addTask, notify } = useCrm();
  const [due, setDue] = useState<TaskDue>("today");
  const [title, setTitle] = useState("");
  const tasks = data.tasks.filter((task) => task.due === due);
  const order = { high: 0, medium: 1, low: 2 } as const;
  const sorted = [...tasks].sort((a, b) => Number(a.done) - Number(b.done) || order[a.priority] - order[b.priority]);
  const done = tasks.filter((task) => task.done).length;
  const count = (value: TaskDue) => data.tasks.filter((task) => task.due === value && !task.done).length;

  return (
    <Card>
      <CardHeader
        title="Priority tasks"
        description={tasks.length ? `${done} of ${tasks.length} done` : "Nothing scheduled"}
        actions={
          <Segmented<TaskDue>
            id="task-due"
            label="Task due date"
            value={due}
            onChange={setDue}
            options={[
              { value: "today", label: "Today", count: count("today") },
              { value: "tomorrow", label: "Tomorrow", count: count("tomorrow") },
              { value: "week", label: "This week", count: count("week") },
            ]}
          />
        }
      />
      <div className="mx-5 mt-3 h-1 overflow-hidden rounded-full bg-ink/[0.06]">
        <motion.div
          className="h-full origin-left rounded-full bg-good"
          initial={false}
          animate={{ scaleX: tasks.length ? done / tasks.length : 0 }}
          transition={SPRING_LAYOUT}
        />
      </div>
      <ul className="mt-2 px-2 pb-2">
        <AnimatePresence initial={false}>
          {sorted.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))}
        </AnimatePresence>
        {sorted.length === 0 ? <li className="px-3 py-6 text-center text-[13px] text-ink-subtle">No tasks here. Enjoy the calm.</li> : null}
      </ul>
      <form
        className="flex items-center gap-2 border-t border-line px-4 py-3"
        onSubmit={(event) => {
          event.preventDefault();
          const value = title.trim();
          if (!value) return;
          if (addTask({ title: value, kind: "todo", due, priority: "medium" })) notify("Task added.");
          else notify("That task is already on your list.");
          setTitle("");
        }}
      >
        <Plus className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
        <label htmlFor="new-task" className="sr-only">
          New task
        </label>
        <input
          id="new-task"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={`Add a task for ${due === "week" ? "this week" : due}…`}
          className="h-8 min-w-0 flex-1 bg-transparent text-[13.5px] text-ink outline-none"
        />
        {title.trim() ? (
          <Button type="submit" size="sm" variant="primary">
            Add
          </Button>
        ) : null}
      </form>
    </Card>
  );
}

function TaskRow({ task }: { task: Task }) {
  const { data, toggleTask, openDeal } = useCrm();
  const reduce = useReducedMotion();
  const Icon = TASK_ICON[task.kind];
  const deal = task.dealId ? data.deals.find((entry) => entry.id === task.dealId) : undefined;
  const company = deal ? getCompany(deal.companyId) : undefined;
  return (
    <motion.li
      layout={!reduce}
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0, transition: { duration: 0.15 } }}
      transition={{ ...SPRING_LAYOUT, opacity: { duration: 0.2 } }}
      className="overflow-hidden"
    >
      <div className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-ink/[0.03]">
        <button
          type="button"
          aria-pressed={task.done}
          aria-label={`Mark “${task.title}” ${task.done ? "not done" : "done"}`}
          onClick={() => toggleTask(task.id)}
          className={cn(
            "grid size-5 shrink-0 place-items-center rounded-md border transition-colors",
            task.done ? "border-good bg-good text-white" : "border-line-strong bg-surface hover:border-good",
          )}
        >
          <AnimatePresence initial={false}>
            {task.done ? (
              <motion.span
                initial={reduce ? { opacity: 0 } : { scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={SPRING_SWAP}
              >
                <Check className="size-3.5" strokeWidth={3} />
              </motion.span>
            ) : null}
          </AnimatePresence>
        </button>
        <Icon className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className={cn("truncate text-[13.5px] transition-colors", task.done ? "text-ink-subtle line-through decoration-ink-subtle/60" : "text-ink")}>
            {task.title}
          </p>
          {deal && company ? (
            <button
              type="button"
              onClick={() => openDeal(deal.id)}
              className="mt-0.5 inline-flex max-w-full items-center gap-1.5 truncate text-[12px] text-ink-subtle hover:text-accent"
            >
              <CompanyMark name={company.name} color={company.color} size={14} />
              <span className="truncate">
                {company.name} · {formatMoney(deal.value)}
              </span>
            </button>
          ) : null}
        </div>
        {task.suggestedBy ? (
          <span className="hidden items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent-ink sm:inline-flex">
            <Sparkles className="size-3" />
            Harbor
          </span>
        ) : null}
        {task.priority === "high" && !task.done ? (
          <span className="rounded-full bg-risk-soft px-2 py-0.5 text-[11px] font-medium text-risk">High</span>
        ) : null}
      </div>
    </motion.li>
  );
}

function RiskCard() {
  const { data, openDeal } = useCrm();
  const risks = atRiskDeals(data.deals).slice(0, 4);
  return (
    <Card>
      <CardHeader title="Deal health" description="Open deals that need attention, lowest score first" />
      <ul className="flex flex-col gap-2 p-3">
        {risks.length === 0 ? (
          <li className="flex items-center gap-2 px-2 py-6 text-[13px] text-good">
            <CircleCheck className="size-4" />
            Every open deal is healthy.
          </li>
        ) : (
          risks.map(({ deal, health }, index) => {
            const company = getCompany(deal.companyId);
            const reason = health.factors.find((factor) => factor.impact < 0);
            return (
              <motion.li
                key={deal.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * index, duration: 0.3, ease: EASE_OUT }}
              >
                <button
                  type="button"
                  onClick={() => openDeal(deal.id)}
                  className="flex w-full items-center gap-3.5 rounded-xl border border-line bg-surface p-3 text-left transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-raised"
                >
                  <ScoreRing score={health.score} size={46} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <CompanyMark name={company.name} color={company.color} size={16} />
                      <span className="truncate text-[12.5px] text-ink-subtle">{company.name}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-[13.5px] font-medium text-ink">{deal.name}</span>
                    <span className="mt-0.5 block truncate text-[12px] text-ink-muted">{reason?.label ?? "Momentum slowing"}</span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <span className="text-[13.5px] font-semibold tabular text-ink">{formatMoney(deal.value)}</span>
                    <HealthBadge score={health.score} compact />
                  </span>
                </button>
              </motion.li>
            );
          })
        )}
      </ul>
    </Card>
  );
}

const ACTIVITY_ICON: Record<ActivityKind, ComponentType<{ className?: string }>> = {
  email: Mail,
  call: Phone,
  meeting: Calendar,
  stage: ArrowRightLeft,
  note: StickyNote,
  task: ListTodo,
};

function ActivityCard() {
  const { data, openDeal } = useCrm();
  const reduce = useReducedMotion();
  const items = data.activities.slice(0, 7);
  return (
    <Card>
      <CardHeader
        title="Activity"
        description="Across the team"
        actions={<TrendingUp className="size-4 text-ink-subtle" aria-hidden="true" />}
      />
      <ol className="flex flex-col px-3 pb-3 pt-2">
        <AnimatePresence initial={false}>
          {items.map((activity) => {
            const actor = getRep(activity.actorId);
            const Icon = ACTIVITY_ICON[activity.kind];
            return (
              <motion.li
                key={activity.id}
                layout={!reduce}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
              >
                <button
                  type="button"
                  disabled={!activity.dealId}
                  onClick={() => activity.dealId && openDeal(activity.dealId)}
                  className="flex w-full items-start gap-3 rounded-xl px-2 py-2 text-left transition-colors enabled:hover:bg-ink/[0.03] disabled:cursor-default"
                >
                  <span className="relative">
                    <Avatar name={actor.name} color={actor.color} size={28} />
                    <span className="absolute -bottom-1 -right-1 grid size-4 place-items-center rounded-full border border-line bg-surface text-ink-muted">
                      <Icon className="size-2.5" />
                    </span>
                  </span>
                  <span className="min-w-0 flex-1 text-[13px] leading-snug">
                    <span className="font-medium text-ink">{actor.id === CURRENT_REP_ID ? "You" : actor.name.split(" ")[0]}</span>{" "}
                    <span className="text-ink-muted">{activity.text}</span>
                    <span className="mt-0.5 block text-[11.5px] text-ink-subtle">{formatMinutesAgo(activity.minutesAgo)}</span>
                  </span>
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </Card>
  );
}
