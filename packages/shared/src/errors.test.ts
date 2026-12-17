import { describe, expect, it } from "vitest";
import { ApiError, parseApiError } from "./errors";

describe("parseApiError", () => {
  it("returns fallback for empty bodies", () => {
    expect(parseApiError(null, "fallback")).toBe("fallback");
    expect(parseApiError(undefined, "fallback")).toBe("fallback");
    expect(parseApiError("nope", "fallback")).toBe("fallback");
  });

  it("reads FastAPI string detail", () => {
    expect(parseApiError({ detail: "Nope" })).toBe("Nope");
  });

  it("joins validation error messages", () => {
    expect(
      parseApiError({
        detail: [{ msg: "too short" }, { msg: "invalid email" }, { msg: 1 }],
      }),
    ).toBe("too short, invalid email");
  });
});

describe("ApiError", () => {
  it("keeps status + name", () => {
    const err = new ApiError(401, "Unauthorized");
    expect(err).toBeInstanceOf(Error);
    expect(err.status).toBe(401);
    expect(err.message).toBe("Unauthorized");
    expect(err.name).toBe("ApiError");
  });
});
