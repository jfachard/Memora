import { describe, expect, it } from "vitest";
import { createDeckSchema } from "./deck";

describe("createDeckSchema", () => {
  it("accepts a trimmed title with 1–5 categories", () => {
    const parsed = createDeckSchema.parse({
      title: "  Biology  ",
      categories: ["science"],
      tags: "Cell, DNA, cell",
    });
    expect(parsed.title).toBe("Biology");
    expect(parsed.categories).toEqual(["science"]);
    expect(parsed.tags).toEqual(["cell", "dna"]);
  });

  it("rejects empty title / zero categories / too many categories", () => {
    expect(
      createDeckSchema.safeParse({ title: "   ", categories: ["science"] })
        .success,
    ).toBe(false);
    expect(
      createDeckSchema.safeParse({ title: "Deck", categories: [] }).success,
    ).toBe(false);
    expect(
      createDeckSchema.safeParse({
        title: "Deck",
        categories: [
          "science",
          "history",
          "law",
          "medicine",
          "other",
          "languages",
        ],
      }).success,
    ).toBe(false);
  });

  it("caps tags at 10", () => {
    const tags = Array.from({ length: 12 }, (_, i) => `t${i}`).join(",");
    const parsed = createDeckSchema.parse({
      title: "Deck",
      categories: ["other"],
      tags,
    });
    expect(parsed.tags).toHaveLength(10);
  });
});
