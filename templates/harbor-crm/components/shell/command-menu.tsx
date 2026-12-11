"use client";

import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { CornerDownLeft, Search, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CompanyMark } from "@/components/ui/avatar";
import { COMPANIES, CONTACTS, getCompany } from "@/features/crm/data";
import { useCrm } from "@/features/crm/store";
import { EASE_OUT, SPRING_PANEL } from "@/lib/ease";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, SETTINGS_ITEM } from "./nav";

type CommandItem = {
  id: string;
  group: "Ask Harbor" | "Pages" | "Deals" | "Contacts" | "Companies";
  label: string;
  hint?: string;
  icon: ReactNode;
  run: () => void;
};

export function CommandMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(<AnimatePresence>{open ? <CommandLayers key="command" onClose={onClose} /> : null}</AnimatePresence>, document.body);
}

function CommandLayers({ onClose }: { onClose: () => void }) {
  const reduce = useReducedMotion();
  const isPresent = useIsPresent();
  const router = useRouter();
  const { data, openDeal, askAssistant } = useCrm();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    input.current?.focus();
    return () => {
      // Only hand focus back if nothing else (e.g. another panel) claimed it.
      const orphaned = !document.activeElement || document.activeElement === document.body;
      if (orphaned && opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  const go = (href: string) => () => {
    onClose();
    router.push(href);
  };

  const term = query.trim().toLowerCase();
  const all: CommandItem[] = [
    ...[...NAV_ITEMS, SETTINGS_ITEM].map((item) => {
      const Icon = item.icon;
      return { id: `page-${item.href}`, group: "Pages" as const, label: item.label, icon: <Icon className="size-4" />, run: go(item.href) };
    }),
    ...data.deals.map((deal) => {
      const company = getCompany(deal.companyId);
      return {
        id: deal.id,
        group: "Deals" as const,
        label: `${company.name} · ${deal.name}`,
        hint: formatMoney(deal.value),
        icon: <CompanyMark name={company.name} color={company.color} size={18} />,
        run: () => {
          onClose();
          openDeal(deal.id);
        },
      };
    }),
    ...CONTACTS.map((contact) => ({
      id: contact.id,
      group: "Contacts" as const,
      label: contact.name,
      hint: `${contact.role} · ${getCompany(contact.companyId).name}`,
      icon: <span className="grid size-[18px] place-items-center rounded-full bg-ink/[0.06] text-[9px] font-semibold text-ink-muted">{contact.name.charAt(0)}</span>,
      run: go("/contacts/"),
    })),
    ...COMPANIES.map((company) => ({
      id: company.id,
      group: "Companies" as const,
      label: company.name,
      hint: company.industry,
      icon: <CompanyMark name={company.name} color={company.color} size={18} />,
      run: go("/companies/"),
    })),
  ];

  const matches = term
    ? all.filter((item) => `${item.label} ${item.hint ?? ""}`.toLowerCase().includes(term)).slice(0, 12)
    : all.filter((item) => item.group === "Pages" || item.group === "Deals").slice(0, 11);
  const items: CommandItem[] = term
    ? [
        {
          id: "ask",
          group: "Ask Harbor",
          label: `Ask Harbor: “${query.trim()}”`,
          icon: <Sparkles className="size-4 text-accent" />,
          run: () => {
            onClose();
            askAssistant(query);
          },
        },
        ...matches,
      ]
    : matches;
  // The highlighted row is resolved during render so the first key acts on the right item.
  const active = Math.min(cursor, Math.max(0, items.length - 1));

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setCursor((value) => (Math.min(value, items.length - 1) + 1) % Math.max(1, items.length));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setCursor((value) => (Math.min(value, items.length - 1) - 1 + items.length) % Math.max(1, items.length));
    } else if (event.key === "Enter") {
      event.preventDefault();
      items[active]?.run();
    }
  };

  let lastGroup = "";
  return (
    <>
      <motion.div
        className="fixed inset-0 z-[60] bg-ink/25 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.14 } }}
        transition={{ duration: 0.18, ease: EASE_OUT }}
        onClick={onClose}
        inert={!isPresent}
        aria-hidden="true"
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Search workspace"
        onKeyDown={onKeyDown}
        inert={!isPresent}
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.14 } }}
        transition={SPRING_PANEL}
        className="fixed left-1/2 top-[12vh] z-[60] flex max-h-[min(560px,76vh)] w-[min(620px,calc(100vw-2rem))] -translate-x-1/2 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-overlay"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
          <input
            ref={input}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setCursor(0);
            }}
            placeholder="Search deals, people, pages — or ask Harbor…"
            aria-label="Search workspace"
            aria-controls="command-results"
            aria-activedescendant={items[active] ? `command-${items[active].id}` : undefined}
            className="h-13 min-w-0 flex-1 bg-transparent py-4 text-[15px] text-ink outline-none"
          />
          <kbd className="rounded-md border border-line bg-sunken px-1.5 text-[11px] text-ink-subtle">esc</kbd>
        </div>
        <div ref={list} id="command-results" role="listbox" aria-label="Results" className="scroll-quiet min-h-0 flex-1 overflow-y-auto p-2">
          {items.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-ink-subtle">No matches. Press Enter to ask Harbor instead.</p>
          ) : (
            items.map((item, index) => {
              const header = item.group !== lastGroup ? item.group : null;
              lastGroup = item.group;
              return (
                <div key={item.id}>
                  {header ? <p className="px-3 pb-1 pt-2.5 text-[11px] font-medium uppercase tracking-[0.06em] text-ink-subtle">{header}</p> : null}
                  <div
                    id={`command-${item.id}`}
                    role="option"
                    aria-selected={index === active}
                    data-index={index}
                    tabIndex={-1}
                    onMouseMove={() => setCursor(index)}
                    onClick={item.run}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") item.run();
                    }}
                    className={cn(
                      "flex h-10 cursor-pointer items-center gap-3 rounded-lg px-3 text-[13.5px] text-ink-muted",
                      index === active && "bg-ink/[0.05] text-ink",
                    )}
                  >
                    <span className="grid size-5 place-items-center">{item.icon}</span>
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.hint ? <span className="truncate text-[12px] text-ink-subtle">{item.hint}</span> : null}
                    {index === active ? <CornerDownLeft className="size-3.5 shrink-0 text-ink-subtle" aria-hidden="true" /> : null}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </motion.div>
    </>
  );
}
