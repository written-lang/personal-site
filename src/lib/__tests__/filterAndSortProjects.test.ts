import { describe, it, expect } from "vitest";
import { filterAndSortProjects } from "../filterAndSortProjects";

const projects = [
  { id: "1", tags: ["web"], featured: false },
  { id: "2", tags: ["ml"], featured: true },
  { id: "3", tags: ["web", "ml"], featured: false },
  { id: "4", tags: ["ml"], featured: true },
];

describe("filterAndSortProjects", () => {
  it("returns everything, featured first, when no tag filter is active", () => {
    const result = filterAndSortProjects(projects, null);
    expect(result.map((p) => p.id)).toEqual(["2", "4", "1", "3"]);
  });

  it("filters by tag before sorting", () => {
    const result = filterAndSortProjects(projects, "ml");
    expect(result.map((p) => p.id)).toEqual(["2", "4", "3"]);
  });

  it("preserves original order among equally-featured items (stable sort)", () => {
    const result = filterAndSortProjects(projects, null);
    // both featured items (2, 4) should stay in their original relative order
    const featuredIds = result.filter((p) => p.featured).map((p) => p.id);
    expect(featuredIds).toEqual(["2", "4"]);
  });

  it("returns an empty array when no project matches the tag", () => {
    const result = filterAndSortProjects(projects, "nonexistent");
    expect(result).toEqual([]);
  });
});
