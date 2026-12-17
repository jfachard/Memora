import { describe, expect, it } from "vitest";
import { localizeApiMessage, parseApiError } from "./api-error";
import { t } from "@/lib/i18n";

describe("api-error", () => {
  it("defaults to the localized generic fallback", () => {
    expect(parseApiError(null)).toBe(t("errors.generic"));
  });

  it("surfaces FastAPI detail strings", () => {
    expect(parseApiError({ detail: "Invalid credentials" })).toBe(
      "Invalid credentials",
    );
  });

  it("keeps localizeApiMessage as a pass-through for now", () => {
    expect(localizeApiMessage("hello")).toBe("hello");
  });
});
