"use client";

import { Check, Mail, Minus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useState, type FormEvent } from "react";
import { EASE_OUT, SPRING_LAYOUT, SPRING_SWAP } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { bots, comparison, plans, site, type Plan } from "./data";
import { BotMascot } from "./mascot";
import { PressButton, PressLink, Reveal, SectionHeader } from "./ui";

type Billing = "monthly" | "annual";

export function PricingPage() {
  const [billing, setBilling] = useState<Billing>("annual");
  return (
    <>
      <section aria-labelledby="pricing-title" className="mx-auto max-w-6xl px-5 pt-20 sm:px-8 sm:pt-28">
        <Reveal className="mx-auto max-w-2xl text-center">
          <div className="flex justify-center -space-x-2">
            {bots.slice(0, 4).map((bot) => (
              <span key={bot.slug} className="rounded-full ring-4 ring-black">
                <BotMascot color={bot.color} size={36} />
              </span>
            ))}
          </div>
          <h1 id="pricing-title" className="mt-6 text-[44px] font-semibold leading-[1] text-foreground sm:text-[64px]">
            Pay for bots, not seats
          </h1>
          <p className="mt-5 text-[17px] leading-relaxed text-muted-foreground">
            Every plan gives each bot its own computer, memory and audit trail. Upgrade when the work outgrows it.
          </p>
        </Reveal>
        <div className="mt-10 flex justify-center">
          <BillingToggle value={billing} onChange={setBilling} />
        </div>
        <div className="mt-10">
          <PlanCards billing={billing} />
        </div>
      </section>
      <ComparisonTable />
      <SalesSection />
    </>
  );
}

function BillingToggle({ value, onChange }: { value: Billing; onChange: (value: Billing) => void }) {
  const reduce = useReducedMotion();
  const options: { id: Billing; label: string }[] = [
    { id: "monthly", label: "Monthly" },
    { id: "annual", label: "Annual" },
  ];
  return (
    <fieldset className="inline-flex min-w-0 items-center gap-1 rounded-full bg-card p-1 ring-1 ring-inset ring-white/10">
      <legend className="sr-only">Billing period</legend>
      {options.map((option) => {
        const active = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.id)}
            className={cn(
              "relative inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors",
              active ? "text-black" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active ? (
              <motion.span
                layoutId="billing-pill"
                transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                className="absolute inset-0 rounded-full bg-white"
              />
            ) : null}
            <span className="relative">{option.label}</span>
            {option.id === "annual" ? (
              <span
                className={cn(
                  "relative rounded-full px-1.5 py-0.5 text-[11px] font-semibold transition-colors",
                  active ? "bg-black text-white" : "bg-emerald-400/15 text-success",
                )}
              >
                −20%
              </span>
            ) : null}
          </button>
        );
      })}
    </fieldset>
  );
}

export function PlanCards({ billing, compact = false }: { billing: Billing; compact?: boolean }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {plans.map((plan, index) => (
        <Reveal key={plan.id} delay={index * 0.05} className="h-full">
          <PlanCard plan={plan} billing={billing} compact={compact} />
        </Reveal>
      ))}
    </div>
  );
}

