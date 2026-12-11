import { STAGES, getContact, getStage } from "./data";
import type { Deal, StageId } from "./types";

export type HealthLevel = "healthy" | "watch" | "risk";

export type HealthFactor = {
  label: string;
  /** Signed contribution to the score. */
  impact: number;
};

export type DealHealth = {
  score: number;
  level: HealthLevel;
  factors: HealthFactor[];
};

export const HEALTH_LABEL: Record<HealthLevel, string> = {
  healthy: "Healthy",
  watch: "Needs attention",
  risk: "At risk",
};

export function healthLevel(score: number): HealthLevel {
  if (score >= 70) return "healthy";
  if (score >= 45) return "watch";
  return "risk";
}

/**
 * Deterministic deal score from engagement and timing signals. It is the
 * explainable baseline the assistant reasons over; swap in a learned model by
 * replacing this function — every surface reads the score through it.
 */
export function scoreDeal(deal: Deal): DealHealth {
  if (deal.stage === "won") {
    return { score: 100, level: "healthy", factors: [{ label: "Closed won", impact: 30 }] };
  }

  const factors: HealthFactor[] = [];
  if (deal.lastTouchDays <= 2) factors.push({ label: "Touched in the last 2 days", impact: 10 });
  else if (deal.lastTouchDays > 10) factors.push({ label: `No contact for ${deal.lastTouchDays} days`, impact: -26 });
  else if (deal.lastTouchDays > 5) factors.push({ label: `Last touch ${deal.lastTouchDays} days ago`, impact: -10 });

  factors.push(
    deal.championEngaged
      ? { label: "Champion actively engaged", impact: 12 }
      : { label: "No engaged champion", impact: -14 },
  );

  if (!deal.nextStep.trim()) factors.push({ label: "No next step scheduled", impact: -12 });
  else factors.push({ label: "Next step is set", impact: 4 });

  if (deal.closeInDays < 0) factors.push({ label: `Close date slipped ${Math.abs(deal.closeInDays)} days`, impact: -20 });
  else if (deal.closeInDays <= 14 && (deal.stage === "lead" || deal.stage === "qualified")) {
    factors.push({ label: "Close date is near for an early stage", impact: -10 });
  }

  if (deal.competitor) factors.push({ label: `Competing with ${deal.competitor}`, impact: -6 });

  const stageBonus: Record<StageId, number> = { lead: -4, qualified: 0, proposal: 4, negotiation: 8, won: 30 };
  if (stageBonus[deal.stage] !== 0) {
    factors.push({ label: `${getStage(deal.stage).label} stage`, impact: stageBonus[deal.stage] });
  }

  const raw = 66 + factors.reduce((sum, factor) => sum + factor.impact, 0);
  const score = Math.max(6, Math.min(98, raw));
  factors.sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));
  return { score, level: healthLevel(score), factors };
}

/** Harbor's suggested next steps, derived from the weakest health factors. */
export function suggestNextSteps(deal: Deal): string[] {
  const contact = getContact(deal.contactId);
  const first = contact.name.split(" ")[0];
  const steps: string[] = [];
  if (deal.stage === "won") {
    return [
      `Schedule a kickoff with ${first} and confirm success metrics`,
      "Introduce the onboarding lead and share the import template",
      "Set a 30-day expansion check-in",
    ];
  }
  if (deal.lastTouchDays > 5) steps.push(`Re-engage ${first} with a short note referencing the last conversation`);
  if (!deal.championEngaged) steps.push(`Identify a champion — ask ${first} who else owns the outcome`);
  if (!deal.nextStep.trim()) steps.push("Book a dated next step before the end of the week");
  if (deal.closeInDays < 0) steps.push("Reset the close date with the buyer and confirm the decision process");
  if (deal.competitor) steps.push(`Send the ${deal.competitor} comparison and a customer reference`);
  if (deal.stage === "proposal") steps.push("Walk the buying committee through the proposal live");
  if (deal.stage === "negotiation") steps.push("Agree on a mutual close plan with signature dates");
  if (deal.stage === "lead" || deal.stage === "qualified") steps.push("Confirm budget, authority and timeline on the next call");
  return steps.slice(0, 3);
}

export function isOpen(deal: Deal) {
  return deal.stage !== "won";
}

export function weightedValue(deal: Deal) {
  return deal.value * getStage(deal.stage).probability;
}

export function pipelineTotals(deals: Deal[]) {
  const open = deals.filter(isOpen);
  return {
    openValue: open.reduce((sum, deal) => sum + deal.value, 0),
    weighted: open.reduce((sum, deal) => sum + weightedValue(deal), 0),
    wonValue: deals.filter((deal) => deal.stage === "won").reduce((sum, deal) => sum + deal.value, 0),
    openCount: open.length,
  };
}

export function stageTotals(deals: Deal[]) {
  return STAGES.map((stage) => {
    const inStage = deals.filter((deal) => deal.stage === stage.id);
    return {
      stage,
      count: inStage.length,
      value: inStage.reduce((sum, deal) => sum + deal.value, 0),
    };
  });
}

/** Open deals ordered from least to most healthy. */
export function atRiskDeals(deals: Deal[]) {
  return deals
    .filter(isOpen)
    .map((deal) => ({ deal, health: scoreDeal(deal) }))
    .filter(({ health }) => health.level !== "healthy")
    .sort((a, b) => a.health.score - b.health.score);
}

export const HEALTH_STYLES: Record<HealthLevel, { text: string; bg: string; ring: string; dot: string }> = {
  healthy: { text: "text-good", bg: "bg-good-soft", ring: "var(--color-good)", dot: "bg-good" },
  watch: { text: "text-warn", bg: "bg-warn-soft", ring: "var(--color-warn)", dot: "bg-warn" },
  risk: { text: "text-risk", bg: "bg-risk-soft", ring: "var(--color-risk)", dot: "bg-risk" },
};
