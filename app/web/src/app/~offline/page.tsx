import type { Metadata } from "next";
import Link from "next/link";
import { WifiOff } from "lucide-react";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: t("pwa.offlineTitle"),
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <main className="memora-page">
      <div className="memora-not-found">
        <p className="memora-text-accent" aria-hidden>
          <WifiOff size={36} strokeWidth={1.5} />
        </p>
        <p className="memora-kicker memora-kicker-accent">{t("pwa.offlineKicker")}</p>
        <h1 className="memora-display memora-display-lg">{t("pwa.offlineTitle")}</h1>
        <p className="memora-text-muted memora-not-found-copy">{t("pwa.offlineCopy")}</p>
        <div className="memora-not-found-actions">
          <Link href={ROUTES.home} className="memora-btn memora-btn-primary">
            {t("pwa.offlineRetry")}
          </Link>
        </div>
      </div>
    </main>
  );
}