function PlanCard({ plan, billing, compact }: { plan: Plan; billing: Billing; compact: boolean }) {
  const reduce = useReducedMotion();
  const price = billing === "annual" ? plan.annual : plan.monthly;
  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-3xl p-6",
        plan.featured ? "bg-[#111114] ring-1 ring-white/30" : "bg-card ring-1 ring-white/10",
      )}
    >
      {plan.featured ? (
        <span className="absolute right-5 top-5 rounded-full bg-white px-2.5 py-0.5 text-[11.5px] font-medium text-black">Most popular</span>
      ) : null}
      <h3 className="text-[15px] font-medium text-foreground">{plan.name}</h3>
      <div className="mt-4 flex h-12 items-end gap-1.5">
        {price === null ? (
          <span className="text-[40px] font-semibold leading-none tracking-[-0.04em] text-foreground">Custom</span>
        ) : (
          <>
            <span className="relative inline-flex overflow-hidden text-[44px] font-semibold leading-none tracking-[-0.04em] text-foreground">
              <span>$</span>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={price}
                  className="tabular inline-block"
                  initial={{ y: reduce ? 0 : "60%", opacity: 0, filter: reduce ? "blur(0px)" : "blur(6px)" }}
                  animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                  exit={{ y: reduce ? 0 : "-60%", opacity: 0, filter: reduce ? "blur(0px)" : "blur(6px)", transition: { duration: 0.15 } }}
                  transition={SPRING_SWAP}
                >
                  {price}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="pb-1 text-[13px] text-subtle-foreground">/ month</span>
          </>
        )}
      </div>
      <p className="mt-1 h-5 text-[12.5px] text-subtle-foreground">
        {price === null ? "Volume pricing" : price === 0 ? "Free forever" : billing === "annual" ? `Billed $${price * 12} yearly` : "Billed monthly"}
      </p>
      <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">{plan.blurb}</p>
      <PressLink href={plan.href} variant={plan.featured ? "light" : "dark"} className="mt-6 w-full">
        {plan.cta}
      </PressLink>
      <ul className={cn("mt-6 space-y-2.5 border-t border-white/[0.06] pt-5", compact && "mt-5")}>
        {plan.highlights.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-[13.5px] text-foreground/85">
            <Check size={15} strokeWidth={2.5} aria-hidden="true" className="mt-0.5 shrink-0 text-foreground" />
            {item}
          </li>
        ))}
      </ul>
    </article>
  );
}

