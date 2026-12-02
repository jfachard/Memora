import Link from "next/link";
import { ArrowLeft, LayoutDashboard, RotateCcw } from "lucide-react";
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
      <p className="memora-kicker memora-kicker-accent">Session terminée</p>
      <h1 className="memora-display memora-display-lg">Bien joué.</h1>
      <p className="memora-text-muted memora-session-complete-copy">
        {totalGraded > 0
          ? `${totalGraded} carte${totalGraded > 1 ? "s" : ""} révisée${totalGraded > 1 ? "s" : ""} — streak mise à jour.`
          : "Rien à réviser pour le moment."}
      </p>

      <div className="memora-session-complete-actions">
        {deckId ? (
          <Link href={ROUTES.deck(deckId)} className="memora-btn memora-btn-secondary">
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden />
            Retour au deck
          </Link>
        ) : null}
        <Link href={ROUTES.dashboard} className="memora-btn memora-btn-primary">
          <LayoutDashboard size={16} strokeWidth={1.75} aria-hidden />
          Dashboard
        </Link>
        {onRestart ? (
          <button
            type="button"
            className="memora-btn memora-btn-secondary"
            onClick={onRestart}
          >
            <RotateCcw size={16} strokeWidth={1.75} aria-hidden />
            Relancer
          </button>
        ) : null}
      </div>
    </section>
  );
}
