"use client";

import { useMemo, useState } from "react";
import { ProjectCover } from "@/components/ProjectCover";
import { filterAndSortProjects } from "@/lib/filterAndSortProjects";

type Project = {
  id: string;
  slug: string;
  title: string;
  status: string;
  statusLabel: string;
  description: string;
  caseStudy: string;
  screenshotUrl: string;
  imageUrl: string;
  imageAlt: string;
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
        <div className="tag-filter" role="group" aria-label="Filter projects by topic">
          <button
            className={`tag-pill${activeTag === null ? " active" : ""}`}
            onClick={() => setActiveTag(null)}
            aria-pressed={activeTag === null}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              className={`tag-pill${activeTag === tag ? " active" : ""}`}
              onClick={() => setActiveTag(tag)}
              aria-pressed={activeTag === tag}
            >
              {tag}
            </button>
          ))}
        </div>
      )}
      {filtered.length > 0 ? (
        <div className="projects">
          {filtered.map((p) => (
            <article className={`project${p.featured ? " featured" : ""}`} key={p.id}>
              <div className="project-cover-link">
                <ProjectCover project={p} />
              </div>
              <div className="project-content">
                <div className="project-top">
                  <h3>
                    <a href={`/projects/${p.slug}`}>{p.title}</a>{" "}
                    {p.featured && <span className="featured-mark" aria-label="Featured project">✳</span>}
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
                  <a href={`/projects/${p.slug}`} className="read-toggle">
                    Explore the project <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-state">No projects in this category yet. Try another filter.</p>
      )}
    </div>
  );
}
