export const ROUTES = {
  home: "/",
  login: "/auth/login",
  register: "/auth/register",
  forgotPassword: "/auth/forgot-password",
  resetPassword: "/auth/reset-password",
  dashboard: "/dashboard",
  stats: "/stats",
  guide: "/guide",
  settings: "/settings",
  review: "/review",
  deck: (deckId: string) => `/decks/${deckId}`,
  reviewDeck: (deckId: string) => `/review?deck_id=${deckId}`,
} as const;
