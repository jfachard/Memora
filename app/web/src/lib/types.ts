export type DeckCategory =
  | "mathematics"
  | "history"
  | "geography"
  | "science"
  | "languages"
  | "literature"
  | "philosophy"
  | "law"
  | "economics"
  | "computer_science"
  | "medicine"
  | "other";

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

export type DueCard = {
  _id: string;
  deck_id: string;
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
