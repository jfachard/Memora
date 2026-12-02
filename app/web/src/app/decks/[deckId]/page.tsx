"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Plus,
  RefreshCw,
  Play,
} from "lucide-react";
import { RequireAuth } from "@/components/auth/require-auth";
import { CardFormModal } from "@/components/deck/card-form-modal";
import { CardRow } from "@/components/deck/card-row";
import { ImportPdfButton } from "@/components/deck/import-pdf-button";
import { AppHeader } from "@/components/layout/app-header";
import {
  ListLoadingSkeleton,
  SkeletonPulse,
  StatGridSkeleton,
} from "@/components/ui/memora-loader";
import { apiFetch } from "@/lib/api";
import { htmlToPlainPreview } from "@/lib/card-content";
import { fetchDeckDetail } from "@/lib/deck-detail";
import { ROUTES } from "@/lib/routes";
import type { Card, Deck, DeckStat } from "@/lib/types";
import { DECK_CATEGORY_LABELS } from "@/lib/validations/deck";

type DeckDetailPageProps = {
  params: Promise<{ deckId: string }>;
};

function DeckDetailContent({ deckId }: { deckId: string }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deck, setDeck] = useState<Deck | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [stats, setStats] = useState<Pick<DeckStat, "total" | "mastered" | "learning" | "new">>({
    total: 0,
    mastered: 0,
    learning: 0,
    new: 0,
  });
  const [formOpen, setFormOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchDeckDetail(deckId);
      setDeck(data.deck);
      setCards(data.cards);
      setStats(data.stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chargement impossible");
    } finally {
      setLoading(false);
    }
  }, [deckId]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditingCard(null);
    setFormOpen(true);
  };

  const openEdit = (card: Card) => {
    setEditingCard(card);
    setFormOpen(true);
  };

  const onSaved = () => {
    void load();
  };

  const onDelete = async (card: Card) => {
    const preview = htmlToPlainPreview(card.front_text).slice(0, 60) || "sans titre";
    const ok = window.confirm(`Supprimer la carte « ${preview} » ?`);
    if (!ok) return;

    setDeletingId(card._id);
    setError(null);

    try {
      await apiFetch(`/decks/${deckId}/cards/${card._id}`, { method: "DELETE" });
      setCards((prev) => prev.filter((item) => item._id !== card._id));
      void load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Suppression impossible");
    } finally {
      setDeletingId(null);
    }
  };

  const category = deck?.categories[0];
  const categoryLabel = category
    ? DECK_CATEGORY_LABELS[category]
    : "Sans catégorie";

  return (
    <>
      <AppHeader />

      <main className="memora-page">
        <div className="memora-container">
          <div className="memora-deck-detail-top">
            <Link href={ROUTES.dashboard} className="memora-back-link">
              <ArrowLeft size={16} strokeWidth={1.75} aria-hidden />
              Retour dashboard
            </Link>

            {loading && !deck ? (
              <div className="memora-deck-detail-hero">
                <div className="memora-deck-detail-hero-skeleton">
                  <SkeletonPulse className="memora-skeleton-line memora-skeleton-line-sm" />
                  <SkeletonPulse className="memora-skeleton-line memora-skeleton-hero-title" />
                  <SkeletonPulse className="memora-skeleton-line memora-skeleton-meta" />
                </div>
                <div className="memora-dashboard-actions">
                  <SkeletonPulse className="memora-skeleton-btn" />
                  <SkeletonPulse className="memora-skeleton-btn" />
                  <SkeletonPulse className="memora-skeleton-btn memora-skeleton-btn-lg" />
                </div>
              </div>
            ) : null}

            {deck ? (
              <div className="memora-deck-detail-hero">
                <div>
                  <p className="memora-kicker memora-kicker-accent">{categoryLabel}</p>
                  <h1 className="memora-display memora-display-lg memora-dashboard-title">
                    {deck.title}
                  </h1>
                  <p className="memora-text-muted memora-dashboard-subtitle">
                    {stats.total} carte{stats.total > 1 ? "s" : ""}
                    {deck.is_archived ? " · Archivé" : ""}
                    {deck.tags.length > 0 ? ` · ${deck.tags.join(", ")}` : ""}
                    {deck.source_pdf_url ? (
                      <>
                        {" · "}
                        <a
                          href={deck.source_pdf_url}
                          target="_blank"
                          rel="noreferrer"
                          className="memora-text-accent-ink"
                          style={{ fontWeight: 600 }}
                        >
                          Voir le PDF source
                        </a>
                      </>
                    ) : null}
                  </p>
                </div>

                <div className="memora-deck-detail-actions">
                  <div className="memora-dashboard-actions">
                    <ImportPdfButton
                      deckId={deckId}
                      sourcePdfUrl={deck.source_pdf_url}
                      onImported={(next) => {
                        setDeck(next);
                        setPdfError(null);
                      }}
                      onError={setPdfError}
                    />
                    <button
                      type="button"
                      className="memora-btn memora-btn-secondary"
                      onClick={openCreate}
                    >
                      <Plus size={16} strokeWidth={1.75} aria-hidden />
                      Ajouter une carte
                    </button>
                    <Link
                      href={ROUTES.reviewDeck(deckId)}
                      className="memora-btn memora-btn-primary memora-btn-lg"
                    >
                      <Play size={16} strokeWidth={1.75} aria-hidden />
                      Start review
                    </Link>
                  </div>
                  {pdfError ? (
                    <p className="memora-field-error">{pdfError}</p>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>

          <section className="memora-stat-grid">
            {loading ? (
              <StatGridSkeleton count={4} />
            ) : (
              <>
                <article className="memora-surface memora-stat-card">
                  <p className="memora-kicker">Total</p>
                  <p className="memora-stat-value">{stats.total}</p>
                </article>
                <article className="memora-surface memora-stat-card">
                  <p className="memora-kicker">
                    <span className="memora-pill memora-pill-mastered">Maîtrisées</span>
                  </p>
                  <p className="memora-stat-value">{stats.mastered}</p>
                </article>
                <article className="memora-surface memora-stat-card">
                  <p className="memora-kicker">
                    <span className="memora-pill memora-pill-learning">En cours</span>
                  </p>
                  <p className="memora-stat-value">{stats.learning}</p>
                </article>
                <article className="memora-surface memora-stat-card">
                  <p className="memora-kicker">
                    <span className="memora-pill memora-pill-new">Nouvelles</span>
                  </p>
                  <p className="memora-stat-value">{stats.new}</p>
                </article>
              </>
            )}
          </section>

          <section className="memora-deck-section">
            <div className="memora-deck-section-header">
              <div>
                <h2 className="memora-section-title">Cartes</h2>
                <p className="memora-text-muted">
                  Aperçu du recto — texte, listes et formules.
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
                  Réessayer
                </button>
              </div>
            ) : null}

            {!error && loading ? (
              <ListLoadingSkeleton
                variant="card"
                count={4}
                label="Chargement des cartes…"
              />
            ) : null}

            {!error && !loading && cards.length === 0 ? (
              <div className="memora-surface memora-empty-state">
                <p className="memora-text-muted">
                  Ce deck est vide. Ajoute ta première carte.
                </p>
                <button
                  type="button"
                  className="memora-btn memora-btn-primary"
                  onClick={openCreate}
                >
                  <Plus size={16} strokeWidth={1.75} aria-hidden />
                  Ajouter une carte
                </button>
              </div>
            ) : null}

            {!error && !loading && cards.length > 0 ? (
              <div className="memora-card-list">
                {cards.map((card) => (
                  <div
                    key={card._id}
                    className={deletingId === card._id ? "memora-card-row-deleting" : undefined}
                  >
                    <CardRow
                      card={card}
                      onEdit={openEdit}
                      onDelete={(item) => void onDelete(item)}
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        </div>
      </main>

      <CardFormModal
        open={formOpen}
        deckId={deckId}
        card={editingCard}
        onClose={() => {
          setFormOpen(false);
          setEditingCard(null);
        }}
        onSaved={onSaved}
      />
    </>
  );
}

export default function DeckDetailPage({ params }: DeckDetailPageProps) {
  const { deckId } = use(params);

  return (
    <RequireAuth>
      <DeckDetailContent deckId={deckId} />
    </RequireAuth>
  );
}
