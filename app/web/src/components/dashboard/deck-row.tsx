import Link from "next/link";
import { Archive, ArrowRight, Clock3, Play } from "lucide-react";
import { t } from "@/lib/i18n";
import type { DashboardDeck } from "@/lib/types";
import { ROUTES } from "@/lib/routes";
import { DECK_CATEGORY_LABELS } from "@/lib/validations/deck";

type DeckRowProps = {
  deck: DashboardDeck;
};

export function DeckRow({ deck }: DeckRowProps) {
  const due = deck.due_count > 0;
  const category = deck.categories[0];
  const categoryLabel = category
    ? DECK_CATEGORY_LABELS[category]
    : t("deck.uncategorized");

  return (
    <article
      className={`memora-deck-row${due ? " memora-deck-row-due" : ""}${
        deck.is_archived ? " memora-deck-row-archived" : ""
      }`}
    >
      <div className="memora-deck-row-main">
        <div className="memora-deck-row-top">
          <Link href={ROUTES.deck(deck._id)} className="memora-deck-title">
            {deck.title}
          </Link>
          <div className="memora-deck-pills">
            {due ? (
              <span className="memora-pill memora-pill-due">
                <Clock3 size={12} strokeWidth={1.75} aria-hidden />
                {t("deck.dueCount", { count: deck.due_count })}
              </span>
            ) : null}
            {deck.is_archived ? (
              <span className="memora-pill memora-pill-new">
                <Archive size={12} strokeWidth={1.75} aria-hidden />
                {t("deck.archived")}
              </span>
            ) : null}
          </div>
        </div>

        <p className="memora-deck-meta">
          {categoryLabel}
          {deck.total > 0
            ? t("deck.masteredMeta", {
                mastered: deck.mastered,
                total: deck.total,
              })
            : t("deck.noCards")}
        </p>

        <div className="memora-deck-mastery">
          <div className="memora-mastery-track" aria-hidden="true">
            <div
              className={`memora-mastery-bar${
                deck.mastery_pct === 0 ? " memora-mastery-bar-muted" : ""
              }`}
              style={{ width: `${deck.mastery_pct}%` }}
            />
          </div>
          <span className="memora-deck-mastery-label">{deck.mastery_pct}%</span>
        </div>
      </div>

      <div className="memora-deck-row-actions">
        {due && !deck.is_archived ? (
          <Link
            href={ROUTES.reviewDeck(deck._id)}
            className="memora-btn memora-btn-primary"
          >
            <Play size={16} strokeWidth={1.75} aria-hidden />
            {t("deck.review")}
          </Link>
        ) : (
          <Link
            href={ROUTES.deck(deck._id)}
            className="memora-btn memora-btn-secondary"
          >
            {t("deck.open")}
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Link>
        )}
      </div>
    </article>
  );
}
