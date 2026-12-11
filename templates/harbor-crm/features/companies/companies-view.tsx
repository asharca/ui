"use client";

import { motion, useReducedMotion } from "motion/react";
import { Building2, Globe, LayoutGrid, MapPin, Sparkles, Table2, Users } from "lucide-react";
import { useState } from "react";
import { Avatar, AvatarStack, CompanyMark } from "@/components/ui/avatar";
import { Badge, HealthBadge, StageBadge } from "@/components/ui/badge";
import { ScoreRing } from "@/components/ui/score-ring";
import { SearchInput } from "@/components/ui/search-input";
import { Segmented } from "@/components/ui/segmented";
import { PanelHeader, SidePanel } from "@/components/ui/side-panel";
import { PageContainer, PageHeader } from "@/components/shell/page-header";
import { COMPANIES, CONTACTS, getContact, getRep } from "@/features/crm/data";
import { isOpen, scoreDeal } from "@/features/crm/insights";
import { useCrm } from "@/features/crm/store";
import type { Company, Deal } from "@/features/crm/types";
import { EASE_OUT } from "@/lib/ease";
import { formatMoney } from "@/lib/format";

type Layout = "cards" | "table";
type Tier = "all" | Company["tier"];

type AccountRow = {
  company: Company;
  deals: Deal[];
  open: Deal[];
  pipeline: number;
  /** Mean health of open deals; customers with nothing open read as healthy. */
  health: number;
  contacts: string[];
};

function buildRows(deals: Deal[]): AccountRow[] {
  return COMPANIES.map((company) => {
    const companyDeals = deals.filter((deal) => deal.companyId === company.id);
    const open = companyDeals.filter(isOpen);
    const health = open.length
      ? Math.round(open.reduce((sum, deal) => sum + scoreDeal(deal).score, 0) / open.length)
      : companyDeals.length
        ? 92
        : 50;
    return {
      company,
      deals: companyDeals,
      open,
      pipeline: open.reduce((sum, deal) => sum + deal.value, 0),
      health,
      contacts: CONTACTS.filter((contact) => contact.companyId === company.id).map((contact) => contact.name),
    };
  });
}

