import { API_PATHS, PAGINATION, type Paginated } from "@memora/shared";

import { apiFetch } from "@/lib/api";
import type { Card, Deck, DeckStat } from "@/lib/types";

export type DeckDetailData = {
  deck: Deck;
  cards: Card[];
  stats: Pick<DeckStat, "total" | "mastered" | "learning" | "new">;
};

export async function fetchDeckDetail(deckId: string): Promise<DeckDetailData> {
  const [deck, cardsPage, deckStats] = await Promise.all([
    apiFetch<Deck>(API_PATHS.decks.byId(deckId)),
    apiFetch<Paginated<Card>>(
      API_PATHS.cards.list(deckId, {
        limit: PAGINATION.cardsMaxLimit,
        offset: 0,
      }),
    ),
    apiFetch<DeckStat[]>(API_PATHS.stats.decks),
  ]);

  const matched = deckStats.find((stat) => stat.deck_id === deckId);
  const cards = cardsPage.items;

  return {
    deck,
    cards,
    stats: matched ?? {
      total: cardsPage.total,
      mastered: 0,
      learning: 0,
      new: cardsPage.total,
    },
  };
}
