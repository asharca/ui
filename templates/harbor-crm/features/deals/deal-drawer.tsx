"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRightLeft,
  Calendar,
  Check,
  CircleDollarSign,
  Clock,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Sparkles,
  StickyNote,
  Swords,
  Target,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ComponentType, type ReactNode } from "react";
import { Avatar, CompanyMark } from "@/components/ui/avatar";
import { HealthBadge, StageBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScoreRing } from "@/components/ui/score-ring";
import { Segmented } from "@/components/ui/segmented";
import { PanelHeader, SidePanel } from "@/components/ui/side-panel";
import { STAGES, getCompany, getContact, getRep, getStage } from "@/features/crm/data";
import { HEALTH_LABEL, HEALTH_STYLES, scoreDeal, suggestNextSteps } from "@/features/crm/insights";
import { useCrm } from "@/features/crm/store";
import type { ActivityKind, Deal } from "@/features/crm/types";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import { formatCloseIn, formatDaysAgo, formatMinutesAgo, formatMoneyFull } from "@/lib/format";
import { cn } from "@/lib/utils";

export function DealDrawer() {
  const { data, openDealId, openDeal } = useCrm();
  const deal = data.deals.find((entry) => entry.id === openDealId);
  return (
    <SidePanel open={Boolean(deal)} onClose={() => openDeal(null)} label={deal ? `Deal: ${deal.name}` : "Deal"} className="max-w-[min(560px,100vw)]">
      {deal ? <DealDetail key={deal.id} deal={deal} onClose={() => openDeal(null)} /> : null}
    </SidePanel>
  );
}

type Tab = "overview" | "notes" | "activity";

