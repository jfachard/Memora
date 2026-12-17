import { describe, expect, it } from "vitest";
import { formatIntervalHint, previewIntervalLabel } from "./review";
import { t } from "@/lib/i18n";

describe("previewIntervalLabel", () => {
  it("maps Again to minutes", () => {
    expect(previewIntervalLabel(0)).toBe(t("review.intervalMinutes"));
  });

  it("keeps Hard interval (or 1 day for new cards)", () => {
    expect(previewIntervalLabel(1, 2.5, 0)).toBe(t("review.intervalDay"));
    expect(previewIntervalLabel(1, 2.5, 12)).toBe(
      t("review.intervalDays", { days: 12 }),
    );
  });

  it("multiplies Good/Easy like SM-2", () => {
    expect(previewIntervalLabel(2, 2.5, 10)).toBe(
      t("review.intervalDays", { days: 25 }),
    );
    expect(previewIntervalLabel(3, 2.5, 10)).toBe(
      t("review.intervalDays", { days: 33 }),
    );
  });
});

describe("formatIntervalHint", () => {
  it("handles minutes / singular / plural", () => {
    expect(formatIntervalHint(0)).toBe(t("review.intervalMinutes"));
    expect(formatIntervalHint(1)).toBe(t("review.intervalDay"));
    expect(formatIntervalHint(4)).toBe(t("review.intervalDays", { days: 4 }));
  });
});
