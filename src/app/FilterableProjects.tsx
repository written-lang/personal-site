"use client";

import { useMemo, useState } from "react";
import { filterAndSortProjects } from "@/lib/filterAndSortProjects";

type Project = {
  id: string;
  slug: string;
  title: string;
  status: string;
  statusLabel: string;
  description: string;
  caseStudy: string;
  stack: string[];
  tags: string[];
  featured: boolean;
};

export function FilterableProjects({ projects }: { projects: Project[] }) {
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return Array.from(set);
  }, [projects]);

  const filtered = filterAndSortProjects(projects, activeTag);

  return (
    <div>
      {allTags.length > 0 && (
        <div className="tag-filter">
          <button
            className={`tag-pill${activeTag === null ? " active" : ""}`}
            onClick={() => setActiveTag(null)}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              className={`tag-pill${activeTag === tag ? " active" : ""}`}
              onClick={() => setActiveTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      )}
      <div className="projects">
        {filtered.map((p) => (
          <div className="project" key={p.id}>
            <div className="project-top">
              <h3>
                {p.title} {p.featured && <span title="Featured">★</span>}
              </h3>
              <span className={`status-tag ${p.status}`}>{p.statusLabel}</span>
            </div>
            <p>{p.description}</p>
            <div className="stack">
              {p.stack.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            {p.caseStudy && (
              <a href={`/projects/${p.slug}`} className="read-toggle" style={{ marginTop: 6 }}>
                Read case study →
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
