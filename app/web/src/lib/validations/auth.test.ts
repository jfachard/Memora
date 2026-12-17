import { describe, expect, it } from "vitest";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "./auth";

describe("auth schemas", () => {
  it("accepts a valid login", () => {
    expect(
      loginSchema.safeParse({
        email: "user@example.com",
        password: "secret",
      }).success,
    ).toBe(true);
  });

  it("rejects invalid login email / empty password", () => {
    expect(
      loginSchema.safeParse({ email: "nope", password: "x" }).success,
    ).toBe(false);
    expect(
      loginSchema.safeParse({ email: "user@example.com", password: "" }).success,
    ).toBe(false);
  });

  it("enforces register username + password rules", () => {
    expect(
      registerSchema.safeParse({
        username: "ada",
        email: "ada@example.com",
        password: "password1",
      }).success,
    ).toBe(true);
    expect(
      registerSchema.safeParse({
        username: "",
        email: "ada@example.com",
        password: "password1",
      }).success,
    ).toBe(false);
    expect(
      registerSchema.safeParse({
        username: "ada",
        email: "ada@example.com",
        password: "short",
      }).success,
    ).toBe(false);
  });

  it("requires matching passwords on change/reset", () => {
    expect(
      changePasswordSchema.safeParse({
        current_password: "oldpass12",
        new_password: "newpass12",
        confirm_password: "newpass12",
      }).success,
    ).toBe(true);
    expect(
      changePasswordSchema.safeParse({
        current_password: "oldpass12",
        new_password: "newpass12",
        confirm_password: "mismatch",
      }).success,
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({
        new_password: "newpass12",
        confirm_password: "mismatch",
      }).success,
    ).toBe(false);
  });

  it("validates forgot-password email", () => {
    expect(forgotPasswordSchema.safeParse({ email: "a@b.co" }).success).toBe(
      true,
    );
    expect(forgotPasswordSchema.safeParse({ email: "bad" }).success).toBe(false);
  });
});
