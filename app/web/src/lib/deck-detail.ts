import { apiFetch } from "@/lib/api";
import type { Card, Deck, DeckStat } from "@/lib/types";

export type DeckDetailData = {
  deck: Deck;
  cards: Card[];
  stats: Pick<DeckStat, "total" | "mastered" | "learning" | "new">;
};

export async function fetchDeckDetail(deckId: string): Promise<DeckDetailData> {
  const [deck, cards, deckStats] = await Promise.all([
    apiFetch<Deck>(`/decks/${deckId}`),
    apiFetch<Card[]>(`/decks/${deckId}/cards`),
    apiFetch<DeckStat[]>("/stats/decks"),
  ]);

  const matched = deckStats.find((stat) => stat.deck_id === deckId);

  return {
    deck,
    cards,
    stats: matched ?? {
      total: cards.length,
      mastered: 0,
      learning: 0,
      new: cards.length,
    },
  };
}
