import {
  API_PATHS,
  PAGINATION,
  type GradeResult,
  type GradeValue,
  type Paginated,
  type ReviewCard,
} from "@memora/shared";
import { apiFetch } from "./api";

const MIN_EASE_FACTOR = 1.3;
const EASY_BONUS = 1.3;

export const GRADE_OPTIONS: {
  value: GradeValue;
  label: string;
  color: string;
  bg: string;
}[] = [
  { value: 0, label: "Again", color: "#b0573e", bg: "#f8ebe7" },
  { value: 1, label: "Hard", color: "#8c7a2f", bg: "#f2ecd6" },
  { value: 2, label: "Good", color: "#3c5e4f", bg: "#e6ede8" },
  { value: 3, label: "Easy", color: "#ffffff", bg: "#4f7a66" },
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

export function previewIntervalLabel(
  grade: GradeValue,
  easeFactor = 2.5,
  interval = 0,
): string {
  if (grade === 0) return "<10m";

  if (grade === 1) {
    const days = interval <= 0 ? 1 : interval;
    return formatIntervalHint(days);
  }

  const base = interval > 0 ? interval : 1;
  const ef = Math.max(MIN_EASE_FACTOR, easeFactor);
  if (grade === 2) return formatIntervalHint(Math.max(1, Math.round(base * ef)));
  return formatIntervalHint(Math.max(1, Math.round(base * ef * EASY_BONUS)));
}

function formatIntervalHint(days: number) {
  if (days <= 0) return "<10m";
  if (days === 1) return "1d";
  return `${days}d`;
}