export function CompaniesView() {
  const { data } = useCrm();
  const reduce = useReducedMotion();
  const [layout, setLayout] = useState<Layout>("cards");
  const [tier, setTier] = useState<Tier>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const term = query.trim().toLowerCase();
  const allRows = buildRows(data.deals);
  const rows = allRows
    .filter(({ company }) => (tier === "all" || company.tier === tier) && (!term || `${company.name} ${company.industry} ${company.location}`.toLowerCase().includes(term)))
    .sort((a, b) => b.company.arr + b.pipeline - (a.company.arr + a.pipeline));
  const totalArr = COMPANIES.reduce((sum, company) => sum + company.arr, 0);
  const selected = allRows.find((row) => row.company.id === selectedId);

  return (
    <PageContainer>
      <PageHeader
        title="Companies"
        description={
          <>
            {COMPANIES.length} accounts · <span className="font-medium tabular text-ink">{formatMoney(totalArr)}</span> ARR under management
          </>
        }
      />
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Segmented<Tier>
          id="company-tier"
          label="Account tier"
          value={tier}
          onChange={setTier}
          options={[
            { value: "all", label: "All" },
            { value: "Enterprise", label: "Enterprise" },
            { value: "Mid-market", label: "Mid-market" },
            { value: "Startup", label: "Startup" },
          ]}
        />
        <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
          <SearchInput value={query} onChange={setQuery} label="Search companies" placeholder="Search accounts…" className="flex-1 sm:w-64" />
          <Segmented<Layout>
            id="company-layout"
            label="Layout"
            iconOnly
            value={layout}
            onChange={setLayout}
            options={[
              { value: "cards", label: "Cards", icon: LayoutGrid },
              { value: "table", label: "Table", icon: Table2 },
            ]}
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line-strong px-4 py-16 text-center text-[13.5px] text-ink-subtle">No accounts match.</p>
      ) : layout === "cards" ? (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((row, index) => (
            <motion.li
              key={row.company.id}
              layout={!reduce}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index, 8) * 0.03, duration: 0.3, ease: EASE_OUT }}
            >
              <button
                type="button"
                onClick={() => setSelectedId(row.company.id)}
                className="flex h-full w-full flex-col rounded-2xl border border-line bg-surface p-4 text-left shadow-card transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-raised"
              >
                <span className="flex items-start gap-3">
                  <CompanyMark name={row.company.name} color={row.company.color} size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold tracking-[-0.01em] text-ink">{row.company.name}</span>
                    <span className="block truncate text-[12.5px] text-ink-subtle">
                      {row.company.industry} · {row.company.location}
                    </span>
                  </span>
                  <ScoreRing score={row.health} size={40} />
                </span>
                <span className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-sunken p-2.5">
                  <Metric label="ARR" value={row.company.arr ? formatMoney(row.company.arr) : "—"} />
                  <Metric label="Pipeline" value={row.pipeline ? formatMoney(row.pipeline) : "—"} />
                  <Metric label="Open deals" value={String(row.open.length)} />
                </span>
                <span className="mt-3 flex items-center justify-between">
                  <AvatarStack names={row.contacts} />
                  <Badge>{row.company.tier}</Badge>
                </span>
              </button>
            </motion.li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
          <div className="scroll-quiet overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-[13.5px]">
              <thead className="border-b border-line bg-sunken text-[12px] text-ink-subtle">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">Account</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Tier</th>
                  <th scope="col" className="px-4 py-2.5 text-right font-medium">ARR</th>
                  <th scope="col" className="px-4 py-2.5 text-right font-medium">Pipeline</th>
                  <th scope="col" className="px-4 py-2.5 text-right font-medium">Open deals</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Health</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Key contacts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((row) => (
                  <tr key={row.company.id} onClick={() => setSelectedId(row.company.id)} className="cursor-pointer transition-colors hover:bg-ink/[0.025]">
                    <td className="px-4 py-2.5">
                      <span className="flex items-center gap-2.5">
                        <CompanyMark name={row.company.name} color={row.company.color} size={28} />
                        <span className="min-w-0">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedId(row.company.id);
                            }}
                            className="block truncate text-left font-medium text-ink hover:text-accent"
                          >
                            {row.company.name}
                          </button>
                          <span className="block truncate text-[12px] text-ink-subtle">{row.company.domain}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-ink-muted">{row.company.tier}</td>
                    <td className="px-4 py-2.5 text-right font-medium tabular text-ink">{row.company.arr ? formatMoney(row.company.arr) : "—"}</td>
                    <td className="px-4 py-2.5 text-right tabular text-ink-muted">{row.pipeline ? formatMoney(row.pipeline) : "—"}</td>
                    <td className="px-4 py-2.5 text-right tabular text-ink-muted">{row.open.length}</td>
                    <td className="px-4 py-2.5">
                      <HealthBadge score={row.health} />
                    </td>
                    <td className="px-4 py-2.5">
                      <AvatarStack names={row.contacts} size={22} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <SidePanel open={Boolean(selected)} onClose={() => setSelectedId(null)} label={selected ? `Company: ${selected.company.name}` : "Company"}>
        {selected ? <CompanyDetail key={selected.company.id} row={selected} onClose={() => setSelectedId(null)} /> : null}
      </SidePanel>
    </PageContainer>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <span className="min-w-0">
      <span className="block text-[11px] text-ink-subtle">{label}</span>
      <span className="block truncate text-[14px] font-semibold tabular text-ink">{value}</span>
    </span>
  );
}

function accountSummary(row: AccountRow) {
  const { company, open, deals } = row;
  const contact = open[0] ? getContact(open[0].contactId) : undefined;
  if (!deals.length) return `${company.name} has no deals yet. Start by mapping the buying committee and booking a discovery call.`;
  if (!open.length) return `${company.name} is a happy customer at ${formatMoney(company.arr)} ARR with nothing open. A good moment to explore expansion with the team.`;
  const weakest = [...open].sort((a, b) => scoreDeal(a).score - scoreDeal(b).score)[0];
  const weakHealth = weakest ? scoreDeal(weakest) : undefined;
  return `${company.name} has ${open.length} open ${open.length === 1 ? "deal" : "deals"} worth ${formatMoney(row.pipeline)}${company.arr ? ` on top of ${formatMoney(company.arr)} ARR` : ""}. ${
    weakest && weakHealth && weakHealth.level !== "healthy"
      ? `${weakest.name} needs attention (${weakHealth.factors.find((factor) => factor.impact < 0)?.label.toLowerCase() ?? "momentum slowing"}).`
      : "Every open deal is in good shape."
  }${contact ? ` ${contact.name} is the main point of contact.` : ""}`;
}

