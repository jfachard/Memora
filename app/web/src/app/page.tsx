import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { HomeHeroCopy } from "@/components/home/home-hero-copy";
import { HomeHeroVisual } from "@/components/home/home-hero-visual";
import { HomePillars } from "@/components/home/home-pillars";
import { HomeScience } from "@/components/home/home-science";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: t("home.metaTitle"),
  description: t("home.metaDescription"),
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  return (
    <div className="memora-home">
      <SiteHeader />
      <main>
        <section className="memora-home-stage">
          <div className="memora-container memora-home-stage-inner">
            <HomeHeroCopy />
            <HomeHeroVisual />
          </div>
        </section>

        <div className="memora-home-body">
          <div className="memora-container">
            <HomePillars />
            <HomeScience />

            <p className="memora-text-muted memora-home-footer">
              {t("home.alreadyMember")}{" "}
              <Link href={ROUTES.login} className="memora-text-accent-ink">
                {t("home.signIn")}
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
