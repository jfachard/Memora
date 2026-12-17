import {
  BookOpen,
  ChartColumn,
  Flame,
  Layers,
  Play,
  Plus,
} from "lucide-react";
import { t } from "@/lib/i18n";

const STEPS = [
  {
    icon: Plus,
    titleKey: "guide.stepDeckTitle",
    bodyKey: "guide.stepDeckBody",
  },
  {
    icon: BookOpen,
    titleKey: "guide.stepCardsTitle",
    bodyKey: "guide.stepCardsBody",
  },
  {
    icon: Play,
    titleKey: "guide.stepReviewTitle",
    bodyKey: "guide.stepReviewBody",
  },
  {
    icon: Layers,
    titleKey: "guide.stepGradesTitle",
    bodyKey: "guide.stepGradesBody",
  },
  {
    icon: ChartColumn,
    titleKey: "guide.stepStatsTitle",
    bodyKey: "guide.stepStatsBody",
  },
  {
    icon: Flame,
    titleKey: "guide.stepStreakTitle",
    bodyKey: "guide.stepStreakBody",
  },
] as const;

export function HowToUseGuide() {
  return (
    <section className="memora-surface memora-guide-panel" aria-label={t("guide.title")}>
      <ol className="memora-guide-list">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <li key={step.titleKey} className="memora-guide-step">
              <span className="memora-guide-index" aria-hidden>
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="memora-feature-icon" aria-hidden>
                <Icon size={18} strokeWidth={1.75} />
              </div>
              <div className="memora-guide-copy">
                <h2 className="memora-heading memora-guide-step-title">
                  {t(step.titleKey)}
                </h2>
                <p className="memora-text-muted memora-guide-step-body">
                  {t(step.bodyKey)}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
