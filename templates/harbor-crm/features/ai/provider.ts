import { CURRENT_REP_ID, STAGE_ORDER, getCompany, getContact, getRep, getStage } from "@/features/crm/data";
import { atRiskDeals, isOpen, pipelineTotals, scoreDeal, suggestNextSteps } from "@/features/crm/insights";
import type { CrmData, Deal, StageId, Task, Thread } from "@/features/crm/types";
import { formatCloseIn, formatMoney } from "@/lib/format";

// Harbor's AI runs locally over the sample workspace. Every AI surface reads
// through the functions in this module, so connecting a real model means
// replacing `generateAssistantReply` (and optionally the helpers below) with a
// call to your provider that receives the same workspace snapshot.

export type DraftTone = "friendly" | "concise" | "formal";

export type AssistantAction =
  | { kind: "open-deal"; label: string; dealId: string }
  | { kind: "create-task"; label: string; task: Omit<Task, "id" | "done"> }
  | { kind: "move-stage"; label: string; dealId: string; stage: StageId }
  | { kind: "open-thread"; label: string; threadId: string }
  | { kind: "navigate"; label: string; href: string }
  | { kind: "copy"; label: string; text: string };

export type AssistantReply = {
  text: string;
  /** Deals rendered as inline score cards under the answer. */
  dealIds: string[];
  actions: AssistantAction[];
};

export const SUGGESTED_PROMPTS = [
  "Which deals are at risk?",
  "What should I focus on today?",
  "Draft a follow-up for Atlas Freight",
  "Score the Kestrel renewal",
  "How does the quarter forecast look?",
];

const firstName = (name: string) => name.replace(/^Dr\.\s+/, "").split(" ")[0] ?? name;

