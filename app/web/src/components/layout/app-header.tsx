"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { MemoraLogo } from "@/components/auth/logo";
import { clearTokens } from "@/lib/auth-storage";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";

type AppHeaderProps = {
  active?: "dashboard" | "stats";
};

export function AppHeader({ active }: AppHeaderProps) {
  const router = useRouter();

  const logout = () => {
    clearTokens();
    router.replace(ROUTES.login);
  };

  return (
    <header className="memora-app-bar">
      <MemoraLogo href={ROUTES.dashboard} />
      <nav className="memora-app-nav">
        <Link
          href={ROUTES.dashboard}
          className={`memora-nav-link${active === "dashboard" ? " memora-nav-link-active" : ""}`}
        >
          {t("common.dashboard")}
        </Link>
        <Link
          href={ROUTES.stats}
          className={`memora-nav-link${active === "stats" ? " memora-nav-link-active" : ""}`}
        >
          {t("common.stats")}
        </Link>
        <button
          type="button"
          className="memora-btn memora-btn-secondary"
          onClick={logout}
          aria-label={t("auth.signOut")}
        >
          <LogOut size={16} strokeWidth={1.75} aria-hidden />
          <span className="memora-btn-label">{t("auth.signOut")}</span>
        </button>
      </nav>
    </header>
  );
}
