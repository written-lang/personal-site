import { describe, expect, it } from "vitest";
import { isConfiguredProfileValue } from "../isConfiguredProfileValue";

describe("isConfiguredProfileValue", () => {
  it("hides empty values and seeded example links", () => {
    expect(isConfiguredProfileValue("")).toBe(false);
    expect(isConfiguredProfileValue("your.email@example.com")).toBe(false);
    expect(isConfiguredProfileValue("https://github.com/yourhandle")).toBe(false);
  });

  it("keeps configured contact details", () => {
    expect(isConfiguredProfileValue("hello@noble.dev")).toBe(true);
    expect(isConfiguredProfileValue("https://github.com/noble")).toBe(true);
  });
});
