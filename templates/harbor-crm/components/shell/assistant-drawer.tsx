"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Check, RotateCcw, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CompanyMark } from "@/components/ui/avatar";
import { HarborMark } from "@/components/ui/harbor-logo";
import { ScoreRing } from "@/components/ui/score-ring";
import { PanelHeader, SidePanel } from "@/components/ui/side-panel";
import { StreamingText } from "@/components/ui/streaming-text";
import { SUGGESTED_PROMPTS } from "@/features/ai/provider";
import { getCompany, getStage } from "@/features/crm/data";
import { atRiskDeals, pipelineTotals, scoreDeal } from "@/features/crm/insights";
import { useCrm, type AssistantMessage } from "@/features/crm/store";
import type { Deal } from "@/features/crm/types";
import { EASE_OUT } from "@/lib/ease";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AssistantDrawer() {
  const { assistantOpen, setAssistantOpen } = useCrm();
  return (
    <SidePanel open={assistantOpen} onClose={() => setAssistantOpen(false)} label="Ask Harbor AI" className="max-w-[min(480px,100vw)]">
      <AssistantPanel onClose={() => setAssistantOpen(false)} />
    </SidePanel>
  );
}

function AssistantPanel({ onClose }: { onClose: () => void }) {
  const { data, assistantMessages, assistantThinking, askAssistant, clearAssistant } = useCrm();
  const [draft, setDraft] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);

  // Follow the answer as it streams, unless the reader scrolled up.
  useEffect(() => {
    const viewport = scroller.current;
    const inner = content.current;
    if (!viewport || !inner) return;
    let pinned = true;
    const onScroll = () => {
      pinned = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 48;
    };
    const observer = new ResizeObserver(() => {
      if (pinned) viewport.scrollTop = viewport.scrollHeight;
    });
    viewport.addEventListener("scroll", onScroll, { passive: true });
    observer.observe(inner);
    return () => {
      viewport.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  const submit = (text: string) => {
    if (!text.trim() || assistantThinking) return;
    askAssistant(text);
    setDraft("");
    textarea.current?.focus();
  };

  const totals = pipelineTotals(data.deals);
  const risks = atRiskDeals(data.deals).length;
  const unread = data.threads.filter((thread) => thread.unread).length;

  return (
    <>
      <PanelHeader onClose={onClose}>
        <div className="flex items-center gap-2.5">
          <HarborMark size={30} />
          <div className="min-w-0">
            <h2 className="flex items-center gap-1.5 text-[15px] font-semibold tracking-[-0.01em] text-ink">
              Ask Harbor
              <span className="rounded-full bg-accent-soft px-1.5 py-px text-[10.5px] font-semibold text-accent-ink">AI</span>
            </h2>
            <p className="text-[12px] text-ink-subtle">Answers from your deals, inbox and tasks</p>
          </div>
        </div>
      </PanelHeader>

      <div ref={scroller} className="scroll-quiet min-h-0 flex-1 overflow-y-auto">
        <div ref={content} className="flex flex-col gap-5 px-5 py-5">
          {assistantMessages.length === 0 ? (
            <div className="flex flex-col gap-5">
              <div className="rounded-2xl border border-line bg-sunken p-4">
                <p className="text-[13px] font-medium text-ink">Workspace at a glance</p>
                <dl className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { label: "Open pipeline", value: formatMoney(totals.openValue) },
                    { label: "At risk", value: String(risks) },
                    { label: "Unread", value: String(unread) },
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-xl bg-surface px-3 py-2.5 shadow-card ring-1 ring-line">
                      <dt className="text-[11px] text-ink-subtle">{stat.label}</dt>
                      <dd className="mt-0.5 text-[17px] font-semibold tabular tracking-[-0.02em] text-ink">{stat.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div>
                <p className="mb-2 text-[12px] font-medium text-ink-subtle">Try asking</p>
                <div className="flex flex-col gap-1.5">
                  {SUGGESTED_PROMPTS.map((prompt, index) => (
                    <motion.button
                      key={prompt}
                      type="button"
                      onClick={() => submit(prompt)}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.06 * index, duration: 0.3, ease: EASE_OUT }}
                      className="group flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-left text-[13.5px] text-ink shadow-card transition-colors hover:border-accent/35 hover:bg-accent-soft/40"
                    >
                      <Sparkles className="size-3.5 shrink-0 text-accent/70 transition-colors group-hover:text-accent" />
                      {prompt}
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            assistantMessages.map((message) => <MessageRow key={message.id} message={message} />)
          )}
          <AnimatePresence>
            {assistantThinking ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                className="flex items-center gap-2.5"
                role="status"
              >
                <HarborMark size={24} />
                <span className="ai-shimmer text-[13.5px] font-medium">Reading your workspace…</span>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      <div className="border-t border-line p-3">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit(draft);
          }}
          className="flex items-end gap-2 rounded-2xl border border-line bg-surface p-2 shadow-card transition-[border-color,box-shadow] focus-within:border-accent/50 focus-within:ring-4 focus-within:ring-accent/10"
        >
          <label htmlFor="assistant-input" className="sr-only">
            Ask Harbor a question
          </label>
          <textarea
            id="assistant-input"
            ref={textarea}
            rows={1}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                submit(draft);
              }
            }}
            placeholder="Ask about deals, risks, follow-ups…"
            className="max-h-32 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-[14px] text-ink outline-none [field-sizing:content]"
          />
          <button
            type="submit"
            disabled={!draft.trim() || assistantThinking}
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-white transition-[background-color,opacity] hover:bg-accent-hover disabled:opacity-40"
            aria-label="Send question"
          >
            <ArrowUp className="size-4" />
          </button>
        </form>
        <div className="mt-2 flex items-center justify-between px-1 text-[11.5px] text-ink-subtle">
          <span>Harbor proposes; nothing changes until you confirm.</span>
          {assistantMessages.length ? (
            <button type="button" onClick={clearAssistant} className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-ink/5 hover:text-ink">
              <RotateCcw className="size-3" />
              New chat
            </button>
          ) : null}
        </div>
      </div>
    </>
  );
}

