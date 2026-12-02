import Link from "next/link";
import { LogIn, Sparkles } from "lucide-react";
import { MemoraLogo } from "@/components/auth/logo";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";

type SiteHeaderProps = {
  showAuthLinks?: boolean;
};

export function SiteHeader({ showAuthLinks = true }: SiteHeaderProps) {
  return (
    <header className="memora-app-bar">
      <MemoraLogo />
      {showAuthLinks ? (
        <nav className="memora-app-nav">
          <Link href={ROUTES.login} className="memora-btn memora-btn-secondary">
            <LogIn size={16} strokeWidth={1.75} aria-hidden />
            <span className="memora-btn-label">{t("home.signIn")}</span>
          </Link>
          <Link href={ROUTES.register} className="memora-btn memora-btn-primary">
            <Sparkles size={16} strokeWidth={1.75} aria-hidden />
            <span className="memora-btn-label">{t("home.getStarted")}</span>
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
