import { describe, expect, it } from "vitest";
import { clampLimit, clampOffset, paginate, PAGINATION } from "./pagination";

describe("pagination", () => {
  it("clamps limit into [1, max]", () => {
    expect(clampLimit(undefined, 100, 500)).toBe(100);
    expect(clampLimit(Number.NaN, 100, 500)).toBe(100);
    expect(clampLimit(0, 100, 500)).toBe(1);
    expect(clampLimit(12.9, 100, 500)).toBe(12);
    expect(clampLimit(999, 100, 500)).toBe(500);
  });

  it("clamps offset to a non-negative int", () => {
    expect(clampOffset(undefined)).toBe(0);
    expect(clampOffset(-3)).toBe(0);
    expect(clampOffset(4.8)).toBe(4);
  });

  it("slices pages and reports has_more", () => {
    const items = [1, 2, 3, 4, 5];
    expect(paginate(items, 2, 0)).toEqual({
      items: [1, 2],
      total: 5,
      limit: 2,
      offset: 0,
      has_more: true,
    });
    expect(paginate(items, 2, 4)).toEqual({
      items: [5],
      total: 5,
      limit: 2,
      offset: 4,
      has_more: false,
    });
  });

  it("exposes shared due/cards defaults", () => {
    expect(PAGINATION.dueDefaultLimit).toBeLessThanOrEqual(PAGINATION.dueMaxLimit);
    expect(PAGINATION.cardsDefaultLimit).toBeLessThanOrEqual(
      PAGINATION.cardsMaxLimit,
    );
  });
});
