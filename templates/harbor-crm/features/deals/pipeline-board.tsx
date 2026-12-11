"use client";

import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Clock, GripVertical, Sparkles } from "lucide-react";
import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { Avatar, CompanyMark } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScoreRing } from "@/components/ui/score-ring";
import { SearchInput } from "@/components/ui/search-input";
import { Segmented } from "@/components/ui/segmented";
import { PageContainer, PageHeader } from "@/components/shell/page-header";
import { CURRENT_REP_ID, STAGES, STAGE_ORDER, getCompany, getContact, getRep, getStage } from "@/features/crm/data";
import { pipelineTotals, scoreDeal } from "@/features/crm/insights";
import { useCrm } from "@/features/crm/store";
import type { Deal, Stage, StageId } from "@/features/crm/types";
import { SPRING_LAYOUT } from "@/lib/ease";
import { formatCloseIn, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

type OwnerFilter = "all" | "mine";
type HealthFilter = "all" | "attention";

const DRAG_TYPE = "application/x-harbor-deal";

export function PipelineBoard() {
  const { data, moveDeal, notify, askAssistant } = useCrm();
  const [query, setQuery] = useState("");
  const [owner, setOwner] = useState<OwnerFilter>("all");
  const [health, setHealth] = useState<HealthFilter>("all");
  const [dragging, setDragging] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<StageId | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);

  const term = query.trim().toLowerCase();
  const visible = data.deals.filter((deal) => {
    if (owner === "mine" && deal.ownerId !== CURRENT_REP_ID) return false;
    if (health === "attention" && (deal.stage === "won" || scoreDeal(deal).level === "healthy")) return false;
    if (!term) return true;
    const company = getCompany(deal.companyId);
    const contact = getContact(deal.contactId);
    return [deal.name, company.name, contact.name, company.industry].some((value) => value.toLowerCase().includes(term));
  });
  const totals = pipelineTotals(visible);

  const move = (deal: Deal, stage: StageId, viaKeyboard = false) => {
    if (deal.stage === stage) return;
    setFocusId(viaKeyboard ? deal.id : null);
    moveDeal(deal.id, stage);
    notify(`${getCompany(deal.companyId).name} moved to ${getStage(stage).label}.`);
  };

  return (
    <div className="flex min-h-[calc(100dvh-56px)] flex-col lg:min-h-dvh">
      <PageContainer className="max-w-none pb-4">
        <PageHeader
          title="Pipeline"
          description={
            <>
              <span className="font-medium tabular text-ink">{formatMoney(totals.openValue)}</span> open across {totals.openCount} deals ·{" "}
              <span className="font-medium tabular text-ink">{formatMoney(totals.weighted)}</span> weighted
            </>
          }
          actions={
            <Button variant="soft" size="md" onClick={() => askAssistant("Which deals are at risk?")}>
              <Sparkles className="size-4" />
              Review risks
            </Button>
          }
        />
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <SearchInput value={query} onChange={setQuery} label="Search deals" placeholder="Search deals, companies, contacts…" className="w-full sm:w-72" />
          <Segmented<OwnerFilter>
            id="deal-owner"
            label="Owner"
            value={owner}
            onChange={setOwner}
            options={[
              { value: "all", label: "All deals" },
              { value: "mine", label: "My deals" },
            ]}
          />
          <Segmented<HealthFilter>
            id="deal-health"
            label="Health"
            value={health}
            onChange={setHealth}
            options={[
              { value: "all", label: "Any health" },
              { value: "attention", label: "Needs attention" },
            ]}
          />
          <p id="pipeline-keyboard-hint" className="ml-auto hidden text-[12px] text-ink-subtle xl:block">
            Drag cards between stages, or focus a card and press <kbd className="rounded border border-line bg-surface px-1">Shift</kbd> +{" "}
            <kbd className="rounded border border-line bg-surface px-1">←</kbd>/<kbd className="rounded border border-line bg-surface px-1">→</kbd>
          </p>
        </div>
      </PageContainer>

      <LayoutGroup id="pipeline">
        <div className="scroll-quiet flex flex-1 gap-3 overflow-x-auto px-4 pb-8 sm:px-6 lg:px-8">
          {STAGES.map((stage) => (
            <Column
              key={stage.id}
              stage={stage}
              deals={visible.filter((deal) => deal.stage === stage.id)}
              isOver={overStage === stage.id && dragging !== null}
              dragging={dragging}
              focusId={focusId}
              onDragState={setDragging}
              onOver={setOverStage}
              onDropDeal={(dealId) => {
                const deal = data.deals.find((entry) => entry.id === dealId);
                if (deal) move(deal, stage.id);
                setOverStage(null);
                setDragging(null);
              }}
              onMove={move}
            />
          ))}
        </div>
      </LayoutGroup>
    </div>
  );
}

