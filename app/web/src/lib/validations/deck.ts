import { z } from "zod";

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

export const DECK_CATEGORY_LABELS: Record<(typeof DECK_CATEGORIES)[number], string> = {
  mathematics: "Mathématiques",
  history: "Histoire",
  geography: "Géographie",
  science: "Sciences",
  languages: "Langues",
  literature: "Littérature",
  philosophy: "Philosophie",
  law: "Droit",
  economics: "Économie",
  computer_science: "Informatique",
  medicine: "Médecine",
  other: "Autre",
};

export const createDeckSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Titre requis")
    .max(100, "Maximum 100 caractères"),
  categories: z
    .array(z.enum(DECK_CATEGORIES))
    .min(1, "Choisis au moins une catégorie")
    .max(5, "Maximum 5 catégories"),
  tags: z
    .string()
    .optional()
    .transform((value) =>
      (value ?? "")
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 10),
    ),
});

export type CreateDeckInput = z.input<typeof createDeckSchema>;
export type CreateDeckPayload = z.output<typeof createDeckSchema>;
