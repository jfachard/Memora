import { z } from "zod";
import { DECK_CATEGORIES } from "@memora/shared";
import { messages, t } from "@/lib/i18n";

export { DECK_CATEGORIES };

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
    .transform((value) => {
      const seen = new Set<string>();
      const tags: string[] = [];
      for (const raw of (value ?? "").split(",")) {
        const tag = raw.trim().toLowerCase();
        if (!tag || seen.has(tag)) continue;
        seen.add(tag);
        tags.push(tag);
        if (tags.length >= 10) break;
      }
      return tags;
    }),
});

export type CreateDeckInput = z.input<typeof createDeckSchema>;
export type CreateDeckPayload = z.output<typeof createDeckSchema>;