function MessageRow({ message }: { message: AssistantMessage }) {
  const { data, finishStreaming, runAssistantAction, openDeal, setAssistantOpen } = useCrm();
  const reduce = useReducedMotion();

  if (message.role === "user") {
    return (
      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE_OUT }}
        className="ml-10 self-end rounded-2xl rounded-br-md bg-ink px-3.5 py-2 text-[13.5px] text-white"
      >
        {message.text}
      </motion.div>
    );
  }

  const deals = message.dealIds
    .map((id) => data.deals.find((deal) => deal.id === id))
    .filter((deal): deal is Deal => Boolean(deal));

  return (
    <div className="flex gap-2.5">
      <HarborMark size={24} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <StreamingText
          text={message.text}
          stream={!message.streamed}
          onDone={message.streamed ? undefined : () => finishStreaming(message.id)}
          className="block text-[13.5px] leading-[1.6] text-ink"
        />
        <AnimatePresence>
          {message.streamed ? (
            <motion.div
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className="mt-3 flex flex-col gap-2"
            >
              {deals.map((deal) => {
                const company = getCompany(deal.companyId);
                const health = scoreDeal(deal);
                return (
                  <button
                    key={deal.id}
                    type="button"
                    onClick={() => {
                      setAssistantOpen(false);
                      openDeal(deal.id);
                    }}
                    className="flex items-center gap-3 rounded-xl border border-line bg-surface p-2.5 text-left shadow-card transition-colors hover:border-line-strong hover:bg-sunken"
                  >
                    <CompanyMark name={company.name} color={company.color} size={30} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-ink">{deal.name}</span>
                      <span className="block truncate text-[12px] text-ink-subtle">
                        {company.name} · {formatMoney(deal.value)} · {getStage(deal.stage).label}
                      </span>
                    </span>
                    <ScoreRing score={health.score} size={34} stroke={3} />
                  </button>
                );
              })}
              {message.actions.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {message.actions.map((action, index) => {
                    const applied = message.applied.includes(index);
                    return (
                      <button
                        key={`${action.kind}-${action.label}`}
                        type="button"
                        disabled={applied}
                        onClick={() => runAssistantAction(message.id, index)}
                        className={cn(
                          "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[12.5px] font-medium transition-colors",
                          applied
                            ? "border-good/25 bg-good-soft text-good"
                            : index === 0
                              ? "border-accent bg-accent text-white hover:bg-accent-hover"
                              : "border-line bg-surface text-ink hover:bg-sunken",
                        )}
                      >
                        {applied ? <Check className="size-3.5" /> : null}
                        {action.label}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
