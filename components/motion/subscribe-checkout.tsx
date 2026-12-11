"use client";

import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { AlertCircle, Check, CreditCard, Download, Loader2, Lock, Plus, X } from "lucide-react";
import { type FormEvent, type PointerEvent, useId, useMemo, useState } from "react";
import { EASE_OUT, SPRING_LAYOUT, SPRING_MOUSE, SPRING_PRESS, SPRING_SWAP } from "@/lib/ease";
import { useHoverCapable } from "@/lib/hooks/use-hover-capable";
import { cn } from "@/lib/utils";

export type CardBrand = "visa" | "mastercard" | "amex";
export type HoloFinish = "aurora" | "opal" | "sunset" | "graphite";
export type BillingCycle = "monthly" | "yearly";

export interface SavedCard {
  id: string;
  brand: CardBrand;
  last4: string;
  expiry: string;
  holder: string;
  finish: HoloFinish;
  /** Demo only: charging this card is declined. */
  declines?: boolean;
}

export interface SubscribePlan {
  name: string;
  /** Price per month in minor units, billed monthly. */
  monthly: number;
  /** Discount on the yearly price, from 0 to 1. */
  yearlyDiscount: number;
  /** Tax rate from 0 to 1. */
  taxRate: number;
  features: readonly string[];
}

export interface SubscribeRequest {
  cardId: string;
  cycle: BillingCycle;
  total: number;
}

export interface NewCardRequest {
  number: string;
  expiry: string;
  cvc: string;
  holder: string;
}

export interface SubscribeLabels {
  title: (plan: string) => string;
  monthly: string;
  yearly: string;
  perMonth: string;
  perYear: string;
  email: string;
  paymentMethod: string;
  cardEnding: (brand: string, last4: string) => string;
  change: string;
  declined: (brand: string, last4: string) => string;
  chooseCard: string;
  addCard: string;
  declinedBadge: string;
  subtotal: (cycle: BillingCycle) => string;
  discount: string;
  tax: string;
  dueToday: string;
  subscribe: string;
  processing: string;
  subscribed: string;
  declinedButton: string;
  finePrint: string;
  welcome: (plan: string) => string;
  receiptSent: (email: string) => string;
  receiptPlan: string;
  receiptPaidWith: string;
  receiptNext: string;
  receiptInvoice: string;
  downloadInvoice: string;
  goToDashboard: string;
}

export interface SubscribeCheckoutProps {
  plan?: SubscribePlan;
  cards?: readonly SavedCard[];
  defaultEmail?: string;
  defaultCycle?: BillingCycle;
  labels?: Partial<SubscribeLabels>;
  invoiceHref?: string;
  dashboardHref?: string;
  onSubscribe?: (request: SubscribeRequest) => unknown;
  onAddCard?: (card: NewCardRequest) => unknown;
  className?: string;
}

const BRAND_NAME: Record<CardBrand, string> = { visa: "Visa", mastercard: "Mastercard", amex: "Amex" };

const DEFAULT_LABELS: SubscribeLabels = {
  title: (plan) => `Subscribe to ${plan}`,
  monthly: "Monthly",
  yearly: "Yearly",
  perMonth: "/ month",
  perYear: "/ year",
  email: "Email",
  paymentMethod: "Payment method",
  cardEnding: (brand, last4) => `${brand} ending in ${last4}`,
  change: "Change",
  declined: (brand, last4) => `${brand} •••• ${last4} was declined. Pick another card to continue.`,
  chooseCard: "Choose a card",
  addCard: "Add card",
  declinedBadge: "Declined",
  subtotal: (cycle) => (cycle === "yearly" ? "Billed yearly" : "Billed monthly"),
  discount: "Yearly discount",
  tax: "Tax",
  dueToday: "Due today",
  subscribe: "Subscribe",
  processing: "Processing…",
  subscribed: "Subscribed",
  declinedButton: "Card declined",
  finePrint: "Cancel anytime. Renews automatically until cancelled.",
  welcome: (plan) => `Welcome to ${plan}`,
  receiptSent: (email) => `A receipt is on its way to ${email}.`,
  receiptPlan: "Plan",
  receiptPaidWith: "Paid with",
  receiptNext: "Next payment",
  receiptInvoice: "Invoice",
  downloadInvoice: "Download PDF",
  goToDashboard: "Go to dashboard",
};

