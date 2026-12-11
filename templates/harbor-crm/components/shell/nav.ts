import { Building2, ChartColumn, Inbox, Settings, SquareKanban, Sun, Users } from "lucide-react";
import type { ComponentType } from "react";

export type NavItem = {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  badge?: "tasks" | "unread";
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Today", icon: Sun, badge: "tasks" },
  { href: "/deals/", label: "Deals", icon: SquareKanban },
  { href: "/contacts/", label: "Contacts", icon: Users },
  { href: "/companies/", label: "Companies", icon: Building2 },
  { href: "/inbox/", label: "Inbox", icon: Inbox, badge: "unread" },
  { href: "/reports/", label: "Reports", icon: ChartColumn },
];

export const SETTINGS_ITEM: NavItem = { href: "/settings/", label: "Settings", icon: Settings };

/** Static export serves `/deals/`; compare routes without the trailing slash. */
export function normalizePath(path: string) {
  return path.replace(/\/+$/, "") || "/";
}