function CompanyDetail({ row, onClose }: { row: AccountRow; onClose: () => void }) {
  const { openDeal, askAssistant } = useCrm();
  const { company } = row;
  const owner = getRep(company.ownerId);
  const contacts = CONTACTS.filter((contact) => contact.companyId === company.id);
  return (
    <>
      <PanelHeader onClose={onClose}>
        <div className="flex items-center gap-3">
          <CompanyMark name={company.name} color={company.color} size={48} />
          <div className="min-w-0">
            <h2 className="truncate text-[18px] font-semibold tracking-[-0.02em] text-ink">{company.name}</h2>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12.5px] text-ink-subtle">
              <span className="inline-flex items-center gap-1">
                <Globe className="size-3" />
                {company.domain}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3" />
                {company.location}
              </span>
            </p>
          </div>
        </div>
      </PanelHeader>
      <div className="scroll-quiet min-h-0 flex-1 overflow-y-auto px-5 py-5">
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "ARR", value: company.arr ? formatMoney(company.arr) : "—", icon: Building2 },
            { label: "Pipeline", value: row.pipeline ? formatMoney(row.pipeline) : "—", icon: Sparkles },
            { label: "Employees", value: company.employees.toLocaleString("en-US"), icon: Users },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-line bg-surface px-3 py-2.5 shadow-card">
              <p className="flex items-center gap-1 text-[11.5px] text-ink-subtle">
                <stat.icon className="size-3" />
                {stat.label}
              </p>
              <p className="mt-0.5 text-[16px] font-semibold tabular tracking-[-0.02em] text-ink">{stat.value}</p>
            </div>
          ))}
        </div>

        <section className="mt-4 rounded-2xl border border-accent/15 bg-accent-soft/40 p-4" aria-labelledby="account-summary">
          <h3 id="account-summary" className="flex items-center gap-1.5 text-[12.5px] font-semibold text-accent-ink">
            <Sparkles className="size-3.5" />
            Harbor account summary
          </h3>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink">{accountSummary(row)}</p>
          <button
            type="button"
            onClick={() => {
              onClose();
              askAssistant(`Tell me about ${company.name}`);
            }}
            className="mt-3 inline-flex h-7 items-center gap-1.5 rounded-lg bg-surface px-2.5 text-[12px] font-medium text-accent-ink ring-1 ring-accent/20 hover:bg-accent-soft"
          >
            Ask Harbor about {company.name.split(" ")[0]}
          </button>
        </section>

        <section className="mt-6" aria-labelledby="company-deals">
          <h3 id="company-deals" className="mb-2 text-[13px] font-semibold text-ink">
            Deals
          </h3>
          {row.deals.length ? (
            <ul className="flex flex-col gap-2">
              {row.deals.map((deal) => (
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
            <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-[13px] text-ink-subtle">No deals yet.</p>
          )}
        </section>

        <section className="mt-6" aria-labelledby="company-contacts">
          <h3 id="company-contacts" className="mb-2 text-[13px] font-semibold text-ink">
            Key contacts
          </h3>
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {contacts.map((contact) => (
              <li key={contact.id} className="flex items-center gap-3 px-3 py-2.5 text-[13px]">
                <Avatar name={contact.name} size={30} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-ink">{contact.name}</span>
                  <span className="block truncate text-[12px] text-ink-subtle">{contact.role}</span>
                </span>
                <a href={`mailto:${contact.email}`} className="rounded-md px-2 py-1 text-[12px] font-medium text-accent-ink hover:bg-accent-soft">
                  Email
                </a>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-6 flex items-center gap-2 text-[12.5px] text-ink-subtle">
          <Avatar name={owner.name} color={owner.color} size={20} />
          Account owner: <span className="font-medium text-ink">{owner.name}</span>
        </p>
      </div>
    </>
  );
}
