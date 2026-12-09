import { API_PATHS } from "@memora/shared";

import { apiFetch } from "@/lib/api";
import type { DashboardDeck, DashboardResponse } from "@/lib/types";

export async function fetchDashboardData(includeArchived: boolean) {
  const data = await apiFetch<DashboardResponse>(
    API_PATHS.dashboard.root(includeArchived),
  );

  const focusDeck =
    data.decks.find((deck) => deck._id === data.focus_deck_id) ??
    data.decks.find((deck) => !deck.is_archived && deck.due_count > 0) ??
    null;

  return {
    decks: data.decks as DashboardDeck[],
    summary: data.summary,
    totalDue: data.total_due,
    focusDeck,
  };
}
