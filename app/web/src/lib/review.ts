import { API_PATHS, PAGINATION, type Paginated } from "@memora/shared";

import { apiFetch } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { GradeResult, GradeValue, ReviewCard } from "@/lib/types";

const MIN_EASE_FACTOR = 1.3;
const EASY_BONUS = 1.3;

export const GRADE_OPTIONS: {
  value: GradeValue;
  label: string;
  shortcut: string;
  className: string;
}[] = [
  { value: 0, label: t("review.gradeAgain"), shortcut: "1", className: "memora-grade-btn-again" },
  { value: 1, label: t("review.gradeHard"), shortcut: "2", className: "memora-grade-btn-hard" },
  { value: 2, label: t("review.gradeGood"), shortcut: "3", className: "memora-grade-btn-good" },
  { value: 3, label: t("review.gradeEasy"), shortcut: "4", className: "memora-grade-btn-easy" },
];

export async function fetchDueCards(deckId?: string | null) {
  const page = await apiFetch<Paginated<ReviewCard>>(
    API_PATHS.review.due({
      deckId,
      limit: PAGINATION.dueMaxLimit,
      offset: 0,
    }),
  );
  return page.items;
}

export async function gradeCard(cardId: string, grade: GradeValue) {
  return apiFetch<GradeResult>(API_PATHS.review.grade(cardId), {
    method: "POST",
    body: JSON.stringify({ grade }),
  });
}

/** Preview delay matching API SM-2 — for UI hints only */
export function previewIntervalLabel(
  grade: GradeValue,
  easeFactor = 2.5,
  interval = 0,
): string {
  if (grade === 0) return t("review.intervalMinutes");

  if (grade === 1) {
    const days = interval <= 0 ? 1 : interval;
    return formatIntervalHint(days);
  }

  const base = interval > 0 ? interval : 1;
  const ef = Math.max(MIN_EASE_FACTOR, easeFactor);
  if (grade === 2) return formatIntervalHint(Math.max(1, Math.round(base * ef)));
  return formatIntervalHint(Math.max(1, Math.round(base * ef * EASY_BONUS)));
}

export function formatIntervalHint(days: number) {
  if (days <= 0) return t("review.intervalMinutes");
  if (days === 1) return t("review.intervalDay");
  return t("review.intervalDays", { days });
}