const SAMPLE_PLAN: SubscribePlan = {
  name: "Lumen Pro",
  monthly: 2400,
  yearlyDiscount: 0.2,
  taxRate: 0.08,
  features: ["Unlimited projects and seats", "Priority rendering queue", "Version history for 365 days", "SSO and audit log"],
};

const SAMPLE_CARDS: readonly SavedCard[] = [
  { id: "card-visa", brand: "visa", last4: "4242", expiry: "08/28", holder: "Rhea Lindqvist", finish: "aurora", declines: true },
  { id: "card-mc", brand: "mastercard", last4: "5100", expiry: "11/27", holder: "Rhea Lindqvist", finish: "opal" },
  { id: "card-amex", brand: "amex", last4: "0005", expiry: "03/29", holder: "Lumen Studio AB", finish: "sunset" },
];

const FINISHES: Record<HoloFinish, { base: string; foil: string }> = {
  aurora: {
    base: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #0c4a6e 100%)",
    foil: "#67e8f9, #a78bfa, #f0abfc, #86efac, #67e8f9",
  },
  opal: {
    base: "linear-gradient(135deg, #e2e8f0 0%, #f8fafc 50%, #cbd5e1 100%)",
    foil: "#fbcfe8, #bae6fd, #ddd6fe, #bbf7d0, #fbcfe8",
  },
  sunset: {
    base: "linear-gradient(135deg, #431407 0%, #7c2d12 50%, #4c0519 100%)",
    foil: "#fdba74, #f472b6, #facc15, #fb7185, #fdba74",
  },
  graphite: {
    base: "linear-gradient(135deg, #18181b 0%, #3f3f46 55%, #09090b 100%)",
    foil: "#a1a1aa, #e4e4e7, #71717a, #d4d4d8, #a1a1aa",
  },
};

const FINISH_ORDER: readonly HoloFinish[] = ["aurora", "opal", "sunset", "graphite"];

function formatMoney(minor: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(minor / 100);
}

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function inferBrand(number: string): CardBrand {
  if (number.startsWith("3")) return "amex";
  if (number.startsWith("5") || number.startsWith("2")) return "mastercard";
  return "visa";
}

export interface HoloCardProps {
  card: SavedCard;
  layoutId?: string;
  interactive?: boolean;
  bare?: boolean;
  radius?: number;
  className?: string;
}

