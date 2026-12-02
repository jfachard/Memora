import { z } from "zod";
import { messages, t } from "@/lib/i18n";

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

export const DECK_CATEGORY_LABELS: Record<(typeof DECK_CATEGORIES)[number], string> =
  messages.categories;

export const createDeckSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, t("validation.titleRequired"))
    .max(100, t("validation.titleMax")),
  categories: z
    .array(z.enum(DECK_CATEGORIES))
    .min(1, t("validation.categoriesMin"))
    .max(5, t("validation.categoriesMax")),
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
