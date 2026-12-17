export type UserProfile = {
  id: string;
  username: string;
  email: string;
  timezone: string;
  created_at: string;
};

export type DashboardResponse = {
  decks: DashboardDeck[];
  summary: StatsSummary;
  total_due: number;
  focus_deck_id: string | null;
};

export type ForgotPasswordResponse = {
  message: string;
  reset_token?: string | null;
};

export const DECK_CATEGORIES = [
  "mathematics",
  "history",
  "geography",
  "science",
  "languages",
  "literature",
  "philosophy",
  "law",
  "economics",
  "computer_science",
  "medicine",
  "other",
] as const;

export type DeckCategory = (typeof DECK_CATEGORIES)[number];

export type Deck = {
  _id: string;
  user_id: string;
  title: string;
  categories: DeckCategory[];
  tags: string[];
  source_pdf_url: string | null;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
};

export type DeckStat = {
  deck_id: string;
  title: string;
  total: number;
  mastered: number;
  learning: number;
  new: number;
};

export type StatsSummary = {
  total_cards_reviewed: number;
  total_decks: number;
  current_streak: number;
};

export type StreakDay = {
  date: string;
  cards_reviewed: number;
};

export type StreakStats = {
  current_streak: number;
  longest_streak: number;
  activity: StreakDay[];
};

export type ReviewHistoryPoint = {
  date: string;
  reviews: number;
};

export type ReviewState = {
  _id: string;
  card_id: string;
  user_id: string;
  deck_id?: string | null;
  ease_factor: number;
  interval: number;
  repetitions: number;
  last_grade: number | null;
  next_review_at: string;
  last_reviewed_at: string | null;
};

export type ReviewCard = {
  _id: string;
  deck_id: string;
  front_text: string;
  back_text: string;
  front_image_url?: string | null;
  back_image_url?: string | null;
  created_at: string;
  updated_at: string;
  review_state: ReviewState | null;
};

/** Alias used by dashboard due aggregation */
export type DueCard = ReviewCard;

export type GradeValue = 0 | 1 | 2 | 3;

export type GradeResult = {
  card_id: string;
  ease_factor: number;
  interval: number;
  repetitions: number;
  next_review_at: string;
  last_grade: number;
};

export type DashboardDeck = Deck & {
  due_count: number;
  total: number;
  mastered: number;
  learning: number;
  new: number;
  mastery_pct: number;
};

export type Card = {
  _id: string;
  deck_id: string;
  front_text: string;
  back_text: string;
  front_image_url: string | null;
  back_image_url: string | null;
  created_at: string;
  updated_at: string;
};

export type UploadUrlResponse = {
  url: string;
};

export type AuthTokens = {
  access_token: string;
  refresh_token: string;
};

export type Paginated<T> = {
  items: T[];
  total: number;
  limit: number;
  offset: number;
  has_more: boolean;
};

export type DueSummary = {
  total: number;
  by_deck: Record<string, number>;
};

export type MessageResponse = {
  message: string;
};
