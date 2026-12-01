import { apiFetch } from "@/lib/api";
import type {
  DashboardDeck,
  Deck,
  DeckStat,
  DueCard,
  StatsSummary,
} from "@/lib/types";

export async function fetchDashboardData(includeArchived: boolean) {
  const [decks, deckStats, summary, dueCards] = await Promise.all([
    apiFetch<Deck[]>(`/decks?archived=${includeArchived}`),
    apiFetch<DeckStat[]>("/stats/decks"),
    apiFetch<StatsSummary>("/stats/summary"),
    apiFetch<DueCard[]>("/review/due"),
  ]);

  const statsByDeck = new Map(deckStats.map((stat) => [stat.deck_id, stat]));
  const dueByDeck = new Map<string, number>();

  for (const card of dueCards) {
    dueByDeck.set(card.deck_id, (dueByDeck.get(card.deck_id) ?? 0) + 1);
  }

  const dashboardDecks: DashboardDeck[] = decks.map((deck) => {
    const stats = statsByDeck.get(deck._id);
    const total = stats?.total ?? 0;
    const mastered = stats?.mastered ?? 0;

    return {
      ...deck,
      due_count: dueByDeck.get(deck._id) ?? 0,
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

  const totalDue = dueCards.length;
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