type ColumnProps = {
  stage: Stage;
  deals: Deal[];
  isOver: boolean;
  dragging: string | null;
  focusId: string | null;
  onDragState: (dealId: string | null) => void;
  onOver: (stage: StageId | null) => void;
  onDropDeal: (dealId: string) => void;
  onMove: (deal: Deal, stage: StageId, viaKeyboard?: boolean) => void;
};

function Column({ stage, deals, isOver, dragging, focusId, onDragState, onOver, onDropDeal, onMove }: ColumnProps) {
  const total = deals.reduce((sum, deal) => sum + deal.value, 0);
  const sorted = [...deals].sort((a, b) => b.value - a.value);
  return (
    <section
      aria-label={`${stage.label}: ${deals.length} deals, ${formatMoney(total)}`}
      onDragOver={(event: DragEvent) => {
        if (!event.dataTransfer.types.includes(DRAG_TYPE)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        onOver(stage.id);
      }}
      onDragLeave={(event: DragEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onOver(null);
      }}
      onDrop={(event: DragEvent) => {
        event.preventDefault();
        const id = event.dataTransfer.getData(DRAG_TYPE);
        if (id) onDropDeal(id);
      }}
      className={cn(
        "flex w-[284px] shrink-0 flex-col rounded-2xl border bg-ink/[0.025] transition-colors duration-150",
        isOver ? "border-accent/50 bg-accent-soft/60" : "border-transparent",
      )}
    >
      <header className="flex items-center gap-2 px-3 pb-2 pt-3">
        <span className="size-2 rounded-full" style={{ background: stage.color }} aria-hidden="true" />
        <h2 className="text-[13px] font-semibold text-ink">{stage.label}</h2>
        <span className="rounded-full bg-ink/[0.06] px-1.5 text-[11px] font-medium tabular text-ink-muted">{deals.length}</span>
        <motion.span key={total} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="ml-auto text-[12.5px] font-medium tabular text-ink-muted">
          {formatMoney(total)}
        </motion.span>
      </header>
      <ul className="flex min-h-24 flex-1 flex-col gap-2.5 px-2 pb-3">
        {sorted.map((deal) => (
          <DealCard
            key={deal.id}
            deal={deal}
            dragging={dragging === deal.id}
            autoFocus={focusId === deal.id}
            onDragState={onDragState}
            onMove={onMove}
          />
        ))}
        {deals.length === 0 ? (
          <li
            className={cn(
              "grid flex-1 place-items-center rounded-xl border border-dashed px-3 py-6 text-center text-[12px] transition-colors",
              isOver ? "border-accent/50 text-accent-ink" : "border-line-strong text-ink-subtle",
            )}
          >
            {isOver ? "Drop to move here" : "No deals"}
          </li>
        ) : null}
      </ul>
    </section>
  );
}

type DealCardProps = {
  deal: Deal;
  dragging: boolean;
  /** Re-focus after a keyboard move remounts the card in its new column. */
  autoFocus: boolean;
  onDragState: (dealId: string | null) => void;
  onMove: (deal: Deal, stage: StageId, viaKeyboard?: boolean) => void;
};

function DealCard({ deal, dragging, autoFocus, onDragState, onMove }: DealCardProps) {
  const { openDeal } = useCrm();
  const reduce = useReducedMotion();
  const trigger = useRef<HTMLButtonElement>(null);
  const company = getCompany(deal.companyId);
  const owner = getRep(deal.ownerId);
  const health = scoreDeal(deal);
  const index = STAGE_ORDER.indexOf(deal.stage);
  const prev = STAGE_ORDER[index - 1];
  const next = STAGE_ORDER[index + 1];

  useEffect(() => {
    if (autoFocus) trigger.current?.focus({ preventScroll: false });
  }, [autoFocus]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!event.shiftKey) return;
    if (event.key === "ArrowRight" && next) {
      event.preventDefault();
      onMove(deal, next, true);
    } else if (event.key === "ArrowLeft" && prev) {
      event.preventDefault();
      onMove(deal, prev, true);
    }
  };

  return (
    <motion.li
      layout={!reduce}
      layoutId={reduce ? undefined : `deal-${deal.id}`}
      initial={false}
      animate={{ opacity: dragging ? 0.45 : 1 }}
      transition={SPRING_LAYOUT}
      className="list-none"
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: draggable deal card container */}
      <div
        draggable
        onDragStart={(event) => {
          event.dataTransfer.setData(DRAG_TYPE, deal.id);
          event.dataTransfer.setData("text/plain", deal.name);
          event.dataTransfer.effectAllowed = "move";
          onDragState(deal.id);
        }}
        onDragEnd={() => onDragState(null)}
        className="group relative cursor-grab rounded-xl border border-line bg-surface p-3 shadow-card transition-[border-color,box-shadow] focus-within:border-accent hover:border-line-strong hover:shadow-raised active:cursor-grabbing"
      >
        <button
          ref={trigger}
          type="button"
          onClick={() => openDeal(deal.id)}
          onKeyDown={onKeyDown}
          aria-label={`${deal.name}, ${company.name}, ${formatMoney(deal.value)}, ${getStage(deal.stage).label}, health ${health.score}`}
          aria-describedby="pipeline-keyboard-hint"
          className="absolute inset-0 z-0 rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-accent/15"
        />
        <div className="pointer-events-none relative">
          <div className="flex items-start gap-2.5">
            <CompanyMark name={company.name} color={company.color} size={26} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] text-ink-subtle">{company.name}</p>
              <p className="truncate text-[13.5px] font-medium leading-snug text-ink">{deal.name}</p>
            </div>
            <GripVertical className="size-4 shrink-0 text-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[15px] font-semibold tabular tracking-[-0.01em] text-ink">{formatMoney(deal.value)}</p>
              <p className={cn("mt-0.5 flex items-center gap-1 text-[11.5px]", deal.closeInDays < 0 && deal.stage !== "won" ? "text-risk" : "text-ink-subtle")}>
                <Clock className="size-3" />
                {deal.stage === "won" ? "Signed" : formatCloseIn(deal.closeInDays)}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Avatar name={owner.name} color={owner.color} size={22} />
              <ScoreRing score={health.score} size={30} stroke={3} />
            </div>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-2 -bottom-px z-10 flex justify-between opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 [@media(pointer:coarse)]:opacity-100">
          {prev ? <StepButton label={`Move back to ${getStage(prev).label}`} onClick={() => onMove(deal, prev)} direction="prev" /> : <span />}
          {next ? <StepButton label={`Advance to ${getStage(next).label}`} onClick={() => onMove(deal, next)} direction="next" /> : null}
        </div>
      </div>
    </motion.li>
  );
}

function StepButton({ label, onClick, direction }: { label: string; onClick: () => void; direction: "prev" | "next" }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      title={label}
      onClick={onClick}
      className="pointer-events-auto grid size-6 translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-ink-muted shadow-card hover:border-accent/40 hover:text-accent"
    >
      {direction === "prev" ? <ChevronLeft className="size-3.5" /> : <ChevronRight className="size-3.5" />}
    </button>
  );
}