/** Card face printed in foil that follows the pointer with glare and a slight tilt. */
export function HoloCard({ card, layoutId, interactive = true, bare = false, radius = 16, className }: HoloCardProps) {
  const reduce = useReducedMotion();
  const canHover = useHoverCapable();
  const live = interactive && !reduce && canHover;
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [9, -9]), SPRING_MOUSE);
  const rotateY = useSpring(useTransform(px, [0, 1], [-12, 12]), SPRING_MOUSE);
  const glareX = useTransform(px, (v) => `${v * 100}%`);
  const glareY = useTransform(py, (v) => `${v * 100}%`);
  const angle = useTransform(px, (v) => `${110 + v * 140}deg`);
  const finish = FINISHES[card.finish];
  const foil = useMotionTemplate`linear-gradient(${angle}, ${finish.foil})`;
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.55), rgba(255,255,255,0) 50%)`;
  const light = card.finish === "opal";

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!live) return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.div
      layoutId={layoutId}
      transition={SPRING_LAYOUT}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{
        borderRadius: radius,
        background: finish.base,
        rotateX: live ? rotateX : 0,
        rotateY: live ? rotateY : 0,
        transformPerspective: 900,
      }}
      className={cn(
        "relative aspect-[1.586] w-full select-none overflow-hidden shadow-[0_18px_40px_-18px_rgba(0,0,0,0.55)] ring-1 ring-black/10",
        className,
      )}
    >
      <motion.div
        aria-hidden
        className="absolute inset-0 opacity-60 mix-blend-color-dodge"
        style={{ backgroundImage: foil, borderRadius: radius }}
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-30 mix-blend-overlay"
        style={{
          backgroundImage:
            "repeating-linear-gradient(115deg, rgba(255,255,255,0.35) 0 2px, transparent 2px 7px)",
          borderRadius: radius,
        }}
      />
      {live && (
        <motion.div aria-hidden className="absolute inset-0" style={{ backgroundImage: glare, borderRadius: radius }} />
      )}
      {!bare && (
        <div
          className={cn(
            "relative flex h-full flex-col justify-between p-[7%] font-mono",
            light ? "text-slate-800" : "text-white",
          )}
        >
          <div className="flex items-start justify-between">
            <svg viewBox="0 0 40 30" className="h-[18%] min-h-5 w-auto" aria-hidden="true">
              <rect x="1" y="1" width="38" height="28" rx="6" fill="#facc15" opacity="0.85" />
              <path d="M1 11h12M1 19h12M27 11h12M27 19h12M13 1v28M27 1v28" stroke="#a16207" strokeWidth="1.2" fill="none" />
            </svg>
            <span className="font-sans font-semibold text-sm italic tracking-wide">{BRAND_NAME[card.brand]}</span>
          </div>
          <div className="text-sm tracking-[0.18em] sm:text-base">•••• •••• •••• {card.last4}</div>
          <div className="flex items-end justify-between gap-2 text-[10px] uppercase tracking-wider">
            <span className="truncate">{card.holder}</span>
            <span className="shrink-0 tabular-nums">{card.expiry}</span>
          </div>
        </div>
      )}
    </motion.div>
  );
}

type Status = "idle" | "processing" | "declined" | "paid";

export function SubscribeCheckout({
  plan = SAMPLE_PLAN,
  cards: cardsProp,
  defaultEmail = "rhea@lumen.studio",
  defaultCycle = "yearly",
  labels: labelsProp,
  invoiceHref = "#invoice",
  dashboardHref = "#dashboard",
  onSubscribe,
  onAddCard,
  className,
}: SubscribeCheckoutProps) {
  const t = useMemo(() => ({ ...DEFAULT_LABELS, ...labelsProp }), [labelsProp]);
  const reduce = useReducedMotion();
  const uid = useId();
  const [cards, setCards] = useState<SavedCard[]>(() => [...(cardsProp ?? SAMPLE_CARDS)]);
  const [selectedId, setSelectedId] = useState<string | undefined>(() => (cardsProp ?? SAMPLE_CARDS)[0]?.id);
  const [cycle, setCycle] = useState<BillingCycle>(defaultCycle);
  const [email, setEmail] = useState(defaultEmail);
  const [status, setStatus] = useState<Status>("idle");
  const [picking, setPicking] = useState(false);
  const [receipt, setReceipt] = useState(false);
  const [declinedIds, setDeclinedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<NewCardRequest>({ number: "", expiry: "", cvc: "", holder: "" });
  const [savingCard, setSavingCard] = useState(false);

  const selected = cards.find((c) => c.id === selectedId) ?? cards[0];
  const subtotal = cycle === "yearly" ? plan.monthly * 12 : plan.monthly;
  const discount = cycle === "yearly" ? Math.round(subtotal * plan.yearlyDiscount) : 0;
  const tax = Math.round((subtotal - discount) * plan.taxRate);
  const total = subtotal - discount + tax;
  const shownPrice = cycle === "yearly" ? Math.round(plan.monthly * (1 - plan.yearlyDiscount)) : plan.monthly;
  const emailValid = /^\S+@\S+\.\S+$/.test(email);
  const layoutKey = (id: string) => `${uid}-holo-${id}`;

  const nextPayment = useMemo(() => {
    const d = new Date();
    if (cycle === "yearly") d.setFullYear(d.getFullYear() + 1);
    else d.setMonth(d.getMonth() + 1);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }, [cycle]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!selected || status === "processing" || status === "paid" || !emailValid) return;
    setStatus("processing");
    const request: SubscribeRequest = { cardId: selected.id, cycle, total };
    try {
      if (onSubscribe) await onSubscribe(request);
      else {
        await wait(1300);
        if (selected.declines) throw new Error("card_declined");
      }
      setStatus("paid");
      await wait(reduce ? 200 : 750);
      setReceipt(true);
    } catch {
      setStatus("declined");
      setDeclinedIds((prev) => new Set(prev).add(selected.id));
      await wait(reduce ? 150 : 650);
      setPicking(true);
    }
  }

  function pick(id: string) {
    setSelectedId(id);
    setPicking(false);
    setAdding(false);
    setStatus("idle");
  }

  async function addCard(event: FormEvent) {
    event.preventDefault();
    const digits = draft.number.replace(/\D/g, "");
    if (digits.length < 12 || !/^\d{2}\/\d{2}$/.test(draft.expiry) || draft.cvc.length < 3 || !draft.holder.trim()) return;
    setSavingCard(true);
    try {
      if (onAddCard) await onAddCard({ ...draft, number: digits });
      else await wait(700);
      const card: SavedCard = {
        id: `card-${Date.now()}`,
        brand: inferBrand(digits),
        last4: digits.slice(-4),
        expiry: draft.expiry,
        holder: draft.holder.trim(),
        finish: FINISH_ORDER[cards.length % FINISH_ORDER.length] ?? "graphite",
      };
      setCards((prev) => [...prev, card]);
      setDraft({ number: "", expiry: "", cvc: "", holder: "" });
      pick(card.id);
    } finally {
      setSavingCard(false);
    }
  }

  const fade = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 8, filter: "blur(4px)" },
        animate: { opacity: 1, y: 0, filter: "blur(0px)" },
        exit: { opacity: 0, y: -6, filter: "blur(4px)" },
      };

  const buttonLabel =
    status === "processing"
      ? t.processing
      : status === "paid"
        ? t.subscribed
        : status === "declined"
          ? t.declinedButton
          : `${t.subscribe} · ${formatMoney(total)}`;

  return (
    <section
      aria-label={t.title(plan.name)}
      className={cn(
        "mx-auto w-full max-w-4xl overflow-hidden rounded-3xl border border-border bg-card text-foreground shadow-sm",
        className,
      )}
    >
      <LayoutGroup id={uid}>
        <AnimatePresence mode="wait" initial={false}>
          {receipt && selected ? (
            <motion.div key="receipt" {...fade} transition={{ duration: 0.3, ease: EASE_OUT }} className="mx-auto max-w-md p-6 sm:p-10">
              <motion.div
                initial={reduce ? { opacity: 0 } : { scale: 0.4, opacity: 0 }}
                animate={reduce ? { opacity: 1 } : { scale: 1, opacity: 1 }}
                transition={SPRING_PRESS}
                className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              >
                <Check className="size-6" aria-hidden />
              </motion.div>
              <h2 className="mt-4 text-center font-semibold text-xl">{t.welcome(plan.name)}</h2>
              <p className="mt-1 text-center text-muted-foreground text-sm">{t.receiptSent(email)}</p>
              <div className="mx-auto mt-6 w-40">
                <HoloCard card={selected} layoutId={layoutKey(selected.id)} radius={10} interactive={false} />
              </div>
              <dl className="mt-6 divide-y divide-border rounded-2xl border border-border text-sm">
                <div className="flex justify-between gap-4 px-4 py-3">
                  <dt className="text-muted-foreground">{t.receiptPlan}</dt>
                  <dd className="font-medium">
                    {plan.name} · {cycle === "yearly" ? t.yearly : t.monthly}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 px-4 py-3">
                  <dt className="text-muted-foreground">{t.receiptPaidWith}</dt>
                  <dd className="font-medium">{t.cardEnding(BRAND_NAME[selected.brand], selected.last4)}</dd>
                </div>
                <div className="flex justify-between gap-4 px-4 py-3">
                  <dt className="text-muted-foreground">{t.dueToday}</dt>
                  <dd className="font-medium tabular-nums">{formatMoney(total)}</dd>
                </div>
                <div className="flex justify-between gap-4 px-4 py-3">
                  <dt className="text-muted-foreground">{t.receiptNext}</dt>
                  <dd className="font-medium">{nextPayment}</dd>
                </div>
                <div className="flex justify-between gap-4 px-4 py-3">
                  <dt className="text-muted-foreground">{t.receiptInvoice}</dt>
                  <dd>
                    <a href={invoiceHref} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                      <Download className="size-3.5" aria-hidden />
                      {t.downloadInvoice}
                    </a>
                  </dd>
                </div>
              </dl>
              <a
                href={dashboardHref}
                className="mt-6 flex h-11 items-center justify-center rounded-xl bg-primary font-medium text-primary-foreground text-sm transition-opacity hover:opacity-90"
              >
                {t.goToDashboard}
              </a>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              {...fade}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              onSubmit={submit}
              className="grid md:grid-cols-[1.05fr_1fr]"
            >
              <div className="flex flex-col gap-6 border-border border-b bg-muted/40 p-6 sm:p-8 md:border-r md:border-b-0">
                <div>
                  <h2 className="font-semibold text-xl">{t.title(plan.name)}</h2>
                  <div
                    role="radiogroup"
                    aria-label={t.subtotal(cycle)}
                    className="mt-4 inline-flex rounded-full border border-border bg-background p-1 text-sm"
                  >
                    {(["monthly", "yearly"] as const).map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={cycle === c}
                        disabled={status === "processing"}
                        onClick={() => setCycle(c)}
                        className={cn(
                          "relative rounded-full px-4 py-1.5 font-medium transition-colors",
                          cycle === c ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {cycle === c && (
                          <motion.span
                            layoutId={`${uid}-cycle`}
                            transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                            className="absolute inset-0 rounded-full bg-primary"
                          />
                        )}
                        <span className="relative">
                          {c === "yearly" ? t.yearly : t.monthly}
                          {c === "yearly" && plan.yearlyDiscount > 0 && (
                            <span className="ml-1.5 text-xs opacity-80">−{Math.round(plan.yearlyDiscount * 100)}%</span>
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1.5">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={shownPrice}
                        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
                        transition={SPRING_SWAP}
                        className="font-semibold text-4xl tabular-nums tracking-tight"
                      >
                        {formatMoney(shownPrice)}
                      </motion.span>
                    </AnimatePresence>
                    <span className="text-muted-foreground text-sm">{t.perMonth}</span>
                  </div>
                  <ul className="mt-4 space-y-2 text-sm">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2">
                        <Check className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative min-h-52 [perspective:900px]">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {picking ? (
                      <motion.div key="picker" {...fade} transition={{ duration: 0.2 }} className="space-y-3">
                        <p className="font-medium text-sm">{t.chooseCard}</p>
                        <div className="grid grid-cols-3 gap-3">
                          {cards.map((card) => {
                            const isDeclined = declinedIds.has(card.id);
                            return (
                              <motion.button
                                key={card.id}
                                type="button"
                                onClick={() => pick(card.id)}
                                whileTap={reduce ? undefined : { scale: 0.96 }}
                                transition={SPRING_PRESS}
                                aria-label={`${t.cardEnding(BRAND_NAME[card.brand], card.last4)}${isDeclined ? `, ${t.declinedBadge}` : ""}`}
                                className={cn(
                                  "group relative rounded-[10px] text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                  isDeclined && "opacity-60",
                                )}
                              >
                                <HoloCard card={card} layoutId={layoutKey(card.id)} radius={10} bare interactive={false} />
                                <span className="mt-1 block truncate text-muted-foreground text-xs">
                                  {BRAND_NAME[card.brand]} {card.last4}
                                </span>
                                {isDeclined && (
                                  <span className="absolute top-1 left-1 rounded-full bg-rose-600 px-1.5 py-0.5 font-medium text-[10px] text-white">
                                    {t.declinedBadge}
                                  </span>
                                )}
                              </motion.button>
                            );
                          })}
                          <button
                            type="button"
                            onClick={() => setAdding((v) => !v)}
                            aria-expanded={adding}
                            className="flex aspect-[1.586] flex-col items-center justify-center gap-1 rounded-[10px] border border-border border-dashed text-muted-foreground text-xs transition-colors hover:bg-background hover:text-foreground"
                          >
                            <Plus className="size-4" aria-hidden />
                            {t.addCard}
                          </button>
                        </div>
                        <AnimatePresence initial={false}>
                          {adding && (
                            <motion.div
                              key="add"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.22, ease: EASE_OUT }}
                              className="overflow-hidden"
                            >
                              <div className="grid grid-cols-4 gap-2 pt-1">
                                <input
                                  aria-label="Card number"
                                  inputMode="numeric"
                                  autoComplete="cc-number"
                                  placeholder="1234 5678 9012 3456"
                                  value={draft.number}
                                  onChange={(e) => setDraft({ ...draft, number: e.target.value.replace(/[^\d ]/g, "").slice(0, 23) })}
                                  className="col-span-4 h-9 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                                />
                                <input
                                  aria-label="Name on card"
                                  autoComplete="cc-name"
                                  placeholder="Name on card"
                                  value={draft.holder}
                                  onChange={(e) => setDraft({ ...draft, holder: e.target.value })}
                                  className="col-span-2 h-9 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                                />
                                <input
                                  aria-label="Expiry"
                                  autoComplete="cc-exp"
                                  placeholder="MM/YY"
                                  value={draft.expiry}
                                  onChange={(e) => {
                                    const d = e.target.value.replace(/\D/g, "").slice(0, 4);
                                    setDraft({ ...draft, expiry: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d });
                                  }}
                                  className="h-9 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                                />
                                <input
                                  aria-label="CVC"
                                  autoComplete="cc-csc"
                                  inputMode="numeric"
                                  placeholder="CVC"
                                  value={draft.cvc}
                                  onChange={(e) => setDraft({ ...draft, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                                  className="h-9 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                                />
                                <button
                                  type="button"
                                  onClick={addCard}
                                  disabled={savingCard}
                                  className="col-span-4 flex h-9 items-center justify-center gap-2 rounded-lg bg-foreground font-medium text-background text-sm disabled:opacity-60"
                                >
                                  {savingCard ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <CreditCard className="size-4" aria-hidden />}
                                  {t.addCard}
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    ) : selected ? (
                      <motion.div key="stage" className="mx-auto w-full max-w-xs">
                        <motion.div
                          animate={
                            status === "declined" && !reduce
                              ? { x: [0, -10, 9, -6, 4, 0] }
                              : { x: 0 }
                          }
                          transition={{ duration: 0.45, ease: EASE_OUT }}
                        >
                          <HoloCard card={selected} layoutId={layoutKey(selected.id)} radius={16} />
                        </motion.div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </div>

              <div className="flex flex-col gap-5 p-6 sm:p-8">
                <label className="block text-sm">
                  <span className="font-medium">{t.email}</span>
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={!emailValid}
                    className="mt-1.5 h-10 w-full rounded-xl border border-border bg-background px-3 outline-none transition-shadow focus:ring-2 focus:ring-ring"
                  />
                </label>

                <div>
                  <p className="font-medium text-sm">{t.paymentMethod}</p>
                  <div className="mt-1.5 flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5 text-sm">
                    <span className="flex min-w-0 items-center gap-2">
                      <CreditCard className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                      <span className="truncate">
                        {selected ? t.cardEnding(BRAND_NAME[selected.brand], selected.last4) : "—"}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setPicking((v) => !v)}
                      disabled={status === "processing"}
                      className="inline-flex shrink-0 items-center gap-1 font-medium text-primary hover:underline disabled:opacity-50"
                    >
                      {picking ? <X className="size-3.5" aria-hidden /> : null}
                      {t.change}
                    </button>
                  </div>
                  <AnimatePresence initial={false}>
                    {status === "declined" && selected && (
                      <motion.p
                        role="alert"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: EASE_OUT }}
                        className="flex items-start gap-1.5 overflow-hidden pt-2 text-rose-600 text-xs dark:text-rose-400"
                      >
                        <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden />
                        {t.declined(BRAND_NAME[selected.brand], selected.last4)}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <dl className="space-y-2 border-border border-t pt-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">{t.subtotal(cycle)}</dt>
                    <dd className="tabular-nums">{formatMoney(subtotal)}</dd>
                  </div>
                  <AnimatePresence initial={false}>
                    {discount > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: EASE_OUT }}
                        className="flex justify-between overflow-hidden text-emerald-600 dark:text-emerald-400"
                      >
                        <dt>{t.discount}</dt>
                        <dd className="tabular-nums">−{formatMoney(discount)}</dd>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">
                      {t.tax} ({Math.round(plan.taxRate * 100)}%)
                    </dt>
                    <dd className="tabular-nums">{formatMoney(tax)}</dd>
                  </div>
                  <div className="flex justify-between border-border border-t pt-3 font-semibold text-base">
                    <dt>{t.dueToday}</dt>
                    <dd className="tabular-nums">{formatMoney(total)}</dd>
                  </div>
                </dl>

                <motion.button
                  type="submit"
                  disabled={status === "processing" || status === "paid" || !selected || !emailValid}
                  whileTap={reduce ? undefined : { scale: 0.97 }}
                  transition={SPRING_PRESS}
                  aria-live="polite"
                  className={cn(
                    "flex h-11 items-center justify-center gap-2 rounded-xl font-medium text-sm transition-colors disabled:cursor-not-allowed",
                    status === "declined"
                      ? "bg-rose-600 text-white"
                      : status === "paid"
                        ? "bg-emerald-600 text-white"
                        : "bg-primary text-primary-foreground disabled:opacity-60",
                  )}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={status}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
                      transition={SPRING_SWAP}
                      className="flex items-center gap-2"
                    >
                      {status === "processing" && <Loader2 className="size-4 animate-spin" aria-hidden />}
                      {status === "paid" && <Check className="size-4" aria-hidden />}
                      {status === "declined" && <AlertCircle className="size-4" aria-hidden />}
                      {status === "idle" && <Lock className="size-4" aria-hidden />}
                      {buttonLabel}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
                <p className="text-center text-muted-foreground text-xs">{t.finePrint}</p>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </LayoutGroup>
    </section>
  );
}
