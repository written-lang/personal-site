export type ProjectLike = {
  tags: string[];
  featured: boolean;
};

/** Filters by tag (if given) then puts featured projects first, stable otherwise. */
export function filterAndSortProjects<T extends ProjectLike>(
  projects: T[],
  activeTag: string | null
): T[] {
  const filtered = activeTag ? projects.filter((p) => p.tags.includes(activeTag)) : projects;
  return filtered
    .map((p, i) => ({ p, i })) // keep original index for a stable sort
    .sort((a, b) => Number(b.p.featured) - Number(a.p.featured) || a.i - b.i)
    .map(({ p }) => p);
}
