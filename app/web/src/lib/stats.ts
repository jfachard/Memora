import { API_PATHS } from "@memora/shared";

import { apiFetch } from "@/lib/api";
import type {
  DeckStat,
  ReviewHistoryPoint,
  StatsSummary,
  StreakStats,
} from "@/lib/types";

export type StatsPageData = {
  streak: StreakStats;
  decks: DeckStat[];
  history: ReviewHistoryPoint[];
  summary: StatsSummary;
};

export async function fetchStatsPage(): Promise<StatsPageData> {
  const [streak, decks, history, summary] = await Promise.all([
    apiFetch<StreakStats>(API_PATHS.stats.streak),
    apiFetch<DeckStat[]>(API_PATHS.stats.decks),
    apiFetch<ReviewHistoryPoint[]>(API_PATHS.stats.history),
    apiFetch<StatsSummary>(API_PATHS.stats.summary),
  ]);

  return { streak, decks, history, summary };
}

export function heatLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count <= 4) return 1;
  if (count <= 9) return 2;
  if (count <= 19) return 3;
  return 4;
}

export function cumulativeReviews(history: ReviewHistoryPoint[]) {
  let total = 0;
  return history.map((point) => {
    total += point.reviews;
    return { date: point.date, total, reviews: point.reviews };
  });
}

export function formatShortDate(iso: string) {
  const date = new Date(`${iso}T12:00:00Z`);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
