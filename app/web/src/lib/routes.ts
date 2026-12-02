export const ROUTES = {
  home: "/",
  login: "/auth/login",
  register: "/auth/register",
  dashboard: "/dashboard",
  stats: "/stats",
  settings: "/settings",
  review: "/review",
  deck: (deckId: string) => `/decks/${deckId}`,
  reviewDeck: (deckId: string) => `/review?deck_id=${deckId}`,
} as const;
