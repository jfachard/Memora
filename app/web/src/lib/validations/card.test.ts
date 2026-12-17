import { describe, expect, it } from "vitest";
import { cardFormSchema, toCardPayload } from "./card";

describe("cardFormSchema", () => {
  it("accepts plain text sides", () => {
    expect(
      cardFormSchema.safeParse({
        front_text: "Q",
        back_text: "A",
      }).success,
    ).toBe(true);
  });

  it("rejects blank / empty HTML sides", () => {
    expect(
      cardFormSchema.safeParse({ front_text: "   ", back_text: "A" }).success,
    ).toBe(false);
    expect(
      cardFormSchema.safeParse({
        front_text: "<p><br></p>",
        back_text: "A",
      }).success,
    ).toBe(false);
  });

  it("accepts HTML that still has visible text or math", () => {
    expect(
      cardFormSchema.safeParse({
        front_text: "<p>Hello</p>",
        back_text:
          '<p><span data-type="math" data-latex="x^2" class="memora-math"></span></p>',
      }).success,
    ).toBe(true);
  });
});

describe("toCardPayload", () => {
  it("trims text and normalizes empty images to null", () => {
    expect(
      toCardPayload({
        front_text: "  Q  ",
        back_text: "  A  ",
        front_image_url: "  ",
        back_image_url: undefined,
      }),
    ).toEqual({
      front_text: "Q",
      back_text: "A",
      front_image_url: null,
      back_image_url: null,
    });
  });
});
