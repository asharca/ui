"use client";

import { Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState, type ReactNode } from "react";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { bots, footer, nav, site } from "./data";
import { BotMascot, OrbitLogo } from "./mascot";
import { PressLink } from "./ui";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-white px-4 py-2 text-sm font-medium text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname === href.replace(/\/$/, "") || pathname.startsWith(href);
}

function Navbar() {
  const pathname = usePathname() ?? "/";
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const menuId = useId();

  // A navigation closes the mobile menu.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-black/75 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 sm:px-8">
        <Link href="/" aria-label="Orbit home" className="rounded-full">
          <OrbitLogo />
        </Link>
        <nav aria-label="Primary" className="hidden flex-1 md:block">
          <ul className="flex items-center gap-1" onMouseLeave={() => setHovered(null)}>
            {nav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href} className="relative">
                  {hovered === item.href ? (
                    <motion.span
                      layoutId="nav-hover"
                      transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                      className="absolute inset-0 rounded-full bg-white/[0.07]"
                    />
                  ) : null}
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onMouseEnter={() => setHovered(item.href)}
                    onFocus={() => setHovered(item.href)}
                    className={cn(
                      "relative inline-flex h-9 items-center rounded-full px-3.5 text-sm transition-colors",
                      active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Link
            href="/download/#sign-in"
            className="hidden h-9 items-center rounded-full px-3.5 text-sm text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
          >
            Sign in
          </Link>
          <PressLink href="/download/" size="sm" className="h-9 px-4">
            Download
          </PressLink>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex size-9 items-center justify-center rounded-full text-foreground ring-1 ring-inset ring-white/10 md:hidden"
          >
            {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.nav
            id={menuId}
            aria-label="Mobile"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0, transition: { duration: 0.16, ease: EASE_OUT } }}
            transition={reduce ? { duration: 0 } : { duration: 0.28, ease: EASE_OUT }}
            className="overflow-hidden border-t border-white/[0.06] md:hidden"
          >
            <ul className="flex flex-col gap-1 px-5 py-4">
              {[...nav, { href: "/download/#sign-in", label: "Sign in" }].map((item, index) => (
                <motion.li
                  key={item.href}
                  initial={{ opacity: 0, x: reduce ? 0 : -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: reduce ? 0 : 0.04 * index, duration: 0.24, ease: EASE_OUT }}
                >
                  <Link
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className="flex h-11 items-center rounded-xl px-3 text-[15px] text-muted-foreground transition-colors hover:bg-white/[0.05] hover:text-foreground aria-[current=page]:text-foreground"
                  >
                    {item.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-white/[0.06]">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-10 pt-16 sm:px-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <OrbitLogo />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{site.tagline}</p>
          <div className="mt-6 flex -space-x-2">
            {bots.map((bot) => (
              <Link
                key={bot.slug}
                href={`/bots/${bot.slug}/`}
                aria-label={bot.name}
                className="rounded-full ring-4 ring-black transition-transform hover:-translate-y-1"
              >
                <BotMascot color={bot.color} size={30} />
              </Link>
            ))}
          </div>
        </div>
        {footer.columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-[13px] font-medium text-foreground">{column.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-3 border-t border-white/[0.06] px-5 py-6 text-[13px] text-subtle-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>© 2026 {site.name}. A template built with beUI.</p>
        <p className="tabular">Version {site.version} · All systems normal</p>
      </div>
      <p
        aria-hidden="true"
        className="pointer-events-none select-none text-center text-[22vw] font-semibold leading-[0.8] tracking-[-0.06em] text-white/[0.035]"
      >
        orbit
      </p>
    </footer>
  );
}
