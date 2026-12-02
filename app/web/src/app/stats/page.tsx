"use client";

import { useCallback, useEffect, useState } from "react";
import { Flame, RefreshCw, Trophy } from "lucide-react";
import { RequireAuth } from "@/components/auth/require-auth";
import { AppHeader } from "@/components/layout/app-header";
import { DailyReviewsBars } from "@/components/stats/daily-reviews-bars";
import { DeckMasteryList } from "@/components/stats/deck-mastery-list";
import { ReviewsOverTime } from "@/components/stats/reviews-over-time";
import { StreakHeatmap } from "@/components/stats/streak-heatmap";
import {
  ListLoadingSkeleton,
  StatGridSkeleton,
} from "@/components/ui/memora-loader";
import { t } from "@/lib/i18n";
import { fetchStatsPage, type StatsPageData } from "@/lib/stats";

function StatsContent() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<StatsPageData | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await fetchStatsPage());
    } catch (err) {
      setError(err instanceof Error ? err.message : t("errors.couldntLoad"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <AppHeader active="stats" />
      <main className="memora-page">
        <div className="memora-container">
          <div className="memora-dashboard-hero">
            <div>
              <p className="memora-kicker memora-kicker-accent">{t("stats.kicker")}</p>
              <h1 className="memora-display memora-display-lg memora-dashboard-title">
                {t("stats.title")}
              </h1>
              <p className="memora-text-muted memora-dashboard-subtitle">
                {t("stats.subtitle")}
              </p>
            </div>
          </div>

          {error ? (
            <div className="memora-surface memora-empty-state">
              <p className="memora-field-error">{error}</p>
              <button
                type="button"
                className="memora-btn memora-btn-secondary"
                onClick={() => void load()}
              >
                <RefreshCw size={16} strokeWidth={1.75} aria-hidden />
                {t("common.retry")}
              </button>
            </div>
          ) : null}

          {!error && loading ? (
            <>
              <section className="memora-stat-grid">
                <StatGridSkeleton count={3} />
              </section>
              <div className="memora-deck-section">
                <ListLoadingSkeleton
                  variant="card"
                  count={2}
                  label={t("stats.loading")}
                />
              </div>
            </>
          ) : null}

          {!error && !loading && data ? (
            <>
              <section className="memora-stat-grid">
                <article className="memora-surface memora-stat-card">
                  <p className="memora-kicker memora-stat-kicker">
                    <Flame size={12} strokeWidth={1.75} aria-hidden />
                    {t("stats.currentStreak")}
                  </p>
                  <p className="memora-stat-value">
                    <span className="memora-pill memora-pill-streak">
                      {t(
                        data.streak.current_streak === 1
                          ? "stats.streakValue"
                          : "stats.streakValuePlural",
                        { count: data.streak.current_streak },
                      )}
                    </span>
                  </p>
                </article>
                <article className="memora-surface memora-stat-card">
                  <p className="memora-kicker memora-stat-kicker">
                    <Trophy size={12} strokeWidth={1.75} aria-hidden />
                    {t("stats.best")}
                  </p>
                  <p className="memora-stat-value">
                    {t(
                      data.streak.longest_streak === 1
                        ? "stats.streakValue"
                        : "stats.streakValuePlural",
                      { count: data.streak.longest_streak },
                    )}
                  </p>
                </article>
                <article className="memora-surface memora-stat-card">
                  <p className="memora-kicker">{t("stats.totalReviews")}</p>
                  <p className="memora-stat-value">
                    {data.summary.total_cards_reviewed}
                  </p>
                </article>
              </section>

              <section className="memora-deck-section">
                <div className="memora-deck-section-header">
                  <div>
                    <h2 className="memora-section-title">{t("stats.activityCalendar")}</h2>
                    <p className="memora-text-muted">
                      {t("stats.heatmapSubtitle")}
                    </p>
                  </div>
                </div>
                <div className="memora-surface memora-stats-panel">
                  <StreakHeatmap activity={data.streak.activity} />
                </div>
              </section>

              <section className="memora-deck-section">
                <div className="memora-deck-section-header">
                  <div>
                    <h2 className="memora-section-title">{t("stats.reviewRhythm")}</h2>
                    <p className="memora-text-muted">
                      {t("stats.rhythmSubtitle")}
                    </p>
                  </div>
                </div>
                <div className="memora-stats-charts">
                  <div className="memora-surface memora-stats-panel">
                    <ReviewsOverTime history={data.history} />
                  </div>
                  <div className="memora-surface memora-stats-panel">
                    <DailyReviewsBars history={data.history} />
                  </div>
                </div>
              </section>

              <section className="memora-deck-section">
                <div className="memora-deck-section-header">
                  <div>
                    <h2 className="memora-section-title">{t("stats.masteryByDeck")}</h2>
                    <p className="memora-text-muted">
                      {t("stats.masterySubtitle")}
                    </p>
                  </div>
                </div>
                <DeckMasteryList decks={data.decks} />
              </section>
            </>
          ) : null}
        </div>
      </main>
    </>
  );
}

export default function StatsPage() {
  return (
    <RequireAuth>
      <StatsContent />
    </RequireAuth>
  );
}
