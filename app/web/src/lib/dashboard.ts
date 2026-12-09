import { API_PATHS } from "@memora/shared";

import { apiFetch } from "@/lib/api";
import type {
  DashboardDeck,
  Deck,
  DeckStat,
  DueSummary,
  StatsSummary,
} from "@/lib/types";

export async function fetchDashboardData(includeArchived: boolean) {
  const [decks, deckStats, summary, dueSummary] = await Promise.all([
    apiFetch<Deck[]>(API_PATHS.decks.list(includeArchived)),
    apiFetch<DeckStat[]>(API_PATHS.stats.decks),
    apiFetch<StatsSummary>(API_PATHS.stats.summary),
    apiFetch<DueSummary>(API_PATHS.review.dueSummary()),
  ]);

  const statsByDeck = new Map(deckStats.map((stat) => [stat.deck_id, stat]));

  const dashboardDecks: DashboardDeck[] = decks.map((deck) => {
    const stats = statsByDeck.get(deck._id);
    const total = stats?.total ?? 0;
    const mastered = stats?.mastered ?? 0;

    return {
      ...deck,
      due_count: dueSummary.by_deck[deck._id] ?? 0,
      total,
      mastered,
      learning: stats?.learning ?? 0,
      new: stats?.new ?? 0,
      mastery_pct: total > 0 ? Math.round((mastered / total) * 100) : 0,
    };
  });

  dashboardDecks.sort((a, b) => {
    if (b.due_count !== a.due_count) return b.due_count - a.due_count;
    return a.title.localeCompare(b.title, "fr");
  });

  const totalDue = dueSummary.total;
  const focusDeck =
    dashboardDecks.find((deck) => !deck.is_archived && deck.due_count > 0) ??
    null;

  return {
    decks: dashboardDecks,
    summary,
    totalDue,
    focusDeck,
  };
}
