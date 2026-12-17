import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppHeader } from "@/components/layout/app-header";
import { t } from "@/lib/i18n";
import { ROUTES } from "@/lib/routes";

const replace = vi.fn();
const logoutSession = vi.fn().mockResolvedValue(undefined);

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace,
    prefetch: vi.fn(),
  }),
}));

vi.mock("@/lib/auth", () => ({
  logoutSession: () => logoutSession(),
}));

describe("AppHeader", () => {
  beforeEach(() => {
    replace.mockClear();
    logoutSession.mockClear();
  });

  it("renders desktop primary links and mobile tabs", () => {
    render(<AppHeader active="dashboard" />);

    const [desktopNav, tabBar] = screen.getAllByRole("navigation", {
      name: t("common.appNav"),
    });

    expect(desktopNav).toHaveClass("memora-app-nav");
    expect(tabBar).toHaveClass("memora-tab-bar");

    for (const label of [
      t("common.dashboard"),
      t("common.stats"),
      t("common.guide"),
    ]) {
      expect(
        within(desktopNav!).getByRole("link", { name: label }),
      ).toBeInTheDocument();
    }

    expect(
      within(desktopNav!).getByRole("link", { name: t("common.settings") }),
    ).toHaveAttribute("href", ROUTES.settings);

    for (const label of [
      t("common.dashboard"),
      t("common.stats"),
      t("common.guide"),
      t("common.settings"),
    ]) {
      expect(
        within(tabBar!).getByRole("link", { name: label }),
      ).toBeInTheDocument();
    }
  });

  it("marks the active destination on desktop and tabs", () => {
    render(<AppHeader active="stats" />);

    const [desktopNav, tabBar] = screen.getAllByRole("navigation", {
      name: t("common.appNav"),
    });

    const desktopStats = within(desktopNav!).getByRole("link", {
      name: t("common.stats"),
    });
    const tabStats = within(tabBar!).getByRole("link", {
      name: t("common.stats"),
    });

    expect(desktopStats).toHaveAttribute("aria-current", "page");
    expect(desktopStats).toHaveClass("memora-nav-link-active");
    expect(tabStats).toHaveAttribute("aria-current", "page");
    expect(tabStats).toHaveClass("memora-tab-item-active");

    expect(
      within(desktopNav!).getByRole("link", { name: t("common.dashboard") }),
    ).not.toHaveAttribute("aria-current");
  });

  it("signs out from the desktop utility control", async () => {
    const user = userEvent.setup();
    render(<AppHeader />);

    await user.click(
      screen.getByRole("button", { name: t("auth.signOut") }),
    );

    expect(logoutSession).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith(ROUTES.login);
  });
});
