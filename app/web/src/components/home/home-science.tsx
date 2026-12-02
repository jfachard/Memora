import { t } from "@/lib/i18n";

const POINTS = [
  {
    titleKey: "home.scienceForgetTitle",
    bodyKey: "home.scienceForgetBody",
  },
  {
    titleKey: "home.scienceSpaceTitle",
    bodyKey: "home.scienceSpaceBody",
  },
  {
    titleKey: "home.scienceTestTitle",
    bodyKey: "home.scienceTestBody",
  },
] as const;

const SOURCES = [
  {
    labelKey: "home.scienceSourceEbbinghaus",
    href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4492928/",
  },
  {
    labelKey: "home.scienceSourceCepeda",
    href: "https://doi.org/10.1037/0033-2909.132.3.354",
  },
  {
    labelKey: "home.scienceSourceRoediger",
    href: "https://doi.org/10.1111/j.1467-9280.2006.01693.x",
  },
  {
    labelKey: "home.scienceSourceRowland",
    href: "https://doi.org/10.1037/a0037559",
  },
] as const;

export function HomeScience() {
  return (
    <section className="memora-home-science" aria-labelledby="home-science-title">
      <p className="memora-kicker memora-kicker-accent">{t("home.scienceLabel")}</p>
      <h2 id="home-science-title" className="memora-display memora-home-science-title">
        {t("home.scienceTitle")}
      </h2>
      <p className="memora-text-muted memora-home-science-lead">{t("home.scienceLead")}</p>

      <div className="memora-home-science-layout">
        <figure className="memora-home-science-figure">
          <svg
            className="memora-home-science-svg"
            viewBox="0 0 360 180"
            role="img"
            aria-label={t("home.scienceCurveCaption")}
          >
            <text x="8" y="16" className="memora-home-science-axis">
              Retention
            </text>
            <text x="300" y="172" className="memora-home-science-axis">
              Time
            </text>
            <line x1="24" y1="20" x2="24" y2="150" className="memora-home-science-grid" />
            <line x1="24" y1="150" x2="340" y2="150" className="memora-home-science-grid" />
            {/* Unreviewed decay */}
            <path
              d="M24 28 C 70 36, 95 92, 130 118 C 165 140, 210 146, 340 148"
              className="memora-home-science-decay"
              fill="none"
            />
            {/* Spaced reviews */}
            <path
              d="M24 28 C 55 34, 72 70, 88 96
                 L 88 52 C 115 58, 130 88, 148 108
                 L 148 58 C 180 64, 205 92, 230 112
                 L 230 62 C 265 70, 300 88, 340 98"
              className="memora-home-science-reviews"
              fill="none"
            />
            <circle cx="88" cy="96" r="3.5" className="memora-home-science-dot" />
            <circle cx="148" cy="108" r="3.5" className="memora-home-science-dot" />
            <circle cx="230" cy="112" r="3.5" className="memora-home-science-dot" />
          </svg>
          <figcaption className="memora-text-muted memora-home-science-caption">
            {t("home.scienceCurveCaption")}
          </figcaption>
        </figure>

        <ol className="memora-home-science-points">
          {POINTS.map((point, index) => (
            <li key={point.titleKey} className="memora-home-science-point">
              <span className="memora-home-science-index" aria-hidden>
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="memora-heading memora-home-science-point-title">
                  {t(point.titleKey)}
                </h3>
                <p className="memora-text-muted memora-home-science-point-body">
                  {t(point.bodyKey)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="memora-home-science-how">
        <h3 className="memora-heading memora-home-science-how-title">
          {t("home.scienceHowTitle")}
        </h3>
        <p className="memora-text-muted memora-home-science-how-body">
          {t("home.scienceHowBody")}
        </p>
      </div>

      <div className="memora-home-science-sources">
        <p className="memora-kicker">{t("home.scienceSources")}</p>
        <ul>
          {SOURCES.map((source) => (
            <li key={source.href}>
              <a href={source.href} target="_blank" rel="noreferrer">
                {t(source.labelKey)}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
