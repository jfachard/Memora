import { describe, expect, it } from "vitest";
import { ROUTES } from "@/lib/routes";
import {
  DESKTOP_PRIMARY_NAV,
  isNavActive,
  MOBILE_TAB_NAV,
  navLabelPath,
  navLinkClassName,
} from "./nav-config";

describe("nav-config", () => {
  it("keeps desktop primary routes distinct and complete", () => {
    const keys = DESKTOP_PRIMARY_NAV.map((item) => item.key);
    expect(keys).toEqual(["dashboard", "stats", "guide"]);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("exposes four mobile tabs including settings", () => {
    expect(MOBILE_TAB_NAV.map((item) => item.key)).toEqual([
      "dashboard",
      "stats",
      "guide",
      "settings",
    ]);
    expect(MOBILE_TAB_NAV.every((item) => item.Icon != null)).toBe(true);
  });

  it("points items at the shared ROUTES", () => {
    expect(DESKTOP_PRIMARY_NAV[0]?.href).toBe(ROUTES.dashboard);
    expect(MOBILE_TAB_NAV.find((item) => item.key === "settings")?.href).toBe(
      ROUTES.settings,
    );
  });

  it("builds i18n paths and active helpers", () => {
    expect(navLabelPath("stats")).toBe("common.stats");
    expect(isNavActive("dashboard", "dashboard")).toBe(true);
    expect(isNavActive("dashboard", "stats")).toBe(false);
    expect(isNavActive(undefined, "guide")).toBe(false);
  });

  it("composes active class names without duplicating the base", () => {
    expect(navLinkClassName("memora-nav-link", false)).toBe("memora-nav-link");
    expect(navLinkClassName("memora-nav-link", true)).toBe(
      "memora-nav-link memora-nav-link-active",
    );
    expect(
      navLinkClassName("memora-tab-item", true, "memora-tab-item-active"),
    ).toBe("memora-tab-item memora-tab-item-active");
  });
});
