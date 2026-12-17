"use client";

import Link from "next/link";
import {
  isNavActive,
  MOBILE_TAB_NAV,
  navLabelPath,
  navLinkClassName,
  type NavKey,
} from "@/components/layout/nav-config";
import { t } from "@/lib/i18n";

type MobileTabBarProps = {
  active?: NavKey;
};

export function MobileTabBar({ active }: MobileTabBarProps) {
  return (
    <nav className="memora-tab-bar" aria-label={t("common.appNav")}>
      <div className="memora-tab-bar-inner">
        {MOBILE_TAB_NAV.map(({ key, href, labelKey, Icon }) => {
          const activeHere = isNavActive(active, key);
          return (
            <Link
              key={key}
              href={href}
              className={navLinkClassName(
                "memora-tab-item",
                activeHere,
                "memora-tab-item-active",
              )}
              aria-current={activeHere ? "page" : undefined}
            >
              <span className="memora-tab-icon" aria-hidden>
                <Icon size={20} strokeWidth={activeHere ? 2.15 : 1.7} />
              </span>
              <span className="memora-tab-label">{t(navLabelPath(labelKey))}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