function matchDeal(prompt: string, deals: Deal[]): Deal | undefined {
  const text = prompt.toLowerCase();
  const scored = deals
    .map((deal) => {
      const company = getCompany(deal.companyId).name.toLowerCase();
      const companyWord = company.split(" ")[0] ?? company;
      let score = 0;
      if (text.includes(deal.name.toLowerCase())) score += 3;
      if (text.includes(company)) score += 2;
      else if (companyWord.length > 3 && text.includes(companyWord)) score += 1;
      if (score > 0 && isOpen(deal)) score += 0.5;
      // Prefer the larger open opportunity when only the company matched.
      return { deal, score: score > 0 ? score + deal.value / 10_000_000 : 0 };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored[0]?.deal;
}

function threadForDeal(deal: Deal, threads: Thread[]) {
  return threads.find((thread) => thread.dealId === deal.id);
}

// ── Thread intelligence ─────────────────────────────────────────────────────

export type ThreadSummary = {
  summary: string;
  asks: string[];
};

export function summarizeThread(thread: Thread): ThreadSummary {
  const contact = getContact(thread.contactId);
  const company = getCompany(contact.companyId);
  const inbound = [...thread.messages].reverse().find((message) => message.from === "them");
  const sentences = (inbound?.body ?? "")
    .split(/(?<=[.?!])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
  const asks = sentences.filter((sentence) => sentence.endsWith("?") || /^(could|can|do|is|who|please)\b/i.test(sentence));
  const tone =
    thread.sentiment === "positive" ? "Positive momentum" : thread.sentiment === "concerned" ? "Concern raised" : "Neutral";
  const replied = thread.messages.at(-1)?.from === "me";
  return {
    summary: `${tone}: ${firstName(contact.name)} at ${company.name} — ${thread.intent.charAt(0).toLowerCase()}${thread.intent.slice(1)}.${replied ? " You replied last; no action needed unless they respond." : ` ${asks.length === 1 ? "One open question" : `${asks.length || "No"} open questions`} to answer.`}`,
    asks,
  };
}

const ANSWERS: { pattern: RegExp; answer: string }[] = [
  { pattern: /lock pricing|price lock|3-year/i, answer: "We can lock today's per-seat pricing for the full 3-year term — I'll add the clause to the order form." },
  { pattern: /onboarding|go-live|kickoff/i, answer: "Our onboarding team has capacity for those dates; I've held the slot and will send a calendar invite today." },
  { pattern: /residency|process(es)? customer data|training/i, answer: "Harbor offers US-only data residency, and model training on your workspace data is disabled by default. I'll send our DPA and sub-processor list so legal has it in writing." },
  { pattern: /sso|migration|downtime/i, answer: "Our solutions engineer owns the SSO migration end to end. Comparable hospital rollouts took about two weeks with zero downtime using a staged cut-over — I can share that plan." },
  { pattern: /30 minutes|grab|next week|call/i, answer: "Happy to — would Tuesday at 10am or Wednesday at 2pm PT work? I'll send an invite for whichever suits." },
  { pattern: /education pricing|board/i, answer: "Yes — education pricing is $600 per seat per year, so 80 staff accounts comes to $48,000. I'll send a one-pager you can bring to the board." },
  { pattern: /flexibility|phased|seat count|budget/i, answer: "There's room to phase this: we could start with 25 seats this quarter and expand once the new ops leadership is in place, at the same per-seat price." },
  { pattern: /import template|client list/i, answer: "Here's the import template — drop your client list in and we'll validate it before kickoff." },
  { pattern: /proposal|right shape/i, answer: "I can tailor the proposal to whatever shape fits best right now." },
];

export function draftReply(thread: Thread, tone: DraftTone): string {
  const contact = getContact(thread.contactId);
  const me = getRep(CURRENT_REP_ID);
  const first = firstName(contact.name);
  const { asks } = summarizeThread(thread);
  const answers = asks.length
    ? asks.map((ask) => ANSWERS.find((entry) => entry.pattern.test(ask))?.answer ?? "Good question — I'll confirm the details and come back to you today.")
    : ["Just checking in to see whether there's anything I can help with on your side."];
  const unique = [...new Set(answers)];

  const greeting = tone === "formal" ? `Dear ${contact.name},` : tone === "concise" ? `${first} —` : `Hi ${first},`;
  const opener =
    tone === "concise"
      ? ""
      : thread.sentiment === "concerned"
        ? tone === "formal"
          ? "Thank you for raising these points; they are entirely reasonable."
          : "Thanks for flagging this — totally fair questions."
        : tone === "formal"
          ? "Thank you for the update."
          : "Thanks so much for the quick reply!";
  const body = tone === "concise" ? unique.map((answer) => `• ${answer}`).join("\n") : unique.join(" ");
  const close =
    tone === "formal" ? `Kind regards,\n${me.name}` : tone === "concise" ? firstName(me.name) : `Best,\n${firstName(me.name)}`;
  return [greeting, opener, body, close].filter(Boolean).join("\n\n");
}

// ── Daily briefing ──────────────────────────────────────────────────────────

export type Briefing = {
  headline: string;
  items: { tone: "good" | "warn" | "risk" | "info"; text: string; dealId?: string; threadId?: string }[];
};

export function buildBriefing(data: CrmData): Briefing {
  const openTasks = data.tasks.filter((task) => !task.done && task.due === "today");
  const risks = atRiskDeals(data.deals);
  const closing = data.deals
    .filter((deal) => (deal.stage === "negotiation" || deal.stage === "proposal") && deal.closeInDays >= 0 && deal.closeInDays <= 14)
    .sort((a, b) => a.closeInDays - b.closeInDays);
  const closingValue = closing.reduce((sum, deal) => sum + deal.value, 0);
  const unread = data.threads.filter((thread) => thread.unread);

  const items: Briefing["items"] = [];
  const ready = closing.find((deal) => scoreDeal(deal).level === "healthy");
  if (ready) {
    const thread = threadForDeal(ready, data.threads);
    items.push({
      tone: "good",
      text: `${getCompany(ready.companyId).name} is ready to move — ${formatMoney(ready.value)} ${formatCloseIn(ready.closeInDays).toLowerCase()}. ${thread ? `${firstName(getContact(thread.contactId).name)} is waiting on a reply.` : ready.nextStep}`,
      dealId: ready.id,
      threadId: thread?.id,
    });
  }
  const worst = risks[0];
  if (worst) {
    const factor = worst.health.factors.find((entry) => entry.impact < 0);
    items.push({
      tone: "risk",
      text: `${worst.deal.name} at ${getCompany(worst.deal.companyId).name} scores ${worst.health.score}${factor ? ` — ${factor.label.toLowerCase()}` : ""}.`,
      dealId: worst.deal.id,
    });
  }
  if (unread.length) {
    const names = unread.slice(0, 2).map((thread) => firstName(getContact(thread.contactId).name));
    items.push({
      tone: "warn",
      text: `${unread.length} unread ${unread.length === 1 ? "thread needs" : "threads need"} an answer, including ${names.join(" and ")}. Harbor has drafts ready.`,
      threadId: unread[0]?.id,
    });
  }
  const won = data.deals.filter((deal) => deal.stage === "won" && deal.closeInDays >= -3);
  if (won.length) {
    items.push({ tone: "info", text: `${won.map((deal) => getCompany(deal.companyId).name).join(", ")} signed this week. Kick off onboarding while momentum is high.` });
  }

  const headline = `${openTasks.length} ${openTasks.length === 1 ? "priority" : "priorities"} today, ${risks.length} ${risks.length === 1 ? "deal" : "deals"} to rescue, and ${formatMoney(closingValue)} closing in the next two weeks.`;
  return { headline, items };
}

// ── Assistant ───────────────────────────────────────────────────────────────

function riskReply(data: CrmData): AssistantReply {
  const risks = atRiskDeals(data.deals).slice(0, 3);
  const top = risks[0]?.deal;
  if (!top) {
    return { text: "Nothing is at risk right now — every open deal scores 70 or higher. Nice work keeping the pipeline warm.", dealIds: [], actions: [{ kind: "navigate", label: "Open pipeline", href: "/deals/" }] };
  }
  const lines = risks.map(({ deal, health }) => {
    const reason = health.factors.filter((factor) => factor.impact < 0).slice(0, 2).map((factor) => factor.label.toLowerCase());
    return `• ${getCompany(deal.companyId).name} · ${deal.name} — ${health.score}/100 (${reason.join(", ") || "momentum slowing"}).`;
  });
  // Ordered least healthy first, so `top` is the deal to rescue first.
  const contact = getContact(top.contactId);
  return {
    text: `${risks.length} open ${risks.length === 1 ? "deal is" : "deals are"} slipping. Together they're worth ${formatMoney(risks.reduce((sum, entry) => sum + entry.deal.value, 0))}.\n\n${lines.join("\n")}\n\nStart with ${getCompany(top.companyId).name}: ${suggestNextSteps(top)[0]?.toLowerCase() ?? "re-engage the buyer"}.`,
    dealIds: risks.map((entry) => entry.deal.id),
    actions: [
      { kind: "create-task", label: `Add task: call ${firstName(contact.name)}`, task: { title: `Re-engage ${contact.name} on ${top.name}`, kind: "call", due: "today", priority: "high", dealId: top.id, suggestedBy: "harbor" } },
      { kind: "open-deal", label: `Open ${getCompany(top.companyId).name}`, dealId: top.id },
    ],
  };
}

function todayReply(data: CrmData): AssistantReply {
  const open = data.tasks.filter((task) => !task.done && task.due === "today");
  const order = { high: 0, medium: 1, low: 2 } as const;
  open.sort((a, b) => order[a.priority] - order[b.priority]);
  const unread = data.threads.filter((thread) => thread.unread);
  const lines = open.slice(0, 4).map((task, index) => `${index + 1}. ${task.title}${task.priority === "high" ? " (high impact)" : ""}`);
  const text = open.length
    ? `Here's the order I'd tackle today:\n\n${lines.join("\n")}${unread.length ? `\n\nThen clear ${unread.length} unread ${unread.length === 1 ? "thread" : "threads"} — I've prepared drafts for each.` : ""}`
    : "Your task list for today is clear. Use the time to get ahead on next week's negotiations.";
  const dealIds = [...new Set(open.map((task) => task.dealId).filter((id): id is string => Boolean(id)))].slice(0, 2);
  const actions: AssistantAction[] = [{ kind: "navigate", label: "Open Today", href: "/" }];
  if (unread[0]) actions.push({ kind: "open-thread", label: "Open first unread thread", threadId: unread[0].id });
  return { text, dealIds, actions };
}

function draftFollowUp(data: CrmData, deal: Deal | undefined): AssistantReply {
  const target =
    deal ??
    [...data.deals].filter(isOpen).sort((a, b) => b.lastTouchDays - a.lastTouchDays)[0];
  if (!target) return { text: "There are no open deals to follow up on.", dealIds: [], actions: [] };
  const thread = threadForDeal(target, data.threads);
  const contact = getContact(target.contactId);
  const draft = thread
    ? draftReply(thread, "friendly")
    : `Hi ${firstName(contact.name)},\n\nWanted to pick up where we left off on ${target.name}. ${suggestNextSteps(target)[0] ?? "Is there anything blocking a decision?"} Would 20 minutes this week work to align on next steps?\n\nBest,\n${firstName(getRep(CURRENT_REP_ID).name)}`;
  const actions: AssistantAction[] = [{ kind: "copy", label: "Copy draft", text: draft }];
  if (thread) actions.unshift({ kind: "open-thread", label: "Open in Inbox", threadId: thread.id });
  actions.push({ kind: "create-task", label: "Remind me tomorrow", task: { title: `Check for ${firstName(contact.name)}'s reply on ${target.name}`, kind: "email", due: "tomorrow", priority: "medium", dealId: target.id, suggestedBy: "harbor" } });
  return {
    text: `Here's a follow-up for ${contact.name} at ${getCompany(target.companyId).name}${target.lastTouchDays > 5 ? `, who hasn't heard from us in ${target.lastTouchDays} days` : ""}:\n\n${draft}`,
    dealIds: [target.id],
    actions,
  };
}

function scoreReply(data: CrmData, deal: Deal | undefined): AssistantReply {
  if (!deal) {
    const ranked = data.deals.filter(isOpen).map((entry) => ({ deal: entry, health: scoreDeal(entry) })).sort((a, b) => b.health.score - a.health.score);
    return {
      text: `Here's every open deal by health score:\n\n${ranked.map(({ deal: entry, health }) => `• ${health.score} — ${getCompany(entry.companyId).name} · ${entry.name}`).join("\n")}\n\nAsk about a specific deal for the full breakdown.`,
      dealIds: [],
      actions: [{ kind: "navigate", label: "Open pipeline", href: "/deals/" }],
    };
  }
  const health = scoreDeal(deal);
  const factors = health.factors.map((factor) => `${factor.impact > 0 ? "+" : "−"}${Math.abs(factor.impact)}  ${factor.label}`).join("\n");
  const nextIndex = STAGE_ORDER.indexOf(deal.stage) + 1;
  const next = STAGE_ORDER[nextIndex];
  const actions: AssistantAction[] = [{ kind: "open-deal", label: "Open deal", dealId: deal.id }];
  const step = suggestNextSteps(deal)[0];
  if (step && deal.stage !== "won") {
    actions.push({ kind: "create-task", label: "Add suggested step as task", task: { title: step, kind: "todo", due: "today", priority: health.level === "risk" ? "high" : "medium", dealId: deal.id, suggestedBy: "harbor" } });
  }
  if (next && health.level === "healthy") actions.push({ kind: "move-stage", label: `Move to ${getStage(next).label}`, dealId: deal.id, stage: next });
  return {
    text: `${deal.name} at ${getCompany(deal.companyId).name} scores ${health.score}/100.\n\n${factors}\n\n${step ? `Suggested next step: ${step}.` : ""}`,
    dealIds: [deal.id],
    actions,
  };
}

function forecastReply(data: CrmData): AssistantReply {
  const totals = pipelineTotals(data.deals);
  const commit = data.deals.filter((deal) => deal.stage === "negotiation").reduce((sum, deal) => sum + deal.value, 0);
  const best = commit + data.deals.filter((deal) => deal.stage === "proposal").reduce((sum, deal) => sum + deal.value, 0);
  const quota = getRep(CURRENT_REP_ID).quota;
  return {
    text: `Quarter outlook:\n\n• Closed won: ${formatMoney(totals.wonValue)}\n• Commit (negotiation): ${formatMoney(commit)}\n• Best case (+ proposal): ${formatMoney(best)}\n• Weighted pipeline: ${formatMoney(totals.weighted)} across ${totals.openCount} open deals\n\nIf commit lands, the team is at ${Math.round(((totals.wonValue + commit) / quota) * 100)}% of Maya's ${formatMoney(quota)} quota line. The biggest swing is ${getCompany("lumen").name}'s clinical expansion.`,
    dealIds: [],
    actions: [
      { kind: "navigate", label: "Open reports", href: "/reports/" },
      { kind: "open-deal", label: "Open Lumen expansion", dealId: "d-lumen-clinical" },
    ],
  };
}

function moveReply(deal: Deal): AssistantReply {
  const next = STAGE_ORDER[STAGE_ORDER.indexOf(deal.stage) + 1];
  if (!next) return { text: `${deal.name} is already Closed Won. 🎉`, dealIds: [deal.id], actions: [{ kind: "open-deal", label: "Open deal", dealId: deal.id }] };
  const health = scoreDeal(deal);
  return {
    text: `${deal.name} is in ${getStage(deal.stage).label}. ${health.level === "healthy" ? "Signals support advancing it" : "Signals are mixed — consider fixing the open gaps first"}. Confirm below and I'll move it to ${getStage(next).label} and log the change.`,
    dealIds: [deal.id],
    actions: [
      { kind: "move-stage", label: `Move to ${getStage(next).label}`, dealId: deal.id, stage: next },
      { kind: "open-deal", label: "Review deal first", dealId: deal.id },
    ],
  };
}

function overviewReply(data: CrmData, deal: Deal | undefined): AssistantReply {
  if (deal) {
    const health = scoreDeal(deal);
    const contact = getContact(deal.contactId);
    return {
      text: `${deal.name} · ${getCompany(deal.companyId).name}\n\n${formatMoney(deal.value)} in ${getStage(deal.stage).label}, ${formatCloseIn(deal.closeInDays).toLowerCase()}. Health ${health.score}/100. Main contact is ${contact.name} (${contact.role}), last touched ${deal.lastTouchDays === 0 ? "today" : `${deal.lastTouchDays} days ago`}.\n\nNext step: ${deal.nextStep || "none set — I'd book one."}`,
      dealIds: [deal.id],
      actions: [
        { kind: "open-deal", label: "Open deal", dealId: deal.id },
        { kind: "navigate", label: "View company", href: "/companies/" },
      ],
    };
  }
  const totals = pipelineTotals(data.deals);
  return {
    text: `I can answer from your deals, inbox and tasks. Right now there are ${totals.openCount} open deals worth ${formatMoney(totals.openValue)} (${formatMoney(totals.weighted)} weighted), ${data.threads.filter((thread) => thread.unread).length} unread threads and ${data.tasks.filter((task) => !task.done).length} open tasks.\n\nTry asking which deals are at risk, what to focus on today, or for a follow-up draft.`,
    dealIds: [],
    actions: [{ kind: "navigate", label: "Open pipeline", href: "/deals/" }],
  };
}

/**
 * The single provider entry point for Ask Harbor. Replace the body with a
 * model call (send `prompt` plus the `data` snapshot as context and map the
 * response to `AssistantReply`) to connect a real LLM.
 */
export async function generateAssistantReply(prompt: string, data: CrmData): Promise<AssistantReply> {
  const thinking = Promise.withResolvers<void>();
  setTimeout(thinking.resolve, 520);
  await thinking.promise;
  const text = prompt.toLowerCase();
  const deal = matchDeal(prompt, data.deals);
  if (/\b(draft|follow[- ]?up|write|email|reply)\b/.test(text)) return draftFollowUp(data, deal);
  if (/\b(move|advance|promote)\b/.test(text) && deal) return moveReply(deal);
  if (/\b(score|health|healthy)\b/.test(text)) return scoreReply(data, deal);
  if (/\b(risk|risky|slipping|stuck|stalled)\b/.test(text)) return riskReply(data);
  if (/\b(today|focus|priorit\w*|plan|morning|first)\b/.test(text)) return todayReply(data);
  if (/\b(forecast|quarter|quota|revenue|pipeline|number)\b/.test(text)) return forecastReply(data);
  return overviewReply(data, deal);
}
