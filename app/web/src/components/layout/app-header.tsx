"use client";

import { MemoraLogo } from "@/components/auth/logo";
import { DesktopNav } from "@/components/layout/desktop-nav";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import type { NavKey } from "@/components/layout/nav-config";
import { useSignOut } from "@/lib/use-sign-out";
import { ROUTES } from "@/lib/routes";

type AppHeaderProps = {
  active?: NavKey;
};

/**
 * App chrome: logo + desktop top nav, plus mobile floating tab bar.
 * Visibility is CSS-driven (desktop nav / tab bar swap at 720px).
 */
export function AppHeader({ active }: AppHeaderProps) {
  const signOut = useSignOut();

  return (
    <>
      <header className="memora-app-bar">
        <MemoraLogo href={ROUTES.dashboard} />
        <DesktopNav active={active} onSignOut={() => void signOut()} />
      </header>
      <MobileTabBar active={active} />
    </>
  );
}
