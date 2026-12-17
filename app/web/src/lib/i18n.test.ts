import { describe, expect, it } from "vitest";
import { t, tm } from "./i18n";

describe("i18n", () => {
  it("resolves nested keys", () => {
    expect(t("common.dashboard")).toBe("Dashboard");
    expect(tm("common").dashboard).toBe("Dashboard");
  });

  it("interpolates vars", () => {
    expect(t("review.intervalDays", { days: 3 })).toContain("3");
  });

  it("returns the path when missing", () => {
    expect(t("does.not.exist")).toBe("does.not.exist");
  });
});
