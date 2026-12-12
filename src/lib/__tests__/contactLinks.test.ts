import { describe, expect, it } from "vitest";
import { getPhoneHref, getWhatsAppHref } from "../contactLinks";

describe("contact links", () => {
  it("formats phone numbers for call and WhatsApp links", () => {
    const number = "+254 (712) 345-678";
    expect(getPhoneHref(number)).toBe("tel:+254712345678");
    expect(getWhatsAppHref(number)).toBe("https://wa.me/254712345678");
  });

  it("does not create links from incomplete numbers", () => {
    expect(getPhoneHref("12345")).toBeNull();
    expect(getWhatsAppHref("12345")).toBeNull();
  });

  it("omits links when older profile data has no phone values", () => {
    expect(getPhoneHref(undefined)).toBeNull();
    expect(getWhatsAppHref(undefined)).toBeNull();
  });
});
