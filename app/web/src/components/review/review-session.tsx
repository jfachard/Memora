"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { Flashcard } from "@/components/review/flashcard";
import { GradeButtons } from "@/components/review/grade-buttons";
import { SessionComplete } from "@/components/review/session-complete";
import { SessionProgress } from "@/components/review/session-progress";
import { ListLoadingSkeleton } from "@/components/ui/memora-loader";
import { t } from "@/lib/i18n";
import { fetchDueCards, gradeCard } from "@/lib/review";
import { ROUTES } from "@/lib/routes";
import type { GradeValue, ReviewCard } from "@/lib/types";

type ReviewSessionProps = {
  deckId?: string | null;
};

export function ReviewSession({ deckId }: ReviewSessionProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [queue, setQueue] = useState<ReviewCard[]>([]);
  const [total, setTotal] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [grading, setGrading] = useState(false);
  const [complete, setComplete] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setFlipped(false);
    setComplete(false);
    setGrading(false);

    try {
      const cards = await fetchDueCards(deckId);
      setQueue(cards);
      setTotal(cards.length);
      setComplete(cards.length === 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("review.couldntLoad"));
    } finally {
      setLoading(false);
    }
  }, [deckId]);

  useEffect(() => {
    void load();
  }, [load]);

  const current = queue[0] ?? null;

  const flip = useCallback(() => {
    if (!current || grading || complete) return;
    setFlipped((prev) => !prev);
  }, [current, grading, complete]);

  const onGrade = useCallback(
    async (grade: GradeValue) => {
      if (!current || !flipped || grading) return;

      setGrading(true);
      setError(null);

      try {
        await gradeCard(current._id, grade);
        setFlipped(false);

        // Again (0): requeue at end — matches API 10-min learning step.
        if (grade === 0) {
          setQueue((prev) => [...prev.slice(1), current]);
          return;
        }

        setQueue((prev) => {
          const next = prev.slice(1);
          if (next.length === 0) setComplete(true);
          return next;
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : t("review.couldntGrade"));
      } finally {
        setGrading(false);
      }
    },
    [current, flipped, grading],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }

      if (event.code === "Space") {
        event.preventDefault();
        flip();
        return;
      }

      if (!flipped || grading || !current) return;

      const map: Record<string, GradeValue> = {
        Digit1: 0,
        Digit2: 1,
        Digit3: 2,
        Digit4: 3,
        Numpad1: 0,
        Numpad2: 1,
        Numpad3: 2,
        Numpad4: 3,
      };

      const grade = map[event.code];
      if (grade === undefined) return;
      event.preventDefault();
      void onGrade(grade);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flip, flipped, grading, current, onGrade]);

  if (loading) {
    return (
      <ListLoadingSkeleton variant="card" count={2} label={t("review.preparing")} />
    );
  }

  if (error && !current && !complete) {
    return (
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
    );
  }

  if (complete || !current) {
    return (
      <SessionComplete
        totalGraded={total}
        deckId={deckId}
        onRestart={() => void load()}
      />
    );
  }

  return (
    <div className="memora-review-session">
      <div className="memora-review-toolbar">
        <Link
          href={deckId ? ROUTES.deck(deckId) : ROUTES.dashboard}
          className="memora-back-link"
        >
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden />
          {deckId ? t("review.backToDeck") : t("review.backToDashboard")}
        </Link>
        <SessionProgress total={total} remaining={queue.length} />
      </div>

      {error ? <p className="memora-field-error memora-review-error">{error}</p> : null}

      <Flashcard card={current} flipped={flipped} onFlip={flip} />

      <div className="memora-review-grades">
        {flipped ? (
          <GradeButtons card={current} disabled={grading} onGrade={(g) => void onGrade(g)} />
        ) : (
          <p className="memora-text-muted memora-review-grades-hint">
            {t("review.flipHint")}
          </p>
        )}
      </div>
    </div>
  );
}
