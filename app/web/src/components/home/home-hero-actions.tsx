"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, LayoutDashboard, LogIn, UserPlus } from "lucide-react";
import { isAuthenticated } from "@/lib/auth-storage";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";

export function HomeHeroActions() {
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(isAuthenticated());
  }, []);

  if (authed) {
    return (
      <div className="memora-home-actions">
        <Link href={ROUTES.dashboard} className="memora-btn memora-btn-primary memora-btn-lg">
          <LayoutDashboard size={16} strokeWidth={1.75} aria-hidden />
          {t("home.openDashboard")}
        </Link>
      </div>
    );
  }

  return (
    <div className="memora-home-actions">
      <Link href={ROUTES.register} className="memora-btn memora-btn-primary memora-btn-lg">
        <UserPlus size={16} strokeWidth={1.75} aria-hidden />
        {t("home.createAccount")}
      </Link>
      <Link href={ROUTES.login} className="memora-btn memora-btn-secondary memora-btn-lg">
        <LogIn size={16} strokeWidth={1.75} aria-hidden />
        {t("home.signIn")}
      </Link>
    </div>
  );
}
