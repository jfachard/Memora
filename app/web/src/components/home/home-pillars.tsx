import type { LucideIcon } from "lucide-react";
import { Flame, Library, Timer } from "lucide-react";
import { t } from "@/lib/i18n";

const pillars: {
  titleKey: string;
  bodyKey: string;
  icon: LucideIcon;
}[] = [
  {
    titleKey: "home.featureSpacedTitle",
    bodyKey: "home.featureSpacedBody",
    icon: Timer,
  },
  {
    titleKey: "home.featureDecksTitle",
    bodyKey: "home.featureDecksBody",
    icon: Library,
  },
  {
    titleKey: "home.featureRoutineTitle",
    bodyKey: "home.featureRoutineBody",
    icon: Flame,
  },
];

export function HomePillars() {
  return (
    <section className="memora-home-pillars" aria-labelledby="home-pillars-label">
      <p id="home-pillars-label" className="memora-kicker memora-kicker-accent">
        {t("home.pillarsLabel")}
      </p>
      <div className="memora-home-pillars-grid">
        {pillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <article key={pillar.titleKey} className="memora-home-pillar">
              <div className="memora-feature-icon" aria-hidden>
                <Icon size={18} strokeWidth={1.75} />
              </div>
              <h2 className="memora-heading memora-home-pillar-title">
                {t(pillar.titleKey)}
              </h2>
              <p className="memora-text-muted memora-home-pillar-body">
                {t(pillar.bodyKey)}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
