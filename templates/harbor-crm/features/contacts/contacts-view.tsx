"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUp, Mail, MapPin, MessageSquare, Phone, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, CompanyMark } from "@/components/ui/avatar";
import { Badge, StageBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScoreRing } from "@/components/ui/score-ring";
import { SearchInput } from "@/components/ui/search-input";
import { Segmented } from "@/components/ui/segmented";
import { PanelHeader, SidePanel } from "@/components/ui/side-panel";
import { PageContainer, PageHeader } from "@/components/shell/page-header";
import { CONTACTS, CURRENT_REP_ID, getCompany, getRep } from "@/features/crm/data";
import { isOpen, scoreDeal } from "@/features/crm/insights";
import { useCrm } from "@/features/crm/store";
import type { Contact, ContactStatus, CrmData } from "@/features/crm/types";
import { EASE_OUT } from "@/lib/ease";
import { formatDaysAgo, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

type View = "all" | "champions" | "follow-up" | "mine";
type SortKey = "name" | "company" | "lastTouch" | "value";

const STATUS_STYLE: Record<ContactStatus, { label: string; className: string }> = {
  champion: { label: "Champion", className: "border-good/20 bg-good-soft text-good" },
  engaged: { label: "Engaged", className: "border-accent/20 bg-accent-soft text-accent-ink" },
  new: { label: "New", className: "border-line bg-sunken text-ink-muted" },
  cold: { label: "Cold", className: "border-warn/20 bg-warn-soft text-warn" },
};

function openValue(contact: Contact, data: CrmData) {
  return data.deals.filter((deal) => deal.contactId === contact.id && isOpen(deal)).reduce((sum, deal) => sum + deal.value, 0);
}

export function ContactsView() {
  const { data } = useCrm();
  const reduce = useReducedMotion();
  const [query, setQuery] = useState("");
  const [view, setView] = useState<View>("all");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "lastTouch", dir: 1 });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const term = query.trim().toLowerCase();
  const rows = CONTACTS.filter((contact) => {
    if (view === "champions" && contact.status !== "champion") return false;
    if (view === "follow-up" && contact.lastTouchDays <= 7) return false;
    if (view === "mine" && contact.ownerId !== CURRENT_REP_ID) return false;
    if (!term) return true;
    const company = getCompany(contact.companyId);
    return [contact.name, contact.role, contact.email, company.name].some((value) => value.toLowerCase().includes(term));
  })
    .map((contact) => ({ contact, company: getCompany(contact.companyId), value: openValue(contact, data) }))
    .sort((a, b) => {
      const order =
        sort.key === "name"
          ? a.contact.name.localeCompare(b.contact.name)
          : sort.key === "company"
            ? a.company.name.localeCompare(b.company.name)
            : sort.key === "lastTouch"
              ? a.contact.lastTouchDays - b.contact.lastTouchDays
              : a.value - b.value;
      return order * sort.dir;
    });

  const counts = {
    all: CONTACTS.length,
    champions: CONTACTS.filter((contact) => contact.status === "champion").length,
    "follow-up": CONTACTS.filter((contact) => contact.lastTouchDays > 7).length,
    mine: CONTACTS.filter((contact) => contact.ownerId === CURRENT_REP_ID).length,
  };
  const selected = CONTACTS.find((contact) => contact.id === selectedId);

  const header = (key: SortKey, label: string, align: "left" | "right" = "left") => {
    const active = sort.key === key;
    const Arrow = sort.dir === 1 ? ArrowUp : ArrowDown;
    return (
      <th scope="col" aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : undefined} className={cn("px-4 py-2.5 font-medium", align === "right" && "text-right")}>
        <button
          type="button"
          onClick={() => setSort((current) => ({ key, dir: current.key === key ? (current.dir === 1 ? -1 : 1) : key === "value" ? -1 : 1 }))}
          className={cn("inline-flex items-center gap-1 rounded hover:text-ink", active && "text-ink")}
        >
          {label}
          {active ? <Arrow className="size-3" /> : null}
        </button>
      </th>
    );
  };

  return (
    <PageContainer>
      <PageHeader title="Contacts" description="Everyone you sell to, with the last touch and open pipeline Harbor tracks for each." />

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Segmented<View>
          id="contact-view"
          label="Saved views"
          value={view}
          onChange={setView}
          options={[
            { value: "all", label: "All", count: counts.all },
            { value: "champions", label: "Champions", count: counts.champions },
            { value: "follow-up", label: "Needs follow-up", count: counts["follow-up"] },
            { value: "mine", label: "My contacts", count: counts.mine },
          ]}
        />
        <SearchInput value={query} onChange={setQuery} label="Search contacts" placeholder="Search name, company, email…" className="w-full sm:ml-auto sm:w-72" />
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
        <div className="scroll-quiet overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-[13.5px]">
            <thead className="border-b border-line bg-sunken text-[12px] text-ink-subtle">
              <tr>
                {header("name", "Name")}
                {header("company", "Company")}
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Status
                </th>
                {header("lastTouch", "Last touch")}
                {header("value", "Open deals", "right")}
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Owner
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map(({ contact, company, value }, index) => {
                const owner = getRep(contact.ownerId);
                return (
                  <motion.tr
                    key={contact.id}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: Math.min(index, 10) * 0.02, duration: 0.25, ease: EASE_OUT }}
                    onClick={() => setSelectedId(contact.id)}
                    className={cn("cursor-pointer transition-colors hover:bg-ink/[0.025]", selectedId === contact.id && "bg-accent-soft/50")}
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={contact.name} size={32} />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedId(contact.id);
                            }}
                            className="block truncate text-left font-medium text-ink hover:text-accent"
                          >
                            {contact.name}
                          </button>
                          <p className="truncate text-[12px] text-ink-subtle">{contact.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="flex items-center gap-2 text-ink">
                        <CompanyMark name={company.name} color={company.color} size={20} />
                        {company.name}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge className={STATUS_STYLE[contact.status].className}>{STATUS_STYLE[contact.status].label}</Badge>
                    </td>
                    <td className={cn("px-4 py-2.5 tabular", contact.lastTouchDays > 7 ? "text-warn" : "text-ink-muted")}>
                      {formatDaysAgo(contact.lastTouchDays)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-medium tabular text-ink">{value ? formatMoney(value) : <span className="text-ink-subtle">—</span>}</td>
                    <td className="px-4 py-2.5">
                      <span className="flex items-center gap-2 text-ink-muted">
                        <Avatar name={owner.name} color={owner.color} size={20} />
                        {owner.name.split(" ")[0]}
                      </span>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rows.length === 0 ? <p className="px-4 py-12 text-center text-[13.5px] text-ink-subtle">No contacts match this view.</p> : null}
        <p className="border-t border-line px-4 py-2.5 text-[12px] text-ink-subtle">
          {rows.length} of {CONTACTS.length} contacts
        </p>
      </div>

      <SidePanel open={Boolean(selected)} onClose={() => setSelectedId(null)} label={selected ? `Contact: ${selected.name}` : "Contact"}>
        {selected ? <ContactDetail key={selected.id} contact={selected} onClose={() => setSelectedId(null)} /> : null}
      </SidePanel>
    </PageContainer>
  );
}

