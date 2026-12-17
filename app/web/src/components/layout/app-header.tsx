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

type AppHeaderProps = {
  active?: "dashboard" | "stats" | "guide" | "settings";
};

export function AppHeader({ active }: AppHeaderProps) {
  const router = useRouter();

  const logout = async () => {
    await logoutSession();
    router.replace(ROUTES.login);
  };

  return (
    <header className="memora-app-bar">
      <MemoraLogo href={ROUTES.dashboard} />
      <nav className="memora-app-nav" aria-label={t("common.appNav")}>
        <Link
          href={ROUTES.dashboard}
          className={`memora-nav-link${active === "dashboard" ? " memora-nav-link-active" : ""}`}
          aria-label={t("common.dashboard")}
          aria-current={active === "dashboard" ? "page" : undefined}
        >
          <LayoutDashboard size={16} strokeWidth={1.75} aria-hidden />
          <span className="memora-nav-label">{t("common.dashboard")}</span>
        </Link>
        <Link
          href={ROUTES.stats}
          className={`memora-nav-link${active === "stats" ? " memora-nav-link-active" : ""}`}
          aria-label={t("common.stats")}
          aria-current={active === "stats" ? "page" : undefined}
        >
          <ChartColumn size={16} strokeWidth={1.75} aria-hidden />
          <span className="memora-nav-label">{t("common.stats")}</span>
        </Link>
        <Link
          href={ROUTES.guide}
          className={`memora-btn memora-btn-secondary${active === "guide" ? " memora-nav-link-active" : ""}`}
          aria-label={t("common.guide")}
          aria-current={active === "guide" ? "page" : undefined}
        >
          <CircleHelp size={16} strokeWidth={1.75} aria-hidden />
          <span className="memora-btn-label">{t("common.guide")}</span>
        </Link>
        <Link
          href={ROUTES.settings}
          className={`memora-btn memora-btn-secondary${active === "settings" ? " memora-nav-link-active" : ""}`}
          aria-label={t("common.settings")}
          aria-current={active === "settings" ? "page" : undefined}
        >
          <Settings size={16} strokeWidth={1.75} aria-hidden />
          <span className="memora-btn-label">{t("common.settings")}</span>
        </Link>
        <button
          type="button"
          className="memora-btn memora-btn-secondary"
          onClick={() => void logout()}
          aria-label={t("auth.signOut")}
        >
          <LogOut size={16} strokeWidth={1.75} aria-hidden />
          <span className="memora-btn-label">{t("auth.signOut")}</span>
        </button>
      </nav>
    </header>
  );
}
