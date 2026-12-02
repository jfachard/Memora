"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Archive,
  Flame,
  Layers,
  Library,
  Play,
  Plus,
  RefreshCw,
} from "lucide-react";
import { RequireAuth } from "@/components/auth/require-auth";
import { CreateDeckModal } from "@/components/dashboard/create-deck-modal";
import { DeckRow } from "@/components/dashboard/deck-row";
import { AppHeader } from "@/components/layout/app-header";
import {
  ListLoadingSkeleton,
  StatGridSkeleton,
} from "@/components/ui/memora-loader";
import { fetchDashboardData } from "@/lib/dashboard";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";
import type { DashboardDeck, StatsSummary } from "@/lib/types";

function DashboardContent() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [decks, setDecks] = useState<DashboardDeck[]>([]);
  const [summary, setSummary] = useState<StatsSummary | null>(null);
  const [totalDue, setTotalDue] = useState(0);
  const [focusDeck, setFocusDeck] = useState<DashboardDeck | null>(null);

  const load = useCallback(async (includeArchived: boolean) => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchDashboardData(includeArchived);
      setDecks(data.decks);
      setSummary(data.summary);
      setTotalDue(data.totalDue);
      setFocusDeck(data.focusDeck);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("errors.couldntLoad"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(showArchived);
  }, [load, showArchived]);

  const visibleDecks = showArchived
    ? decks
    : decks.filter((deck) => !deck.is_archived);

  const streak = summary?.current_streak ?? 0;

  return (
    <>
      <AppHeader active="dashboard" />

      <main className="memora-page">
        <div className="memora-container">
          <div className="memora-dashboard-hero">
            <div>
              <p className="memora-kicker memora-kicker-accent">{t("dashboard.kicker")}</p>
              <h1 className="memora-display memora-display-lg memora-dashboard-title">
                {t("dashboard.title")}
              </h1>
              <p className="memora-text-muted memora-dashboard-subtitle">
                {totalDue > 0
                  ? t(
                      totalDue === 1
                        ? "dashboard.cardsDue"
                        : "dashboard.cardsDuePlural",
                      { count: totalDue },
                    )
                  : t("dashboard.nothingDue")}
              </p>
            </div>

            <div className="memora-dashboard-actions">
              <button
                type="button"
                className="memora-btn memora-btn-secondary"
                onClick={() => setCreateOpen(true)}
              >
                <Plus size={16} strokeWidth={1.75} aria-hidden />
                {t("dashboard.createDeck")}
              </button>
              {focusDeck ? (
                <Link
                  href={ROUTES.reviewDeck(focusDeck._id)}
                  className="memora-btn memora-btn-primary memora-btn-lg"
                >
                  <Play size={16} strokeWidth={1.75} aria-hidden />
                  {t("dashboard.startReviewWithDeck", { title: focusDeck.title })}
                </Link>
              ) : (
                <button
                  type="button"
                  className="memora-btn memora-btn-primary memora-btn-lg"
                  disabled
                >
                  <Play size={16} strokeWidth={1.75} aria-hidden />
                  {t("dashboard.startReview")}
                </button>
              )}
            </div>
          </div>

          <section className="memora-stat-grid">
            {loading ? (
              <StatGridSkeleton count={3} />
            ) : (
              <>
                <article className="memora-surface memora-stat-card">
                  <p className="memora-kicker memora-stat-kicker">
                    <Layers size={12} strokeWidth={1.75} aria-hidden />
                    {t("dashboard.dueToday")}
                  </p>
                  <p className="memora-stat-value">{totalDue}</p>
                </article>
                <article className="memora-surface memora-stat-card">
                  <p className="memora-kicker memora-stat-kicker">
                    <Library size={12} strokeWidth={1.75} aria-hidden />
                    {t("dashboard.activeDecks")}
                  </p>
                  <p className="memora-stat-value">{summary?.total_decks ?? 0}</p>
                </article>
                <article className="memora-surface memora-stat-card">
                  <p className="memora-kicker memora-stat-kicker">
                    <Flame size={12} strokeWidth={1.75} aria-hidden />
                    {t("dashboard.streak")}
                  </p>
                  <p className="memora-stat-value">
                    <span className="memora-pill memora-pill-streak">
                      <Flame size={14} strokeWidth={1.75} aria-hidden />
                      {t(
                        streak === 1
                          ? "stats.streakValue"
                          : "stats.streakValuePlural",
                        { count: streak },
                      )}
                    </span>
                  </p>
                </article>
              </>
            )}
          </section>

          <section className="memora-deck-section">
            <div className="memora-deck-section-header">
              <div>
                <h2 className="memora-section-title">{t("dashboard.yourDecks")}</h2>
                <p className="memora-text-muted">
                  {t("dashboard.decksSubtitle")}
                </p>
              </div>

              <label className="memora-toggle">
                <input
                  type="checkbox"
                  checked={showArchived}
                  onChange={(event) => setShowArchived(event.target.checked)}
                />
                <Archive size={14} strokeWidth={1.75} aria-hidden />
                <span>{t("dashboard.showArchived")}</span>
              </label>
            </div>

            {error ? (
              <div className="memora-surface memora-empty-state">
                <p className="memora-field-error">{error}</p>
                <button
                  type="button"
                  className="memora-btn memora-btn-secondary"
                  onClick={() => void load(showArchived)}
                >
                  <RefreshCw size={16} strokeWidth={1.75} aria-hidden />
                  {t("common.retry")}
                </button>
              </div>
            ) : null}

            {!error && loading ? (
              <ListLoadingSkeleton
                variant="deck"
                count={4}
                label={t("dashboard.loadingDecks")}
              />
            ) : null}

            {!error && !loading && visibleDecks.length === 0 ? (
              <div className="memora-surface memora-empty-state">
                <Library size={28} strokeWidth={1.5} className="memora-empty-icon" aria-hidden />
                <p className="memora-text-muted">
                  {t("dashboard.emptyDecks")}
                </p>
                <button
                  type="button"
                  className="memora-btn memora-btn-primary"
                  onClick={() => setCreateOpen(true)}
                >
                  <Plus size={16} strokeWidth={1.75} aria-hidden />
                  {t("dashboard.createDeck")}
                </button>
              </div>
            ) : null}

            {!error && !loading && visibleDecks.length > 0 ? (
              <div className="memora-deck-list">
                {visibleDecks.map((deck) => (
                  <DeckRow key={deck._id} deck={deck} />
                ))}
              </div>
            ) : null}
          </section>
        </div>
      </main>

      <CreateDeckModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          void load(showArchived);
        }}
      />
    </>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}