function ContactDetail({ contact, onClose }: { contact: Contact; onClose: () => void }) {
  const { data, openDeal, selectThread, askAssistant } = useCrm();
  const router = useRouter();
  const company = getCompany(contact.companyId);
  const owner = getRep(contact.ownerId);
  const deals = data.deals.filter((deal) => deal.contactId === contact.id);
  const threads = data.threads.filter((thread) => thread.contactId === contact.id);
  const colleagues = CONTACTS.filter((entry) => entry.companyId === contact.companyId && entry.id !== contact.id);

  return (
    <>
      <PanelHeader onClose={onClose}>
        <div className="flex items-center gap-3">
          <Avatar name={contact.name} size={48} />
          <div className="min-w-0">
            <h2 className="truncate text-[18px] font-semibold tracking-[-0.02em] text-ink">{contact.name}</h2>
            <p className="flex items-center gap-1.5 truncate text-[13px] text-ink-muted">
              {contact.role} at
              <CompanyMark name={company.name} color={company.color} size={14} />
              {company.name}
            </p>
          </div>
        </div>
      </PanelHeader>
      <div className="scroll-quiet min-h-0 flex-1 overflow-y-auto px-5 py-5">
        <div className="flex flex-wrap gap-2">
          <a href={`mailto:${contact.email}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-[13px] font-medium text-ink shadow-card hover:bg-sunken">
            <Mail className="size-3.5" />
            Email
          </a>
          <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-[13px] font-medium text-ink shadow-card hover:bg-sunken">
            <Phone className="size-3.5" />
            Call
          </a>
          <Button
            variant="soft"
            size="sm"
            onClick={() => {
              onClose();
              askAssistant(`Draft a follow-up for ${company.name}`);
            }}
          >
            <Sparkles className="size-3.5" />
            Draft with Harbor
          </Button>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line text-[13px]">
          {[
            { label: "Email", value: contact.email },
            { label: "Phone", value: contact.phone },
            { label: "Location", value: contact.location },
            { label: "Last touch", value: formatDaysAgo(contact.lastTouchDays) },
            { label: "Status", value: STATUS_STYLE[contact.status].label },
            { label: "Owner", value: owner.name },
          ].map((item) => (
            <div key={item.label} className="min-w-0 bg-surface px-3 py-2.5">
              <dt className="text-[11.5px] text-ink-subtle">{item.label}</dt>
              <dd className="mt-0.5 truncate text-ink">{item.value}</dd>
            </div>
          ))}
        </dl>

        <section className="mt-6" aria-labelledby="contact-deals">
          <h3 id="contact-deals" className="mb-2 text-[13px] font-semibold text-ink">
            Deals
          </h3>
          {deals.length ? (
            <ul className="flex flex-col gap-2">
              {deals.map((deal) => (
                <li key={deal.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      openDeal(deal.id);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl border border-line bg-surface p-3 text-left shadow-card transition-colors hover:border-line-strong hover:bg-sunken"
                  >
                    <ScoreRing score={scoreDeal(deal).score} size={36} stroke={3} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-medium text-ink">{deal.name}</span>
                      <span className="mt-1 block">
                        <StageBadge stage={deal.stage} />
                      </span>
                    </span>
                    <span className="text-[13.5px] font-semibold tabular text-ink">{formatMoney(deal.value)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-[13px] text-ink-subtle">No deals linked to {contact.name.split(" ")[0]} yet.</p>
          )}
        </section>

        {threads.length ? (
          <section className="mt-6" aria-labelledby="contact-threads">
            <h3 id="contact-threads" className="mb-2 text-[13px] font-semibold text-ink">
              Conversations
            </h3>
            <ul className="flex flex-col gap-1.5">
              {threads.map((thread) => (
                <li key={thread.id}>
                  <button
                    type="button"
                    onClick={() => {
                      selectThread(thread.id);
                      onClose();
                      router.push("/inbox/");
                    }}
                    className="flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-ink/[0.04]"
                  >
                    <MessageSquare className="mt-0.5 size-4 shrink-0 text-ink-subtle" />
                    <span className="min-w-0">
                      <span className="block truncate text-[13.5px] font-medium text-ink">{thread.subject}</span>
                      <span className="block truncate text-[12.5px] text-ink-subtle">{thread.messages.at(-1)?.body}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {colleagues.length ? (
          <section className="mt-6" aria-labelledby="contact-colleagues">
            <h3 id="contact-colleagues" className="mb-2 text-[13px] font-semibold text-ink">
              Also at {company.name}
            </h3>
            <ul className="flex flex-col gap-2">
              {colleagues.map((entry) => (
                <li key={entry.id} className="flex items-center gap-2.5 text-[13px]">
                  <Avatar name={entry.name} size={26} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-ink">{entry.name}</span>
                    <span className="block truncate text-[12px] text-ink-subtle">{entry.role}</span>
                  </span>
                  <span className="flex items-center gap-1 text-[12px] text-ink-subtle">
                    <MapPin className="size-3" />
                    {entry.location.split(",")[0]}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </>
  );
}
