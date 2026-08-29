import { serverTrpc } from "@/trpc/server";
import { PostList } from "./PostList";
import { FilterableProjects } from "./FilterableProjects";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ContactForm } from "@/components/ContactForm";
import { GithubActivity } from "@/components/GithubActivity";
import { CommandPalette } from "@/components/CommandPalette";
import { TechRadar } from "@/components/TechRadar";
import { Reveal } from "@/components/Reveal";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const trpc = await serverTrpc();
  const [profile, projects, roadmapMeta, phases, posts, skills] = await Promise.all([
    trpc.profile.get(),
    trpc.projects.list(),
    trpc.roadmap.getMeta(),
    trpc.roadmap.listPhases(),
    trpc.posts.listPublished(),
    trpc.skills.list(),
  ]);

  const paletteItems = [
    { label: "Selected work", href: "#work", group: "section" },
    { label: "The roadmap", href: "#roadmap", group: "section" },
    { label: "Writing", href: "#writing", group: "section" },
    { label: "Contact", href: "#contact", group: "section" },
    { label: "Story", href: "/about", group: "page" },
    ...projects.map((p) => ({ label: p.title, href: `/projects/${p.slug}`, group: "project" })),
    ...posts.map((p) => ({ label: p.title, href: "#writing", group: "post" })),
  ];

  return (
    <>
      <nav>
        <div className="navwrap">
          <a href="#" className="brand">
            Noble<span className="mono" style={{ color: "var(--teal)" }}>.</span>
          </a>
          <div className="navlinks" style={{ alignItems: "center" }}>
            <a href="#work">Work</a>
            <a href="#roadmap">Roadmap</a>
            <a href="#writing">Writing</a>
            <a href="/about">Story</a>
            <a href="#contact">Contact</a>
            <CommandPalette items={paletteItems} />
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <header className="hero wrap">
        <div className="eyebrow">{profile.eyebrow}</div>
        <h1 className="title">{profile.title}</h1>
        <p className="lede">{profile.lede}</p>
        <div className="hero-actions">
          <a href={profile.ctaPrimaryHref} className="btn primary">
            {profile.ctaPrimaryLabel}
          </a>
          <a href={profile.ctaSecondaryHref} className="btn ghost">
            {profile.ctaSecondaryLabel}
          </a>
          {profile.resumeUrl && (
            <a href={profile.resumeUrl} className="btn ghost" download>
              Download résumé
            </a>
          )}
        </div>
      </header>

      <section id="work">
        <div className="wrap">
          <div className="section-head">
            <span className="mono">01</span>
            <h2>Selected work</h2>
          </div>
          <Reveal>
            <FilterableProjects projects={projects} />
          </Reveal>

          {profile.githubHandle && (
            <>
              <div className="section-head" style={{ marginTop: 40, marginBottom: 8 }}>
                <span className="mono">recent on github</span>
              </div>
              <Reveal>
                <GithubActivity handle={profile.githubHandle} />
              </Reveal>
            </>
          )}
        </div>
      </section>

      {skills.length > 0 && (
        <section id="skills">
          <div className="wrap">
            <div className="section-head">
              <span className="mono">—</span>
              <h2>Tech radar</h2>
            </div>
            <Reveal>
              <TechRadar skills={skills} />
            </Reveal>
          </div>
        </section>
      )}

      <section id="roadmap">
        <div className="wrap">
          <div className="section-head">
            <span className="mono">02</span>
            <h2>The roadmap</h2>
          </div>
          <p className="roadmap-status">{roadmapMeta.statusText}</p>
          <div className="track">
            <div className="track-fill" style={{ width: `${roadmapMeta.progressPercent}%` }} />
          </div>
          <div className="phases">
            {phases.map((phase) => (
              <div className={`phase${phase.active ? " active" : ""}`} key={phase.id}>
                <span className="pname">{phase.name}</span>
                <span className="pweeks">{phase.weeksLabel}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="writing">
        <div className="wrap">
          <div className="section-head">
            <span className="mono">03</span>
            <h2>Writing</h2>
            <a href="/feed.xml" className="mono" style={{ fontSize: "0.78rem", color: "var(--ink-soft)", marginLeft: "auto" }}>
              RSS →
            </a>
          </div>
          <Reveal>
            <PostList posts={posts} />
          </Reveal>
        </div>
      </section>

      <footer id="contact">
        <div className="wrap">
          <div className="contact-row">
            <h2>Open to remote ML engineering work and collaboration.</h2>
            <div className="contact-links">
              <a href={`mailto:${profile.email}`}>Email</a>
              <a href={profile.github} target="_blank" rel="noopener">
                GitHub
              </a>
              <a href={profile.linkedin} target="_blank" rel="noopener">
                LinkedIn
              </a>
            </div>
          </div>

          <div style={{ marginTop: 36 }}>
            <ContactForm />
          </div>

          <div className="copyright">© 2026 Noble. This site is content-managed — edit it from /admin.</div>
        </div>
      </footer>
    </>
  );
}
