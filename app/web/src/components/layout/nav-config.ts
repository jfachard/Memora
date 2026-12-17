import type { LucideIcon } from "lucide-react";
import {
  ChartColumn,
  CircleHelp,
  LayoutDashboard,
  Settings,
} from "lucide-react";
import { ROUTES } from "@/lib/routes";

export type NavKey = "dashboard" | "stats" | "guide" | "settings";

export type NavLabelKey = NavKey;

export type NavItem = {
  key: NavKey;
  href: string;
  labelKey: NavLabelKey;
};

export type TabItem = NavItem & {
  Icon: LucideIcon;
};

/** Primary destinations shown in the desktop top nav. */
export const DESKTOP_PRIMARY_NAV: NavItem[] = [
  { key: "dashboard", href: ROUTES.dashboard, labelKey: "dashboard" },
  { key: "stats", href: ROUTES.stats, labelKey: "stats" },
  { key: "guide", href: ROUTES.guide, labelKey: "guide" },
];

/** Bottom tab destinations (mobile ≤720px). */
export const MOBILE_TAB_NAV: TabItem[] = [
  {
    key: "dashboard",
    href: ROUTES.dashboard,
    labelKey: "dashboard",
    Icon: LayoutDashboard,
  },
  {
    key: "stats",
    href: ROUTES.stats,
    labelKey: "stats",
    Icon: ChartColumn,
  },
  {
    key: "guide",
    href: ROUTES.guide,
    labelKey: "guide",
    Icon: CircleHelp,
  },
  {
    key: "settings",
    href: ROUTES.settings,
    labelKey: "settings",
    Icon: Settings,
  },
];

export function navLabelPath(labelKey: NavLabelKey): `common.${NavLabelKey}` {
  return `common.${labelKey}`;
}

export function isNavActive(active: NavKey | undefined, key: NavKey): boolean {
  return active === key;
}

export function navLinkClassName(
  base: string,
  active: boolean,
  activeClass = "memora-nav-link-active",
): string {
  return active ? `${base} ${activeClass}` : base;
}