function DealDetail({ deal, onClose }: { deal: Deal; onClose: () => void }) {
  const { data, moveDeal, notify, askAssistant, selectThread, openDeal } = useCrm();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const company = getCompany(deal.companyId);
  const contact = getContact(deal.contactId);
  const thread = data.threads.find((entry) => entry.dealId === deal.id);
  const activityCount = data.activities.filter((activity) => activity.dealId === deal.id).length;

  return (
    <>
      <PanelHeader onClose={onClose}>
        <div className="flex items-start gap-3">
          <CompanyMark name={company.name} color={company.color} size={40} />
          <div className="min-w-0">
            <p className="text-[12.5px] text-ink-subtle">{company.name}</p>
            <h2 className="truncate text-[18px] font-semibold tracking-[-0.02em] text-ink">{deal.name}</h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[15px] font-semibold tabular text-ink">{formatMoneyFull(deal.value)}</span>
              <span className="text-ink-subtle">·</span>
              <StageBadge stage={deal.stage} />
              <HealthBadge score={scoreDeal(deal).score} />
            </div>
          </div>
        </div>
      </PanelHeader>

      <div className="scroll-quiet min-h-0 flex-1 overflow-y-auto">
        <div className="border-b border-line px-5 py-4">
          <StageStepper
            deal={deal}
            onMove={(stage) => {
              moveDeal(deal.id, stage);
              notify(`${deal.name} moved to ${getStage(stage).label}.`);
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-3 px-5 pt-4">
          <Segmented<Tab>
            id="deal-tabs"
            label="Deal sections"
            value={tab}
            onChange={setTab}
            options={[
              { value: "overview", label: "Overview" },
              { value: "notes", label: "Notes", count: deal.notes.length },
              { value: "activity", label: "Activity", count: activityCount },
            ]}
          />
        </div>

        <div className="px-5 pb-6 pt-4">
          {tab === "overview" ? <Overview deal={deal} /> : null}
          {tab === "notes" ? <Notes deal={deal} /> : null}
          {tab === "activity" ? <Timeline deal={deal} /> : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            openDeal(null);
            askAssistant(`Draft a follow-up for ${company.name} about ${deal.name}`);
          }}
        >
          <Sparkles className="size-3.5" />
          Draft follow-up
        </Button>
        {thread ? (
          <Button
            size="sm"
            onClick={() => {
              selectThread(thread.id);
              openDeal(null);
              router.push("/inbox/");
            }}
          >
            <MessageSquare className="size-3.5" />
            Open thread
          </Button>
        ) : null}
        <a
          href={`mailto:${contact.email}`}
          className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-ink-muted hover:bg-ink/5 hover:text-ink"
        >
          <Mail className="size-3.5" />
          Email {contact.name.split(" ")[0]}
        </a>
      </div>
    </>
  );
}

function StageStepper({ deal, onMove }: { deal: Deal; onMove: (stage: Deal["stage"]) => void }) {
  const currentIndex = STAGES.findIndex((stage) => stage.id === deal.stage);
  return (
    <div>
      <p className="mb-2 text-[12px] font-medium text-ink-subtle">Stage</p>
      <ol className="grid grid-cols-5 gap-1" aria-label="Deal stage">
        {STAGES.map((stage, index) => {
          const active = index === currentIndex;
          const done = index < currentIndex;
          return (
            <li key={stage.id}>
              <button
                type="button"
                onClick={() => onMove(stage.id)}
                aria-current={active ? "step" : undefined}
                className="group flex w-full flex-col gap-1.5 rounded-lg p-1 text-left"
              >
                <span className="relative block h-1.5 w-full overflow-hidden rounded-full bg-ink/[0.07]">
                  {done || active ? (
                    <motion.span
                      layout
                      className="absolute inset-0 rounded-full"
                      style={{ background: active ? stage.color : "var(--color-ink-subtle)", opacity: active ? 1 : 0.45 }}
                      transition={SPRING_LAYOUT}
                    />
                  ) : null}
                </span>
                <span
                  className={cn(
                    "truncate text-[11.5px] transition-colors",
                    active ? "font-semibold text-ink" : "text-ink-subtle group-hover:text-ink",
                  )}
                >
                  {stage.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Overview({ deal }: { deal: Deal }) {
  const { addTask, notify, updateDeal } = useCrm();
  const reduce = useReducedMotion();
  const health = scoreDeal(deal);
  const steps = suggestNextSteps(deal);
  const contact = getContact(deal.contactId);
  const owner = getRep(deal.ownerId);
  const [nextStep, setNextStep] = useState(deal.nextStep);
  const total = deal.lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

  return (
    <div className="flex flex-col gap-5">
      <section className="overflow-hidden rounded-2xl border border-line bg-sunken" aria-labelledby="deal-health-title">
        <div className="flex items-center gap-4 p-4">
          <ScoreRing score={health.score} size={64} stroke={5} />
          <div className="min-w-0">
            <p id="deal-health-title" className="flex items-center gap-1.5 text-[12px] font-medium text-ink-subtle">
              <Sparkles className="size-3.5 text-accent" />
              AI deal health
            </p>
            <p className={cn("text-[17px] font-semibold tracking-[-0.01em]", HEALTH_STYLES[health.level].text)}>{HEALTH_LABEL[health.level]}</p>
            <p className="text-[12.5px] text-ink-muted">
              {formatCloseIn(deal.closeInDays)} · last touch {formatDaysAgo(deal.lastTouchDays).toLowerCase()}
            </p>
          </div>
        </div>
        <ul className="border-t border-line bg-surface px-4 py-3">
          {health.factors.map((factor, index) => (
            <motion.li
              key={factor.label}
              initial={reduce ? false : { opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.04 * index, duration: 0.25, ease: EASE_OUT }}
              className="flex items-center gap-2.5 py-1 text-[13px]"
            >
              <span
                className={cn(
                  "w-9 shrink-0 rounded-md py-px text-center text-[11.5px] font-semibold tabular",
                  factor.impact > 0 ? "bg-good-soft text-good" : "bg-risk-soft text-risk",
                )}
              >
                {factor.impact > 0 ? "+" : "−"}
                {Math.abs(factor.impact)}
              </span>
              <span className="text-ink-muted">{factor.label}</span>
            </motion.li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="next-steps-title">
        <h3 id="next-steps-title" className="mb-2 text-[13px] font-semibold text-ink">
          Harbor suggests
        </h3>
        <ul className="flex flex-col gap-1.5">
          {steps.map((step) => (
            <li key={step} className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2.5 shadow-card">
              <Target className="size-4 shrink-0 text-accent" />
              <span className="min-w-0 flex-1 text-[13px] text-ink">{step}</span>
              <button
                type="button"
                onClick={() =>
                  notify(
                    addTask({ title: step, kind: "todo", due: "today", priority: health.level === "risk" ? "high" : "medium", dealId: deal.id, suggestedBy: "harbor" })
                      ? "Added to today's tasks."
                      : "That task is already on your list.",
                  )
                }
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg px-2 text-[12px] font-medium text-accent-ink hover:bg-accent-soft"
              >
                <Plus className="size-3.5" />
                Task
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="details-title">
        <h3 id="details-title" className="mb-2 text-[13px] font-semibold text-ink">
          Details
        </h3>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line">
          <Detail icon={UserRound} label="Primary contact">
            <span className="flex items-center gap-1.5">
              <Avatar name={contact.name} size={18} />
              <span className="truncate">{contact.name}</span>
            </span>
          </Detail>
          <Detail icon={Phone} label="Phone">
            <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-accent">
              {contact.phone}
            </a>
          </Detail>
          <Detail icon={UserRound} label="Owner">
            <span className="flex items-center gap-1.5">
              <Avatar name={owner.name} color={owner.color} size={18} />
              {owner.name}
            </span>
          </Detail>
          <Detail icon={Calendar} label="Expected close">
            {formatCloseIn(deal.closeInDays)}
          </Detail>
          <Detail icon={ArrowRightLeft} label="Source">
            {deal.source}
          </Detail>
          <Detail icon={Swords} label="Competitor">
            {deal.competitor ?? "None known"}
          </Detail>
        </dl>

        <div className="mt-3 flex flex-col gap-2 rounded-xl border border-line bg-surface p-3">
          <label htmlFor="next-step" className="text-[12px] font-medium text-ink-subtle">
            Next step
          </label>
          <input
            id="next-step"
            value={nextStep}
            onChange={(event) => setNextStep(event.target.value)}
            onBlur={() => {
              if (nextStep.trim() !== deal.nextStep) {
                updateDeal(deal.id, { nextStep: nextStep.trim() });
                notify("Next step saved — health score updated.");
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
            placeholder="Add a dated next step…"
            className="h-9 rounded-lg border border-line bg-sunken px-3 text-[13.5px] text-ink outline-none focus:border-accent/60 focus:bg-surface focus:ring-4 focus:ring-accent/10"
          />
          <label className="mt-1 flex items-center justify-between gap-3 text-[13px] text-ink">
            <span>
              Champion engaged
              <span className="block text-[12px] text-ink-subtle">A buyer-side sponsor is actively pushing this deal.</span>
            </span>
            <input
              type="checkbox"
              role="switch"
              aria-checked={deal.championEngaged}
              checked={deal.championEngaged}
              onChange={(event) => updateDeal(deal.id, { championEngaged: event.target.checked })}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={cn(
                "relative h-5 w-9 shrink-0 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
                deal.championEngaged ? "bg-accent" : "bg-ink/15",
              )}
            >
              <motion.span
                className="absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow-sm"
                animate={{ x: deal.championEngaged ? 16 : 0 }}
                transition={SPRING_LAYOUT}
              />
            </span>
          </label>
        </div>
      </section>

      <section aria-labelledby="line-items-title">
        <h3 id="line-items-title" className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-ink">
          <CircleDollarSign className="size-4 text-ink-subtle" />
          Line items
        </h3>
        <div className="overflow-hidden rounded-xl border border-line">
          <table className="w-full text-[13px]">
            <thead className="bg-sunken text-[11.5px] text-ink-subtle">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Product</th>
                <th className="px-3 py-2 text-right font-medium">Qty</th>
                <th className="px-3 py-2 text-right font-medium">Price</th>
                <th className="px-3 py-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {deal.lineItems.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-2 text-ink">{item.name}</td>
                  <td className="px-3 py-2 text-right tabular text-ink-muted">{item.quantity}</td>
                  <td className="px-3 py-2 text-right tabular text-ink-muted">{formatMoneyFull(item.unitPrice)}</td>
                  <td className="px-3 py-2 text-right tabular text-ink">{formatMoneyFull(item.quantity * item.unitPrice)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-line bg-sunken">
              <tr>
                <td colSpan={3} className="px-3 py-2 text-[12px] font-medium text-ink-muted">
                  Annual contract value
                </td>
                <td className="px-3 py-2 text-right font-semibold tabular text-ink">{formatMoneyFull(total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}

function Detail({ icon: Icon, label, children }: { icon: ComponentType<{ className?: string }>; label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 bg-surface px-3 py-2.5">
      <dt className="flex items-center gap-1.5 text-[11.5px] text-ink-subtle">
        <Icon className="size-3.5" />
        {label}
      </dt>
      <dd className="mt-0.5 truncate text-[13px] text-ink">{children}</dd>
    </div>
  );
}

function Notes({ deal }: { deal: Deal }) {
  const { addNote, notify } = useCrm();
  const reduce = useReducedMotion();
  const [draft, setDraft] = useState("");
  return (
    <div className="flex flex-col gap-3">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!draft.trim()) return;
          addNote(deal.id, draft.trim());
          setDraft("");
          notify("Note added.");
        }}
        className="rounded-xl border border-line bg-surface p-2 shadow-card focus-within:border-accent/50 focus-within:ring-4 focus-within:ring-accent/10"
      >
        <label htmlFor="deal-note" className="sr-only">
          New note
        </label>
        <textarea
          id="deal-note"
          rows={3}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Capture what you learned…"
          className="w-full resize-none bg-transparent px-2 py-1.5 text-[13.5px] text-ink outline-none"
        />
        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="sm" disabled={!draft.trim()}>
            Add note
          </Button>
        </div>
      </form>
      {deal.notes.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-[13px] text-ink-subtle">No notes yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {deal.notes.map((note) => {
              const author = getRep(note.authorId);
              return (
                <motion.li
                  key={note.id}
                  layout={!reduce}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: EASE_OUT }}
                  className="rounded-xl border border-line bg-surface p-3"
                >
                  <div className="mb-1.5 flex items-center gap-2 text-[12px] text-ink-subtle">
                    <Avatar name={author.name} color={author.color} size={18} />
                    <span className="font-medium text-ink">{author.name}</span>
                    <span>· {formatMinutesAgo(note.minutesAgo)}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-ink">{note.body}</p>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}

const ACTIVITY_ICON: Record<ActivityKind, ComponentType<{ className?: string }>> = {
  email: Mail,
  call: Phone,
  meeting: Calendar,
  stage: ArrowRightLeft,
  note: StickyNote,
  task: Check,
};

function Timeline({ deal }: { deal: Deal }) {
  const { data } = useCrm();
  const items = data.activities.filter((activity) => activity.dealId === deal.id);
  if (!items.length) {
    return (
      <p className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-line px-4 py-8 text-[13px] text-ink-subtle">
        <Clock className="size-4" />
        No activity logged yet.
      </p>
    );
  }
  return (
    <ol className="relative flex flex-col gap-4 pl-1">
      <span className="absolute bottom-2 left-[15px] top-2 w-px bg-line" aria-hidden="true" />
      {items.map((activity) => {
        const Icon = ACTIVITY_ICON[activity.kind];
        const actor = getRep(activity.actorId);
        return (
          <li key={activity.id} className="relative flex gap-3">
            <span className="relative grid size-7 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-muted">
              <Icon className="size-3.5" />
            </span>
            <div className="min-w-0 pt-1 text-[13px]">
              <p className="text-ink">
                <span className="font-medium">{actor.name}</span> <span className="text-ink-muted">{activity.text}</span>
              </p>
              <p className="text-[12px] text-ink-subtle">{formatMinutesAgo(activity.minutesAgo)}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
