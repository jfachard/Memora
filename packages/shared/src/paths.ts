import { PAGINATION } from "./pagination";

export type DueQuery = {
  deckId?: string | null;
  limit?: number;
  offset?: number;
};

export type CardsQuery = {
  limit?: number;
  offset?: number;
};

function withQuery(
  path: string,
  params: Record<string, string | number | boolean | null | undefined>,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `${path}?${qs}` : path;
}

export const API_PATHS = {
  auth: {
    register: "/auth/register",
    login: "/auth/login",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    me: "/auth/me",
    changePassword: "/auth/change-password",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
    deleteAccount: "/auth/delete-account",
  },
  dashboard: {
    root: (archived = false) => withQuery("/dashboard", { archived }),
  },
  decks: {
    root: "/decks",
    list: (archived = false) => withQuery("/decks", { archived }),
    byId: (deckId: string) => `/decks/${deckId}`,
    archive: (deckId: string) => `/decks/${deckId}/archive`,
  },
  cards: {
    list: (deckId: string, query: CardsQuery = {}) =>
      withQuery(`/decks/${deckId}/cards`, {
        limit: query.limit ?? PAGINATION.cardsDefaultLimit,
        offset: query.offset ?? 0,
      }),
    byId: (deckId: string, cardId: string) =>
      `/decks/${deckId}/cards/${cardId}`,
    root: (deckId: string) => `/decks/${deckId}/cards`,
  },
  review: {
    due: (query: DueQuery = {}) =>
      withQuery("/review/due", {
        deck_id: query.deckId ?? undefined,
        limit: query.limit ?? PAGINATION.dueDefaultLimit,
        offset: query.offset ?? 0,
      }),
    dueSummary: (deckId?: string | null) =>
      withQuery("/review/due-summary", {
        deck_id: deckId ?? undefined,
      }),
    grade: (cardId: string) => `/review/${cardId}/grade`,
  },
  stats: {
    streak: "/stats/streak",
    decks: "/stats/decks",
    history: "/stats/history",
    summary: "/stats/summary",
  },
  upload: {
    image: "/upload/image",
    pdf: "/upload/pdf",
  },
} as const;
