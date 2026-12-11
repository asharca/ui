"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ChevronsUpDown,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Repeat,
  Search,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { HarborLogo, HarborMark } from "@/components/ui/harbor-logo";
import { SidePanel } from "@/components/ui/side-panel";
import { Toaster } from "@/components/ui/toaster";
import { CURRENT_REP_ID, getRep } from "@/features/crm/data";
import { useCrm } from "@/features/crm/store";
import { DealDrawer } from "@/features/deals/deal-drawer";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { AssistantDrawer } from "./assistant-drawer";
import { CommandMenu } from "./command-menu";
import { NAV_ITEMS, SETTINGS_ITEM, normalizePath as normalize, type NavItem } from "./nav";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = normalize(usePathname());
  const reduce = useReducedMotion();
  const { setAssistantOpen } = useCrm();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "j") {
        event.preventDefault();
        setAssistantOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setAssistantOpen]);

  // Navigating from the mobile drawer closes it.
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    setMobileNav(false);
  }, [pathname]);

  const current = [...NAV_ITEMS, SETTINGS_ITEM].find((item) => normalize(item.href) === pathname);

  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="fixed left-3 top-3 z-[80] -translate-y-16 rounded-lg bg-ink px-3 py-2 text-sm text-white transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-canvas transition-[width] duration-300 ease-out-expo lg:flex",
          collapsed ? "w-[68px]" : "w-[248px]",
        )}
        aria-label="Workspace navigation"
      >
        <SidebarContent
          pathname={pathname}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((value) => !value)}
          onOpenCommand={() => setCommandOpen(true)}
        />
      </aside>

      <SidePanel open={mobileNav} onClose={() => setMobileNav(false)} label="Workspace navigation" side="left" className="max-w-[288px]">
        <SidebarContent pathname={pathname} collapsed={false} onOpenCommand={() => {
          setMobileNav(false);
          setCommandOpen(true);
        }} />
      </SidePanel>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-line bg-canvas/85 px-3 backdrop-blur-md sm:px-5 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileNav(true)}
            className="grid size-9 place-items-center rounded-lg text-ink-muted hover:bg-ink/5 hover:text-ink"
            aria-label="Open navigation"
          >
            <Menu className="size-[18px]" />
          </button>
          <Link href="/" aria-label="Harbor home">
            <HarborMark size={26} />
          </Link>
          <span className="truncate text-sm font-medium text-ink">{current?.label ?? "Harbor"}</span>
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="grid size-9 place-items-center rounded-lg text-ink-muted hover:bg-ink/5 hover:text-ink"
              aria-label="Search workspace"
            >
              <Search className="size-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3 text-[13px] font-medium text-white"
            >
              <Sparkles className="size-4" />
              Ask
            </button>
          </div>
        </header>

        <main id="main" tabIndex={-1} className="min-w-0 flex-1 outline-none">
          <motion.div
            key={pathname}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: EASE_OUT }}
            className="h-full"
          >
            {children}
          </motion.div>
        </main>
      </div>

      <AssistantDrawer />
      <DealDrawer />
      <CommandMenu open={commandOpen} onClose={() => setCommandOpen(false)} />
      <Toaster />
    </div>
  );
}

type SidebarContentProps = {
  pathname: string;
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onOpenCommand: () => void;
};

