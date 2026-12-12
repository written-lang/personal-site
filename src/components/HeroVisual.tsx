import { ProjectCover } from "@/components/ProjectCover";

type CurrentProject = {
  slug: string;
  title: string;
  description: string;
  statusLabel: string;
  stack: string[];
  tags: string[];
  screenshotUrl: string;
  imageUrl: string;
  imageAlt: string;
};

type CurrentPhase = {
  name: string;
  weeksLabel: string;
};

export function HeroVisual({
  project,
  activePhase,
  shippedCount,
}: {
  project: CurrentProject | null;
  activePhase: CurrentPhase | null;
  shippedCount: number;
}) {
  return (
    <aside className="hero-visual" aria-label="Current project and learning progress">
      <div className="hero-visual-top mono">
        <span><i className="live-dot" /> CURRENT FOCUS</span>
        <span>NAIROBI · KE</span>
      </div>

      {project ? (
        <>
          <a className="hero-project-art" href={`/projects/${project.slug}`} aria-label={`View ${project.title}`}>
            <ProjectCover project={project} />
          </a>
          <div className="hero-project-body">
            <div className="hero-project-label mono">
              <span>{project.statusLabel}</span>
              <span>01 / NOW</span>
            </div>
            <h2>{project.title}</h2>
            <p>{project.description}</p>
            <div className="hero-project-stack">
              {project.stack.slice(0, 3).map((technology) => (
                <span key={technology}>{technology}</span>
              ))}
            </div>
            <a className="hero-project-link mono" href={`/projects/${project.slug}`}>
              Follow the build <span aria-hidden="true">↗</span>
            </a>
          </div>
        </>
      ) : (
        <div className="hero-project-empty">
          <span className="mono">CURRENT FOCUS</span>
          <h2>Making room for the next idea.</h2>
          <p>New work and experiments will show up here.</p>
        </div>
      )}

      <div className="hero-progress-strip">
        <div className="hero-phase">
          <span className="mono">LEARNING NOW</span>
          <strong>{activePhase?.name ?? "Finding the next step"}</strong>
          {activePhase && <span className="hero-phase-weeks">{activePhase.weeksLabel}</span>}
        </div>
        <div className="hero-shipped">
          <strong>{String(shippedCount).padStart(2, "0")}</strong>
          <span className="mono">PROJECTS<br />SHIPPED</span>
        </div>
      </div>
    </aside>
  );
}
