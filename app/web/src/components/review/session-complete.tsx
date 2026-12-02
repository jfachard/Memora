import Link from "next/link";
import { ArrowLeft, LayoutDashboard, RotateCcw } from "lucide-react";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";

type SessionCompleteProps = {
  totalGraded: number;
  deckId?: string | null;
  onRestart?: () => void;
};

export function SessionComplete({
  totalGraded,
  deckId,
  onRestart,
}: SessionCompleteProps) {
  return (
    <section className="memora-session-complete">
      <p className="memora-kicker memora-kicker-accent">{t("review.sessionComplete")}</p>
      <h1 className="memora-display memora-display-lg">{t("review.niceWork")}</h1>
      <p className="memora-text-muted memora-session-complete-copy">
        {totalGraded > 0
          ? t(
              totalGraded === 1
                ? "review.cardsReviewed"
                : "review.cardsReviewedPlural",
              { count: totalGraded },
            )
          : t("review.nothingToReview")}
      </p>

      <div className="memora-session-complete-actions">
        {deckId ? (
          <Link href={ROUTES.deck(deckId)} className="memora-btn memora-btn-secondary">
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden />
            {t("review.backToDeck")}
          </Link>
        ) : null}
        <Link href={ROUTES.dashboard} className="memora-btn memora-btn-primary">
          <LayoutDashboard size={16} strokeWidth={1.75} aria-hidden />
          {t("common.dashboard")}
        </Link>
        {onRestart ? (
          <button
            type="button"
            className="memora-btn memora-btn-secondary"
            onClick={onRestart}
          >
            <RotateCcw size={16} strokeWidth={1.75} aria-hidden />
            {t("review.reviewAgain")}
          </button>
        ) : null}
      </div>
    </section>
  );
}
