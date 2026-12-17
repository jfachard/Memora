"use client";

import Link from "next/link";
import { LogOut, Settings } from "lucide-react";
import {
  DESKTOP_PRIMARY_NAV,
  isNavActive,
  navLabelPath,
  navLinkClassName,
  type NavKey,
} from "@/components/layout/nav-config";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";

type DesktopNavProps = {
  active?: NavKey;
  onSignOut: () => void;
};

export function DesktopNav({ active, onSignOut }: DesktopNavProps) {
  return (
    <nav className="memora-app-nav" aria-label={t("common.appNav")}>
      <div className="memora-app-nav-primary">
        {DESKTOP_PRIMARY_NAV.map((item) => {
          const activeHere = isNavActive(active, item.key);
          return (
            <Link
              key={item.key}
              href={item.href}
              className={navLinkClassName("memora-nav-link", activeHere)}
              aria-current={activeHere ? "page" : undefined}
            >
              {t(navLabelPath(item.labelKey))}
            </Link>
          );
        })}
      </div>

      <div className="memora-app-nav-utils">
        <Link
          href={ROUTES.settings}
          className={navLinkClassName(
            "memora-nav-link memora-nav-link-quiet",
            isNavActive(active, "settings"),
          )}
          aria-current={isNavActive(active, "settings") ? "page" : undefined}
        >
          <Settings size={16} strokeWidth={1.75} aria-hidden />
          <span>{t("common.settings")}</span>
        </Link>

        <button
          type="button"
          className="memora-nav-link memora-nav-link-quiet"
          onClick={onSignOut}
        >
          <LogOut size={16} strokeWidth={1.75} aria-hidden />
          <span>{t("auth.signOut")}</span>
        </button>
      </div>
    </nav>
  );
}
