"use client";

import { RequireAuth } from "@/components/auth/require-auth";
import { AppHeader } from "@/components/layout/app-header";
import { HowToUseGuide } from "@/components/guide/how-to-use";
import { t } from "@/lib/i18n";

function GuideContent() {
  return (
    <>
      <AppHeader active="guide" />
      <main className="memora-page">
        <div className="memora-container memora-guide-page">
          <div className="memora-dashboard-hero">
            <div>
              <p className="memora-kicker memora-kicker-accent">{t("guide.kicker")}</p>
              <h1 className="memora-display memora-display-lg memora-dashboard-title">
                {t("guide.title")}
              </h1>
              <p className="memora-text-muted memora-dashboard-subtitle">
                {t("guide.lead")}
              </p>
            </div>
          </div>
          <HowToUseGuide />
        </div>
      </main>
    </>
  );
}

export default function GuidePage() {
  return (
    <RequireAuth>
      <GuideContent />
    </RequireAuth>
  );
}
