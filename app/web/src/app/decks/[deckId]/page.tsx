"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Pencil,
  Plus,
  RefreshCw,
  Play,
  Trash2,
} from "lucide-react";
import { RequireAuth } from "@/components/auth/require-auth";
import { DeckFormModal } from "@/components/dashboard/deck-form-modal";
import { CardFormModal } from "@/components/deck/card-form-modal";
import { CardRow } from "@/components/deck/card-row";
import { ImportPdfButton } from "@/components/deck/import-pdf-button";
import { AppHeader } from "@/components/layout/app-header";
import { Tooltip } from "@/components/ui/tooltip";
import {
  ListLoadingSkeleton,
  SkeletonPulse,
  StatGridSkeleton,
} from "@/components/ui/memora-loader";
import { API_PATHS } from "@memora/shared";

import { apiFetch } from "@/lib/api";
import { htmlToPlainPreview } from "@/lib/card-content";
import { fetchDeckDetail } from "@/lib/deck-detail";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";
import type { Card, Deck, DeckStat } from "@/lib/types";
import { DECK_CATEGORY_LABELS } from "@/lib/validations/deck";

type DeckDetailPageProps = {
  params: Promise<{ deckId: string }>;
};

function DeckDetailContent({ deckId }: { deckId: string }) {
  const router = useRouter();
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
  const [deckEditOpen, setDeckEditOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deckBusy, setDeckBusy] = useState(false);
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
      setError(err instanceof Error ? err.message : t("errors.couldntLoad"));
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
    const preview =
      htmlToPlainPreview(card.front_text).slice(0, 60) || t("deck.untitled");
    const ok = window.confirm(t("deck.deleteConfirm", { preview }));
    if (!ok) return;

    setDeletingId(card._id);
    setError(null);

    try {
      await apiFetch(API_PATHS.cards.byId(deckId, card._id), { method: "DELETE" });
      setCards((prev) => prev.filter((item) => item._id !== card._id));
      void load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("deck.couldntDelete"));
    } finally {
      setDeletingId(null);
    }
  };

  const onToggleArchive = async () => {
    if (!deck) return;
    setDeckBusy(true);
    setError(null);
    try {
      const next = await apiFetch<Deck>(API_PATHS.decks.archive(deckId), {
        method: "PATCH",
      });
      setDeck(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("deck.couldntArchive"));
    } finally {
      setDeckBusy(false);
    }
  };

  const onDeleteDeck = async () => {
    if (!deck) return;
    const ok = window.confirm(
      t("deck.deleteDeckConfirm", { title: deck.title }),
    );
    if (!ok) return;

    setDeckBusy(true);
    setError(null);
    try {
      await apiFetch(API_PATHS.decks.byId(deckId), { method: "DELETE" });
      router.replace(ROUTES.dashboard);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("deck.couldntDeleteDeck"));
      setDeckBusy(false);
    }
  };

  const category = deck?.categories[0];
  const categoryLabel = category
    ? DECK_CATEGORY_LABELS[category]
    : t("deck.uncategorized");

  return (
    <>
      <AppHeader active="dashboard" />

      <main className="memora-page">
        <div className="memora-container">
          <div className="memora-deck-detail-top">
            <Link href={ROUTES.dashboard} className="memora-back-link">
              <ArrowLeft size={16} strokeWidth={1.75} aria-hidden />
              {t("deck.backToDashboard")}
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
                    {t(
                      stats.total === 1 ? "deck.cardCount" : "deck.cardCountPlural",
                      { count: stats.total },
                    )}
                    {deck.is_archived ? ` · ${t("deck.archived")}` : ""}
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
                          {t("deck.viewSourcePdf")}
                        </a>
                      </>
                    ) : null}
                  </p>
                </div>

                <div className="memora-deck-detail-actions">
                  <div className="memora-deck-detail-primary">
                    <button
                      type="button"
                      className="memora-btn memora-btn-secondary memora-btn-lg"
                      onClick={openCreate}
                    >
                      <Plus size={16} strokeWidth={1.75} aria-hidden />
                      {t("deck.addCard")}
                    </button>
                    <Link
                      href={ROUTES.reviewDeck(deckId)}
                      className="memora-btn memora-btn-primary memora-btn-lg"
                    >
                      <Play size={16} strokeWidth={1.75} aria-hidden />
                      {t("deck.startReview")}
                    </Link>
                  </div>

                  <div className="memora-deck-detail-manage" role="group" aria-label={t("deck.manageDeck")}>
                    <button
                      type="button"
                      className="memora-btn memora-btn-secondary"
                      onClick={() => setDeckEditOpen(true)}
                      disabled={deckBusy}
                    >
                      <Pencil size={16} strokeWidth={1.75} aria-hidden />
                      {t("deck.editDeck")}
                    </button>
                    <button
                      type="button"
                      className="memora-btn memora-btn-secondary"
                      onClick={() => void onToggleArchive()}
                      disabled={deckBusy}
                    >
                      {deck.is_archived ? (
                        <ArchiveRestore size={16} strokeWidth={1.75} aria-hidden />
                      ) : (
                        <Archive size={16} strokeWidth={1.75} aria-hidden />
                      )}
                      {deck.is_archived
                        ? t("deck.unarchiveDeck")
                        : t("deck.archiveDeck")}
                    </button>
                    <ImportPdfButton
                      deckId={deckId}
                      sourcePdfUrl={deck.source_pdf_url}
                      onImported={(next) => {
                        setDeck(next);
                        setPdfError(null);
                      }}
                      onError={setPdfError}
                    />
                    <Tooltip content={t("deck.deleteDeck")}>
                      <button
                        type="button"
                        className="memora-btn memora-btn-ghost-danger"
                        onClick={() => void onDeleteDeck()}
                        disabled={deckBusy}
                        aria-label={t("deck.deleteDeck")}
                      >
                        <Trash2 size={16} strokeWidth={1.75} aria-hidden />
                      </button>
                    </Tooltip>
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
                  <p className="memora-kicker">{t("deck.total")}</p>
                  <p className="memora-stat-value">{stats.total}</p>
                </article>
                <article className="memora-surface memora-stat-card">
                  <p className="memora-kicker">
                    <span className="memora-pill memora-pill-mastered">{t("deck.mastered")}</span>
                  </p>
                  <p className="memora-stat-value">{stats.mastered}</p>
                </article>
                <article className="memora-surface memora-stat-card">
                  <p className="memora-kicker">
                    <span className="memora-pill memora-pill-learning">{t("deck.learning")}</span>
                  </p>
                  <p className="memora-stat-value">{stats.learning}</p>
                </article>
                <article className="memora-surface memora-stat-card">
                  <p className="memora-kicker">
                    <span className="memora-pill memora-pill-new">{t("deck.new")}</span>
                  </p>
                  <p className="memora-stat-value">{stats.new}</p>
                </article>
              </>
            )}
          </section>

          <section className="memora-deck-section">
            <div className="memora-deck-section-header">
              <div>
                <h2 className="memora-section-title">{t("deck.cardsSection")}</h2>
                <p className="memora-text-muted">
                  {t("deck.cardsSubtitle")}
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
              <ListLoadingSkeleton
                variant="card"
                count={4}
                label={t("deck.loadingCards")}
              />
            ) : null}

            {!error && !loading && cards.length === 0 ? (
              <div className="memora-surface memora-empty-state">
                <p className="memora-text-muted">
                  {t("deck.emptyCards")}
                </p>
                <button
                  type="button"
                  className="memora-btn memora-btn-primary"
                  onClick={openCreate}
                >
                  <Plus size={16} strokeWidth={1.75} aria-hidden />
                  {t("deck.addCard")}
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

      <DeckFormModal
        open={deckEditOpen}
        deck={deck}
        onClose={() => setDeckEditOpen(false)}
        onSaved={(next) => setDeck(next)}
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
