"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  Flame,
  Layers,
  Library,
  LogOut,
  Play,
  Plus,
  RefreshCw,
} from "lucide-react";
import { MemoraLogo } from "@/components/auth/logo";
import { RequireAuth } from "@/components/auth/require-auth";
import { CreateDeckModal } from "@/components/dashboard/create-deck-modal";
import { DeckRow } from "@/components/dashboard/deck-row";
import { fetchDashboardData } from "@/lib/dashboard";
import { clearTokens } from "@/lib/auth-storage";
import { ROUTES } from "@/lib/routes";
import type { DashboardDeck, StatsSummary } from "@/lib/types";

function DashboardContent() {
  const router = useRouter();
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
      setError(err instanceof Error ? err.message : "Chargement impossible");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(showArchived);
  }, [load, showArchived]);

  const logout = () => {
    clearTokens();
    router.replace(ROUTES.login);
  };

  const visibleDecks = showArchived
    ? decks
    : decks.filter((deck) => !deck.is_archived);

  return (
    <>
      <header className="memora-app-bar">
        <MemoraLogo href={ROUTES.dashboard} />
        <nav className="memora-app-nav">
          <Link href={ROUTES.dashboard} className="memora-nav-link memora-nav-link-active">
            Dashboard
          </Link>
          <button
            type="button"
            className="memora-btn memora-btn-secondary"
            onClick={logout}
          >
            <LogOut size={16} strokeWidth={1.75} aria-hidden />
            Déconnexion
          </button>
        </nav>
      </header>

      <main className="memora-page">
        <div className="memora-container">
          <div className="memora-dashboard-hero">
            <div>
              <p className="memora-kicker memora-kicker-accent">Dashboard</p>
              <h1 className="memora-display memora-display-lg memora-dashboard-title">
                Bon retour.
              </h1>
              <p className="memora-text-muted memora-dashboard-subtitle">
                {totalDue > 0
                  ? `${totalDue} carte${totalDue > 1 ? "s" : ""} à réviser aujourd’hui.`
                  : "Rien de dû pour l’instant — streak intact si tu as déjà révisé."}
              </p>
            </div>

            <div className="memora-dashboard-actions">
              <button
                type="button"
                className="memora-btn memora-btn-secondary"
                onClick={() => setCreateOpen(true)}
              >
                <Plus size={16} strokeWidth={1.75} aria-hidden />
                Créer un deck
              </button>
              {focusDeck ? (
                <Link
                  href={ROUTES.reviewDeck(focusDeck._id)}
                  className="memora-btn memora-btn-primary memora-btn-lg"
                >
                  <Play size={16} strokeWidth={1.75} aria-hidden />
                  Start review · {focusDeck.title}
                </Link>
              ) : (
                <button
                  type="button"
                  className="memora-btn memora-btn-primary memora-btn-lg"
                  disabled
                >
                  <Play size={16} strokeWidth={1.75} aria-hidden />
                  Start review
                </button>
              )}
            </div>
          </div>

          <section className="memora-stat-grid">
            <article className="memora-surface memora-stat-card">
              <p className="memora-kicker memora-stat-kicker">
                <Layers size={12} strokeWidth={1.75} aria-hidden />
                À réviser aujourd&apos;hui
              </p>
              <p className="memora-stat-value">{loading ? "—" : totalDue}</p>
            </article>
            <article className="memora-surface memora-stat-card">
              <p className="memora-kicker memora-stat-kicker">
                <Library size={12} strokeWidth={1.75} aria-hidden />
                Decks actifs
              </p>
              <p className="memora-stat-value">
                {loading ? "—" : (summary?.total_decks ?? 0)}
              </p>
            </article>
            <article className="memora-surface memora-stat-card">
              <p className="memora-kicker memora-stat-kicker">
                <Flame size={12} strokeWidth={1.75} aria-hidden />
                Streak
              </p>
              <p className="memora-stat-value">
                {loading ? "—" : (
                  <span className="memora-pill memora-pill-streak">
                    <Flame size={14} strokeWidth={1.75} aria-hidden />
                    {summary?.current_streak ?? 0} jour
                    {(summary?.current_streak ?? 0) > 1 ? "s" : ""}
                  </span>
                )}
              </p>
            </article>
          </section>

          <section className="memora-deck-section">
            <div className="memora-deck-section-header">
              <div>
                <h2 className="memora-section-title">Tes decks</h2>
                <p className="memora-text-muted">
                  Maîtrise et cartes dues, triés par priorité.
                </p>
              </div>

              <label className="memora-toggle">
                <input
                  type="checkbox"
                  checked={showArchived}
                  onChange={(event) => setShowArchived(event.target.checked)}
                />
                <Archive size={14} strokeWidth={1.75} aria-hidden />
                <span>Afficher les archives</span>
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
                  Réessayer
                </button>
              </div>
            ) : null}

            {!error && loading ? (
              <div className="memora-surface memora-empty-state">
                <p className="memora-text-muted">Chargement des decks…</p>
              </div>
            ) : null}

            {!error && !loading && visibleDecks.length === 0 ? (
              <div className="memora-surface memora-empty-state">
                <Library size={28} strokeWidth={1.5} className="memora-empty-icon" aria-hidden />
                <p className="memora-text-muted">
                  Aucun deck pour l’instant. Crée-en un pour commencer.
                </p>
                <button
                  type="button"
                  className="memora-btn memora-btn-primary"
                  onClick={() => setCreateOpen(true)}
                >
                  <Plus size={16} strokeWidth={1.75} aria-hidden />
                  Créer un deck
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
