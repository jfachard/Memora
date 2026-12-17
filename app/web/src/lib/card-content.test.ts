import { describe, expect, it } from "vitest";
import {
  htmlToPlainPreview,
  isBlankHtml,
  isHtmlContent,
  renderCardHtml,
  toEditorContent,
} from "./card-content";

describe("card-content", () => {
  it("detects HTML vs plain", () => {
    expect(isHtmlContent("<p>hi</p>")).toBe(true);
    expect(isHtmlContent("plain")).toBe(false);
  });

  it("treats empty markup as blank but keeps math chips", () => {
    expect(isBlankHtml("<p><br></p>")).toBe(true);
    expect(
      isBlankHtml(
        '<p><span data-type="math" data-latex="a" class="memora-math"></span></p>',
      ),
    ).toBe(false);
  });

  it("previews HTML by stripping tags and surfacing latex", () => {
    expect(
      htmlToPlainPreview(
        '<p>Hello <span data-type="math" data-latex="x^2" class="memora-math"></span></p>',
      ),
    ).toBe("Hello x^2");
  });

  it("wraps markdown/dollar math into editor HTML", () => {
    const html = toEditorContent("Force **bold** and $E=mc^2$");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain('data-type="math"');
    expect(html).toContain("E=mc^2");
  });

  it("sanitizes rendered card HTML", () => {
    const html = renderCardHtml('<p>ok<script>alert(1)</script></p>');
    expect(html).toContain("ok");
    expect(html.toLowerCase()).not.toContain("<script");
  });
});
