"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChartColumn,
  CircleHelp,
  LayoutDashboard,
  LogOut,
  Settings,
} from "lucide-react";
import { MemoraLogo } from "@/components/auth/logo";
import { logoutSession } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";

type NavKey = "dashboard" | "stats" | "guide" | "settings";

type AppHeaderProps = {
  active?: NavKey;
};

const PRIMARY: { key: NavKey; href: string; labelKey: "dashboard" | "stats" | "guide" }[] = [
  { key: "dashboard", href: ROUTES.dashboard, labelKey: "dashboard" },
  { key: "stats", href: ROUTES.stats, labelKey: "stats" },
  { key: "guide", href: ROUTES.guide, labelKey: "guide" },
];

const TABS: {
  key: NavKey;
  href: string;
  labelKey: "dashboard" | "stats" | "guide" | "settings";
  Icon: typeof LayoutDashboard;
}[] = [
  { key: "dashboard", href: ROUTES.dashboard, labelKey: "dashboard", Icon: LayoutDashboard },
  { key: "stats", href: ROUTES.stats, labelKey: "stats", Icon: ChartColumn },
  { key: "guide", href: ROUTES.guide, labelKey: "guide", Icon: CircleHelp },
  { key: "settings", href: ROUTES.settings, labelKey: "settings", Icon: Settings },
];

export function AppHeader({ active }: AppHeaderProps) {
  const router = useRouter();

  const logout = async () => {
    await logoutSession();
    router.replace(ROUTES.login);
  };

  return (
    <>
      <header className="memora-app-bar">
        <MemoraLogo href={ROUTES.dashboard} />
        <nav className="memora-app-nav" aria-label={t("common.appNav")}>
          <div className="memora-app-nav-primary">
            {PRIMARY.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={`memora-nav-link${active === item.key ? " memora-nav-link-active" : ""}`}
                aria-current={active === item.key ? "page" : undefined}
              >
                {t(`common.${item.labelKey}`)}
              </Link>
            ))}
          </div>
          <div className="memora-app-nav-utils">
            <Link
              href={ROUTES.settings}
              className={`memora-nav-link memora-nav-link-quiet${active === "settings" ? " memora-nav-link-active" : ""}`}
              aria-current={active === "settings" ? "page" : undefined}
            >
              <Settings size={16} strokeWidth={1.75} aria-hidden />
              <span>{t("common.settings")}</span>
            </Link>
            <button
              type="button"
              className="memora-nav-link memora-nav-link-quiet"
              onClick={() => void logout()}
            >
              <LogOut size={16} strokeWidth={1.75} aria-hidden />
              <span>{t("auth.signOut")}</span>
            </button>
          </div>
        </nav>
      </header>

      <nav className="memora-tab-bar" aria-label={t("common.appNav")}>
        <div className="memora-tab-bar-inner">
          {TABS.map(({ key, href, labelKey, Icon }) => {
            const isActive = active === key;
            return (
              <Link
                key={key}
                href={href}
                className={`memora-tab-item${isActive ? " memora-tab-item-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="memora-tab-icon" aria-hidden>
                  <Icon size={20} strokeWidth={isActive ? 2.15 : 1.7} />
                </span>
                <span className="memora-tab-label">{t(`common.${labelKey}`)}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
