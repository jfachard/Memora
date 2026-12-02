import type { Metadata } from "next";
import Link from "next/link";
import { Home, LayoutDashboard } from "lucide-react";
import { MemoraLogo } from "@/components/auth/logo";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: t("seo.notFoundTitle"),
  description: t("seo.notFoundDescription"),
  path: "/404",
  noIndex: true,
});

export default function NotFound() {
  return (
    <>
      <header className="memora-app-bar">
        <MemoraLogo />
      </header>

      <main className="memora-page">
        <div className="memora-container">
          <section className="memora-not-found">
            <p className="memora-kicker memora-kicker-accent">{t("common.notFoundKicker")}</p>
            <p className="memora-not-found-code" aria-hidden="true">
              404
            </p>
            <h1 className="memora-display memora-display-lg">
              {t("common.notFoundTitle")}
            </h1>
            <p className="memora-text-muted memora-not-found-copy">
              {t("common.notFoundCopy")}
            </p>
            <div className="memora-not-found-actions">
              <Link href={ROUTES.dashboard} className="memora-btn memora-btn-primary">
                <LayoutDashboard size={16} strokeWidth={1.75} aria-hidden />
                {t("common.dashboard")}
              </Link>
              <Link href={ROUTES.home} className="memora-btn memora-btn-secondary">
                <Home size={16} strokeWidth={1.75} aria-hidden />
                {t("common.home")}
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
