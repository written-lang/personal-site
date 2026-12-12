import { describe, expect, it } from "vitest";
import { isAllowedPersonalItemUrl } from "../personalItems";

describe("personal item URLs", () => {
  it("allows blank values, local paths, and web URLs", () => {
    expect(isAllowedPersonalItemUrl("")).toBe(true);
    expect(isAllowedPersonalItemUrl("/memories/photo.webp")).toBe(true);
    expect(isAllowedPersonalItemUrl("https://example.org/book")).toBe(true);
    expect(isAllowedPersonalItemUrl("http://example.org/music")).toBe(true);
  });

  it("rejects unsafe and protocol-relative URLs", () => {
    expect(isAllowedPersonalItemUrl("javascript:alert(1)")).toBe(false);
    expect(isAllowedPersonalItemUrl("//example.org/photo.webp")).toBe(false);
  });
});