function ComparisonTable() {
  return (
    <section id="compare" aria-labelledby="compare-title" className="mx-auto max-w-6xl px-5 pt-32 sm:px-8">
      <SectionHeader id="compare-title" eyebrow="Compare" title="Every feature, side by side" />
      <Reveal className="mt-12 overflow-x-auto rounded-3xl bg-card ring-1 ring-white/10">
        <table className="w-full min-w-[720px] border-collapse text-left text-[14px]">
          <caption className="sr-only">Feature comparison across Orbit plans</caption>
          <thead>
            <tr className="border-b border-white/[0.07]">
              <th scope="col" className="w-[34%] px-6 py-5 text-[13px] font-medium text-subtle-foreground">
                Features
              </th>
              {plans.map((plan) => (
                <th
                  key={plan.id}
                  scope="col"
                  className={cn("px-4 py-5 text-[15px] font-medium text-foreground", plan.featured && "bg-white/[0.03]")}
                >
                  {plan.name}
                </th>
              ))}
            </tr>
          </thead>
          {comparison.map((group) => (
            <tbody key={group.group}>
              <tr>
                <th
                  scope="colgroup"
                  colSpan={plans.length + 1}
                  className="bg-white/[0.02] px-6 pb-2.5 pt-6 text-[12px] font-medium uppercase tracking-[0.12em] text-subtle-foreground"
                >
                  {group.group}
                </th>
              </tr>
              {group.rows.map((row) => (
                <tr key={row.label} className="border-t border-white/[0.05] transition-colors hover:bg-white/[0.02]">
                  <th scope="row" className="px-6 py-3.5 font-normal text-foreground/85">
                    {row.label}
                  </th>
                  {row.values.map((value, index) => (
                    <td key={plans[index].id} className={cn("px-4 py-3.5 text-muted-foreground", plans[index].featured && "bg-white/[0.03]")}>
                      {value === true ? (
                        <>
                          <Check size={16} strokeWidth={2.5} aria-hidden="true" className="text-foreground" />
                          <span className="sr-only">Included</span>
                        </>
                      ) : value === false ? (
                        <>
                          <Minus size={16} aria-hidden="true" className="text-white/20" />
                          <span className="sr-only">Not included</span>
                        </>
                      ) : (
                        <span className="tabular text-foreground/85">{value}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </Reveal>
    </section>
  );
}

const TEAM_SIZES = ["1–50", "51–200", "201–1,000", "1,000+"];

function SalesSection() {
  const reduce = useReducedMotion();
  const id = useId();
  const [sent, setSent] = useState(false);

  // No backend ships with this template: the form composes an email to sales
  // in the visitor's own mail app. Swap in your CRM's form endpoint here.
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = `Orbit for ${String(data.get("company") || "our team")}`;
    const body = [
      `Name: ${String(data.get("name"))}`,
      `Work email: ${String(data.get("email"))}`,
      `Company: ${String(data.get("company"))}`,
      `Team size: ${String(data.get("size"))}`,
      "",
      String(data.get("message") || ""),
    ].join("\n");
    window.location.href = `mailto:${site.salesEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const input =
    "h-11 w-full rounded-xl bg-elevated px-3.5 text-[14px] text-foreground ring-1 ring-inset ring-white/10 placeholder:text-subtle-foreground focus:outline-none focus:ring-white/40";

  return (
    <section id="sales" aria-labelledby="sales-title" className="mx-auto max-w-6xl px-5 pt-32 sm:px-8">
      <div className="grid gap-10 rounded-[32px] bg-card p-6 ring-1 ring-white/10 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <Reveal>
          <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-subtle-foreground">Enterprise</p>
          <h2 id="sales-title" className="mt-3 text-[36px] font-semibold leading-[1.05] text-foreground sm:text-[44px]">
            Talk to sales
          </h2>
          <p className="mt-4 max-w-md text-[16px] leading-relaxed text-muted-foreground">
            Roll bots out across every team with volume pricing, a security review and a success lead who has done it before.
          </p>
          <ul className="mt-8 space-y-3">
            {["Volume pricing for 25+ bots", "Security review and DPA in a week", "SSO, SCIM and data residency", "Custom bots for your workflows"].map((item) => (
              <li key={item} className="flex items-center gap-3 text-[14.5px] text-foreground/90">
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-white text-black">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
          <a href={`mailto:${site.salesEmail}`} className="mt-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <Mail size={15} aria-hidden="true" /> {site.salesEmail}
          </a>
        </Reveal>
        <Reveal delay={0.08}>
          <AnimatePresence mode="wait" initial={false}>
            {sent ? (
              <motion.div
                key="sent"
                role="status"
                initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-3xl bg-elevated p-8 text-center ring-1 ring-white/10"
              >
                <BotMascot color="#34d399" size={64} mood="happy" />
                <p className="mt-5 text-[20px] font-semibold text-foreground">Your email is ready to send</p>
                <p className="mt-2 max-w-xs text-[14px] leading-relaxed text-muted-foreground">
                  We opened a draft to {site.salesEmail} in your mail app. Send it and a human replies within a business day.
                </p>
                <button type="button" onClick={() => setSent(false)} className="mt-6 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                  Edit details
                </button>
              </motion.div>
            ) : (
              <motion.form key="form" exit={{ opacity: 0, transition: { duration: 0.15 } }} onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-[13px] text-muted-foreground" htmlFor={`${id}-name`}>
                  Full name
                  <input id={`${id}-name`} name="name" required autoComplete="name" className={input} placeholder="Maya Lopez" />
                </label>
                <label className="grid gap-1.5 text-[13px] text-muted-foreground" htmlFor={`${id}-email`}>
                  Work email
                  <input id={`${id}-email`} name="email" type="email" required autoComplete="email" className={input} placeholder="maya@company.com" />
                </label>
                <label className="grid gap-1.5 text-[13px] text-muted-foreground" htmlFor={`${id}-company`}>
                  Company
                  <input id={`${id}-company`} name="company" required autoComplete="organization" className={input} placeholder="Northwind" />
                </label>
                <label className="grid gap-1.5 text-[13px] text-muted-foreground" htmlFor={`${id}-size`}>
                  Team size
                  <select id={`${id}-size`} name="size" className={cn(input, "appearance-none")} defaultValue={TEAM_SIZES[1]}>
                    {TEAM_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1.5 text-[13px] text-muted-foreground sm:col-span-2" htmlFor={`${id}-message`}>
                  What should bots take off your plate?
                  <textarea
                    id={`${id}-message`}
                    name="message"
                    rows={4}
                    className={cn(input, "h-auto resize-none py-3")}
                    placeholder="Our support team spends mornings on refund tickets…"
                  />
                </label>
                <PressButton type="submit" size="lg" className="sm:col-span-2">
                  Contact sales
                </PressButton>
              </motion.form>
            )}
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  );
}
