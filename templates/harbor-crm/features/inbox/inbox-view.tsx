"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowUpRight, Building2, Mail, Phone, Send, Sparkles, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar, CompanyMark } from "@/components/ui/avatar";
import { HealthBadge, StageBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { Segmented } from "@/components/ui/segmented";
import { draftReply, summarizeThread, type DraftTone } from "@/features/ai/provider";
import { CURRENT_REP_ID, getCompany, getContact, getRep } from "@/features/crm/data";
import { scoreDeal } from "@/features/crm/insights";
import { useCrm } from "@/features/crm/store";
import type { Thread } from "@/features/crm/types";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import { formatDaysAgo, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

type Filter = "all" | "unread";
const DAYS: Thread["day"][] = ["Today", "Yesterday", "Earlier this week"];

export function InboxView() {
  const { data, selectedThreadId, selectThread, markThreadRead } = useCrm();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [mobilePane, setMobilePane] = useState<"list" | "thread">("list");

  const term = query.trim().toLowerCase();
  const threads = data.threads.filter((thread) => {
    if (filter === "unread" && !thread.unread) return false;
    if (!term) return true;
    const contact = getContact(thread.contactId);
    const haystack = `${thread.subject} ${contact.name} ${getCompany(contact.companyId).name} ${thread.messages.map((message) => message.body).join(" ")}`;
    return haystack.toLowerCase().includes(term);
  });
  const active = data.threads.find((thread) => thread.id === selectedThreadId) ?? data.threads[0];
  const unread = data.threads.filter((thread) => thread.unread).length;

  // Opening a thread marks it read.
  const activeId = active?.id;
  useEffect(() => {
    if (activeId) markThreadRead(activeId);
  }, [activeId, markThreadRead]);

  return (
    <div className="flex h-[calc(100dvh-56px)] min-h-[560px] lg:h-dvh">
      <section
        aria-label="Threads"
        className={cn("flex w-full shrink-0 flex-col border-r border-line bg-canvas md:w-[340px]", mobilePane === "thread" && "hidden md:flex")}
      >
        <div className="flex flex-col gap-3 px-4 pb-3 pt-5">
          <div className="flex items-center justify-between">
            <h1 className="text-[22px] font-semibold tracking-[-0.03em] text-ink">Inbox</h1>
            <Segmented<Filter>
              id="inbox-filter"
              label="Filter threads"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All" },
                { value: "unread", label: "Unread", count: unread },
              ]}
            />
          </div>
          <SearchInput value={query} onChange={setQuery} label="Search inbox" placeholder="Search people, subjects, messages…" />
        </div>
        <div className="scroll-quiet min-h-0 flex-1 overflow-y-auto px-2 pb-4">
          {threads.length === 0 ? <p className="px-4 py-10 text-center text-[13px] text-ink-subtle">No threads match.</p> : null}
          {DAYS.map((day) => {
            const group = threads.filter((thread) => thread.day === day);
            if (!group.length) return null;
            return (
              <div key={day} className="mt-2">
                <p className="px-3 pb-1 pt-2 text-[11px] font-medium uppercase tracking-[0.06em] text-ink-subtle">{day}</p>
                <ul className="flex flex-col gap-0.5">
                  {group.map((thread) => (
                    <ThreadItem
                      key={thread.id}
                      thread={thread}
                      active={thread.id === active?.id}
                      onSelect={() => {
                        selectThread(thread.id);
                        setMobilePane("thread");
                      }}
                    />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-label="Conversation" className={cn("min-w-0 flex-1 flex-col bg-surface", mobilePane === "list" ? "hidden md:flex" : "flex")}>
        {active ? <ThreadView key={active.id} thread={active} onBack={() => setMobilePane("list")} /> : null}
      </section>

      {active ? <ContactAside thread={active} /> : null}
    </div>
  );
}

function ThreadItem({ thread, active, onSelect }: { thread: Thread; active: boolean; onSelect: () => void }) {
  const contact = getContact(thread.contactId);
  const company = getCompany(contact.companyId);
  const last = thread.messages.at(-1);
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={active ? "true" : undefined}
        className={cn("relative flex w-full gap-3 rounded-xl px-3 py-2.5 text-left transition-colors", active ? "" : "hover:bg-ink/[0.035]")}
      >
        {active ? (
          <motion.span layoutId="inbox-active" className="absolute inset-0 rounded-xl border border-line bg-surface shadow-card" transition={SPRING_LAYOUT} />
        ) : null}
        <span className="relative">
          <Avatar name={contact.name} size={34} />
          {thread.unread ? <span className="absolute -left-1 top-0 size-2.5 rounded-full border-2 border-canvas bg-accent" title="Unread" /> : null}
        </span>
        <span className="relative min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className={cn("truncate text-[13.5px]", thread.unread ? "font-semibold text-ink" : "font-medium text-ink")}>{contact.name}</span>
            <span className="ml-auto shrink-0 text-[11px] text-ink-subtle">{last?.time.replace(/^Yesterday /, "")}</span>
          </span>
          <span className="block truncate text-[12px] text-ink-subtle">{company.name}</span>
          <span className={cn("mt-0.5 block truncate text-[13px]", thread.unread ? "text-ink" : "text-ink-muted")}>{thread.subject}</span>
          <span className="mt-0.5 line-clamp-1 text-[12.5px] text-ink-subtle">
            {last?.from === "me" ? "You: " : ""}
            {last?.body}
          </span>
        </span>
      </button>
    </li>
  );
}

const TONES: { value: DraftTone; label: string }[] = [
  { value: "friendly", label: "Friendly" },
  { value: "concise", label: "Concise" },
  { value: "formal", label: "Formal" },
];

// Drafts survive switching between threads for the session.
const draftCache = new Map<string, string>();

function ThreadView({ thread, onBack }: { thread: Thread; onBack: () => void }) {
  const { data, settings, sendReply, notify, openDeal } = useCrm();
  const reduce = useReducedMotion();
  const contact = getContact(thread.contactId);
  const company = getCompany(contact.companyId);
  const deal = thread.dealId ? data.deals.find((entry) => entry.id === thread.dealId) : undefined;
  const summary = summarizeThread(thread);
  const me = getRep(CURRENT_REP_ID).name;
  const [tone, setTone] = useState<DraftTone>(settings.draftTone);
  const [body, setBody] = useState(() => draftCache.get(thread.id) ?? "");
  const [streaming, setStreaming] = useState(false);
  const timer = useRef<number | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    draftCache.set(thread.id, body);
  }, [thread.id, body]);

  useEffect(() => () => {
    if (timer.current) window.clearInterval(timer.current);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll when message count changes
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [thread.messages.length]);

  const stopStreaming = () => {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
    setStreaming(false);
  };

  const generate = (nextTone = tone) => {
    stopStreaming();
    const text = draftReply(thread, nextTone);
    if (reduce) {
      setBody(text);
      textarea.current?.focus();
      return;
    }
    const tokens = text.split(/(\s+)/);
    let shown = 0;
    setBody("");
    setStreaming(true);
    timer.current = window.setInterval(() => {
      shown = Math.min(tokens.length, shown + 2);
      setBody(tokens.slice(0, shown).join(""));
      if (shown >= tokens.length) {
        stopStreaming();
        textarea.current?.focus();
      }
    }, 22);
  };

  const send = () => {
    const text = body.trim();
    if (!text || streaming) return;
    sendReply(thread.id, text);
    setBody("");
    notify(`Reply sent to ${contact.name}.`);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-start gap-3 border-b border-line px-4 py-4 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="-ml-1 grid size-8 shrink-0 place-items-center rounded-lg text-ink-muted hover:bg-ink/5 md:hidden"
          aria-label="Back to threads"
        >
          <ArrowLeft className="size-4" />
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[17px] font-semibold tracking-[-0.02em] text-ink">{thread.subject}</h2>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-[13px] text-ink-muted">
            {contact.name} · <CompanyMark name={company.name} color={company.color} size={14} /> {company.name}
          </p>
        </div>
        {deal ? (
          <button
            type="button"
            onClick={() => openDeal(deal.id)}
            className="hidden shrink-0 items-center gap-2 rounded-xl border border-line bg-surface px-2.5 py-1.5 text-left shadow-card transition-colors hover:bg-sunken sm:flex"
          >
            <span className="text-[12.5px] font-medium text-ink">{formatMoney(deal.value)}</span>
            <StageBadge stage={deal.stage} />
            <ArrowUpRight className="size-3.5 text-ink-subtle" />
          </button>
        ) : null}
      </header>

      <div className="scroll-quiet min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        {settings.autoSummaries ? (
          <motion.section
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
            aria-label="Harbor summary"
            className="rounded-2xl border border-accent/15 bg-[linear-gradient(135deg,rgb(0_112_243/0.07),rgb(0_112_243/0.02))] p-4"
          >
            <div className="flex items-start gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-accent text-white">
                <Sparkles className="size-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-accent-ink">Harbor summary</p>
                <p className="mt-0.5 text-[13.5px] leading-relaxed text-ink">{summary.summary}</p>
                {summary.asks.length ? (
                  <ul className="mt-2.5 flex flex-col gap-1.5">
                    {summary.asks.map((ask) => (
                      <li key={ask} className="flex gap-2 text-[12.5px] text-ink-muted">
                        <span className="mt-[7px] size-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                        {ask}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              <Button variant="primary" size="sm" onClick={() => generate()} disabled={streaming} className="hidden sm:inline-flex">
                <Sparkles className="size-3.5" />
                Draft reply
              </Button>
            </div>
          </motion.section>
        ) : null}

        <ol className="mt-5 flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {thread.messages.map((message) => {
              const mine = message.from === "me";
              return (
                <motion.li
                  key={message.id}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                  className={cn("flex max-w-[640px] gap-3", mine && "ml-auto flex-row-reverse")}
                >
                  <Avatar name={message.authorName} size={30} color={mine ? "#0070f3" : undefined} />
                  <div className={cn("min-w-0", mine && "text-right")}>
                    <p className="text-[12px] text-ink-subtle">
                      <span className="font-medium text-ink">{mine && message.authorName === me ? "You" : message.authorName}</span> · {message.time}
                    </p>
                    <p
                      className={cn(
                        "mt-1 inline-block whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-left text-[13.5px] leading-relaxed",
                        mine ? "rounded-tr-md bg-accent-soft text-ink" : "rounded-tl-md border border-line bg-surface text-ink shadow-card",
                      )}
                    >
                      {message.body}
                    </p>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
        <div ref={bottom} />
      </div>

      <div className="border-t border-line bg-surface px-4 py-3 sm:px-6">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
          className={cn(
            "rounded-2xl border bg-surface shadow-card transition-[border-color,box-shadow]",
            streaming ? "border-accent/40 ring-4 ring-accent/10" : "border-line focus-within:border-accent/50 focus-within:ring-4 focus-within:ring-accent/10",
          )}
        >
          <label htmlFor="reply-body" className="sr-only">
            Reply to {contact.name}
          </label>
          <textarea
            id="reply-body"
            ref={textarea}
            rows={4}
            value={body}
            readOnly={streaming}
            onChange={(event) => setBody(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                send();
              }
            }}
            placeholder={`Reply to ${contact.name.split(" ")[0]}… or let Harbor draft it`}
            className="block max-h-64 min-h-24 w-full resize-none bg-transparent px-4 pt-3 text-[13.5px] leading-relaxed text-ink outline-none [field-sizing:content]"
          />
          <div className="flex flex-wrap items-center gap-2 px-2 pb-2 pt-1">
            {streaming ? (
              <Button size="sm" onClick={stopStreaming}>
                <Square className="size-3 fill-current" />
                Stop
              </Button>
            ) : (
              <Button variant="soft" size="sm" onClick={() => generate()}>
                <Sparkles className="size-3.5" />
                {body.trim() ? "Redraft" : "AI draft"}
              </Button>
            )}
            <Segmented<DraftTone>
              id="draft-tone"
              label="Draft tone"
              value={tone}
              onChange={(next) => {
                setTone(next);
                if (body.trim()) generate(next);
              }}
              options={TONES}
            />
            <span className="ml-auto hidden text-[11.5px] text-ink-subtle sm:inline">⌘ Enter to send</span>
            <Button type="submit" variant="primary" size="sm" disabled={!body.trim() || streaming}>
              <Send className="size-3.5" />
              Send
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ContactAside({ thread }: { thread: Thread }) {
  const { data, openDeal } = useCrm();
  const contact = getContact(thread.contactId);
  const company = getCompany(contact.companyId);
  const deals = data.deals.filter((deal) => deal.companyId === company.id);
  return (
    <aside aria-label="Contact details" className="hidden w-[300px] shrink-0 flex-col gap-5 overflow-y-auto border-l border-line bg-canvas px-5 py-6 2xl:flex">
      <div className="flex flex-col items-center text-center">
        <Avatar name={contact.name} size={64} />
        <p className="mt-3 text-[15px] font-semibold text-ink">{contact.name}</p>
        <p className="text-[12.5px] text-ink-subtle">{contact.role}</p>
        <div className="mt-3 flex gap-1.5">
          <a href={`mailto:${contact.email}`} className="grid size-8 place-items-center rounded-lg border border-line bg-surface text-ink-muted shadow-card hover:text-ink" aria-label={`Email ${contact.name}`}>
            <Mail className="size-3.5" />
          </a>
          <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="grid size-8 place-items-center rounded-lg border border-line bg-surface text-ink-muted shadow-card hover:text-ink" aria-label={`Call ${contact.name}`}>
            <Phone className="size-3.5" />
          </a>
        </div>
      </div>
      <dl className="flex flex-col gap-2.5 text-[12.5px]">
        <div className="flex justify-between gap-2">
          <dt className="text-ink-subtle">Email</dt>
          <dd className="truncate text-ink">{contact.email}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-ink-subtle">Location</dt>
          <dd className="text-ink">{contact.location}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-ink-subtle">Last touch</dt>
          <dd className="text-ink">{formatDaysAgo(contact.lastTouchDays)}</dd>
        </div>
      </dl>
      <div className="rounded-xl border border-line bg-surface p-3 shadow-card">
        <p className="flex items-center gap-2 text-[13px] font-medium text-ink">
          <CompanyMark name={company.name} color={company.color} size={20} />
          {company.name}
        </p>
        <p className="mt-1 flex items-center gap-1 text-[12px] text-ink-subtle">
          <Building2 className="size-3" />
          {company.industry} · {company.employees.toLocaleString("en-US")} people
        </p>
      </div>
      <div>
        <p className="mb-2 text-[12px] font-medium text-ink-subtle">Deals</p>
        <ul className="flex flex-col gap-1.5">
          {deals.map((deal) => (
            <li key={deal.id}>
              <button
                type="button"
                onClick={() => openDeal(deal.id)}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] transition-colors hover:bg-ink/[0.04]"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink">{deal.name}</span>
                  <span className="text-ink-subtle">{formatMoney(deal.value)}</span>
                </span>
                <HealthBadge score={scoreDeal(deal).score} compact />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
