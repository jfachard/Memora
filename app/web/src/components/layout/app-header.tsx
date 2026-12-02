"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { MemoraLogo } from "@/components/auth/logo";
import { clearTokens } from "@/lib/auth-storage";
import { ROUTES } from "@/lib/routes";

type AppHeaderProps = {
  active?: "dashboard";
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
          Dashboard
        </Link>
        <button
          type="button"
          className="memora-btn memora-btn-secondary"
          onClick={logout}
          aria-label="Déconnexion"
        >
          <LogOut size={16} strokeWidth={1.75} aria-hidden />
          <span className="memora-btn-label">Déconnexion</span>
        </button>
      </nav>
    </header>
  );
}
