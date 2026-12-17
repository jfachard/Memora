import { describe, expect, it } from "vitest";
import { DECK_CATEGORIES, type DeckCategory } from "./types";

describe("DECK_CATEGORIES", () => {
  it("is unique and includes the catch-all", () => {
    expect(new Set(DECK_CATEGORIES).size).toBe(DECK_CATEGORIES.length);
    expect(DECK_CATEGORIES).toContain("other");
  });

  it("types every entry as DeckCategory", () => {
    const sample: DeckCategory = DECK_CATEGORIES[0];
    expect(sample).toBe("mathematics");
  });
});