function SidebarContent({ pathname, collapsed, onToggleCollapse, onOpenCommand }: SidebarContentProps) {
  const { data, settings, setAssistantOpen } = useCrm();
  const counts = {
    tasks: data.tasks.filter((task) => !task.done && task.due === "today").length,
    unread: data.threads.filter((thread) => thread.unread).length,
  };

  return (
    <div className="flex h-full min-h-0 flex-col px-3 pb-3 pt-4">
      <div className={cn("flex h-9 items-center", collapsed ? "justify-center" : "justify-between pl-1.5")}>
        {collapsed ? (
          <Link href="/" aria-label="Harbor home">
            <HarborMark />
          </Link>
        ) : (
          <Link href="/" aria-label="Harbor home">
            <HarborLogo />
          </Link>
        )}
        {onToggleCollapse && !collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="grid size-8 place-items-center rounded-lg text-ink-subtle hover:bg-ink/5 hover:text-ink"
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <PanelLeftClose className="size-4" />
          </button>
        ) : null}
      </div>

      <button
        type="button"
        onClick={() => setAssistantOpen(true)}
        title={collapsed ? "Ask Harbor AI (⌘J)" : undefined}
        aria-label={collapsed ? "Ask Harbor AI" : undefined}
        className={cn(
          "group relative mt-5 flex h-10 items-center gap-2.5 overflow-hidden rounded-xl border border-accent/20 bg-surface text-[13.5px] font-medium text-ink shadow-card transition-colors hover:border-accent/40",
          collapsed ? "justify-center px-0" : "px-3",
        )}
      >
        <span
          className="absolute inset-0 bg-[radial-gradient(120%_120%_at_0%_0%,rgb(0_112_243/0.12),transparent_60%)] opacity-80 transition-opacity group-hover:opacity-100"
          aria-hidden="true"
        />
        <Sparkles className="relative size-4 text-accent" />
        {collapsed ? null : (
          <>
            <span className="relative">Ask Harbor AI</span>
            <kbd className="relative ml-auto rounded-md border border-line bg-sunken px-1.5 font-sans text-[10.5px] text-ink-subtle">⌘J</kbd>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={onOpenCommand}
        title={collapsed ? "Search (⌘K)" : undefined}
        aria-label={collapsed ? "Search workspace" : undefined}
        className={cn(
          "mt-2 flex h-9 items-center gap-2.5 rounded-lg text-[13px] text-ink-subtle transition-colors hover:bg-ink/[0.04] hover:text-ink",
          collapsed ? "justify-center" : "px-3",
        )}
      >
        <Search className="size-4" />
        {collapsed ? null : (
          <>
            <span>Search</span>
            <kbd className="ml-auto rounded-md border border-line bg-surface px-1.5 font-sans text-[10.5px]">⌘K</kbd>
          </>
        )}
      </button>

      <nav className="mt-4 flex flex-col gap-0.5" aria-label="Primary">
        {collapsed ? null : <p className="mb-1 px-3 text-[11px] font-medium uppercase tracking-[0.06em] text-ink-subtle">Workspace</p>}
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} collapsed={collapsed} count={item.badge ? counts[item.badge] : 0} />
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-0.5 pt-4">
        {onToggleCollapse && collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="mb-1 grid h-9 place-items-center rounded-lg text-ink-subtle hover:bg-ink/5 hover:text-ink"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="size-4" />
          </button>
        ) : null}
        <NavLink item={SETTINGS_ITEM} pathname={pathname} collapsed={collapsed} count={0} />
        <ProfileMenu collapsed={collapsed} workspace={settings.workspaceName} />
      </div>
    </div>
  );
}

function NavLink({ item, pathname, collapsed, count }: { item: NavItem; pathname: string; collapsed: boolean; count: number }) {
  const active = normalize(item.href) === pathname;
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      className={cn(
        "relative flex h-9 items-center gap-2.5 rounded-lg text-[13.5px] transition-colors",
        collapsed ? "justify-center" : "px-3",
        active ? "font-medium text-ink" : "text-ink-muted hover:bg-ink/[0.04] hover:text-ink",
      )}
    >
      {active ? (
        <motion.span
          layoutId={collapsed ? "nav-active-collapsed" : "nav-active"}
          className="absolute inset-0 rounded-lg border border-line bg-surface shadow-card"
          transition={SPRING_LAYOUT}
        />
      ) : null}
      <Icon className={cn("relative size-[17px]", active ? "text-accent" : "")} />
      {collapsed ? (
        count > 0 ? <span className="absolute right-2 top-2 size-1.5 rounded-full bg-accent" title={`${count} pending`} /> : null
      ) : (
        <>
          <span className="relative">{item.label}</span>
          {count > 0 ? (
            <span className="relative ml-auto rounded-full bg-accent-soft px-1.5 text-[11px] font-semibold tabular text-accent-ink">{count}</span>
          ) : null}
        </>
      )}
    </Link>
  );
}

function ProfileMenu({ collapsed, workspace }: { collapsed: boolean; workspace: string }) {
  const me = getRep(CURRENT_REP_ID);
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative mt-1">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={collapsed ? `${me.name}, account menu` : undefined}
        className={cn(
          "flex h-12 w-full items-center gap-2.5 rounded-xl text-left transition-colors hover:bg-ink/[0.04]",
          collapsed ? "justify-center" : "px-2",
        )}
      >
        <Avatar name={me.name} color={me.color} size={30} />
        {collapsed ? null : (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium text-ink">{me.name}</span>
              <span className="block truncate text-[11.5px] text-ink-subtle">{workspace}</span>
            </span>
            <ChevronsUpDown className="size-3.5 text-ink-subtle" />
          </>
        )}
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            role="menu"
            aria-label="Account"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className={cn(
              "absolute bottom-full z-40 mb-2 w-60 origin-bottom-left rounded-xl border border-line bg-surface p-1.5 shadow-raised",
              collapsed ? "left-0" : "inset-x-0 w-auto",
            )}
          >
            <div className="px-2.5 pb-2 pt-1.5">
              <p className="text-[13px] font-medium text-ink">{me.name}</p>
              <p className="text-[12px] text-ink-subtle">{me.email}</p>
            </div>
            <div className="my-1 h-px bg-line" />
            <Link
              role="menuitem"
              href="/login/"
              className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] text-ink-muted hover:bg-ink/[0.04] hover:text-ink"
            >
              <Repeat className="size-4" />
              Switch workspace
            </Link>
            <Link
              role="menuitem"
              href="/login/"
              className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] text-ink-muted hover:bg-ink/[0.04] hover:text-ink"
            >
              <LogOut className="size-4" />
              Sign out
            </Link>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
