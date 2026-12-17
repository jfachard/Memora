import { renderHook, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSignOut } from "@/lib/use-sign-out";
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

describe("useSignOut", () => {
  beforeEach(() => {
    replace.mockClear();
    logoutSession.mockClear();
  });

  it("clears the session then routes to login", async () => {
    const { result } = renderHook(() => useSignOut());

    await act(async () => {
      await result.current();
    });

    expect(logoutSession).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith(ROUTES.login);
  });
});
