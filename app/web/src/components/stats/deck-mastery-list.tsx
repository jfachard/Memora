import Link from "next/link";
import { t } from "@/lib/i18n";
import type { DeckStat } from "@/lib/types";
import { ROUTES } from "@/lib/routes";

type DeckMasteryListProps = {
  decks: DeckStat[];
};

export function DeckMasteryList({ decks }: DeckMasteryListProps) {
  if (decks.length === 0) {
    return (
      <div className="memora-surface memora-empty-state">
        <p className="memora-text-muted">{t("stats.noActiveDecks")}</p>
      </div>
    );
  }

  return (
    <div className="memora-mastery-list">
      {decks.map((deck) => {
        const total = Math.max(deck.total, 1);
        const masteredPct = (deck.mastered / total) * 100;
        const learningPct = (deck.learning / total) * 100;
        const newPct = (deck.new / total) * 100;

        return (
          <article key={deck.deck_id} className="memora-surface memora-mastery-card">
            <div className="memora-mastery-card-top">
              <Link href={ROUTES.deck(deck.deck_id)} className="memora-deck-title">
                {deck.title}
              </Link>
              <span className="memora-text-muted">
                {t(
                  deck.total === 1 ? "stats.cardCount" : "stats.cardCountPlural",
                  { count: deck.total },
                )}
              </span>
            </div>

            <div className="memora-mastery-stack" aria-hidden>
              <span
                className="memora-mastery-stack-seg is-mastered"
                style={{ width: `${masteredPct}%` }}
              />
              <span
                className="memora-mastery-stack-seg is-learning"
                style={{ width: `${learningPct}%` }}
              />
              <span
                className="memora-mastery-stack-seg is-new"
                style={{ width: `${newPct}%` }}
              />
            </div>

            <div className="memora-mastery-pills">
              <span className="memora-pill memora-pill-mastered">
                {t("stats.masteredCount", { count: deck.mastered })}
              </span>
              <span className="memora-pill memora-pill-learning">
                {t("stats.learningCount", { count: deck.learning })}
              </span>
              <span className="memora-pill memora-pill-new">
                {t("stats.newCount", { count: deck.new })}
              </span>
            </div>
          </article>
        );
      })}
    </div>
  );
}
