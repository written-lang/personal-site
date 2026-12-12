import { serverTrpc } from "@/trpc/server";
import { PostList } from "./PostList";
import { FilterableProjects } from "./FilterableProjects";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ContactForm } from "@/components/ContactForm";
import { GithubActivity } from "@/components/GithubActivity";
import { CommandPalette } from "@/components/CommandPalette";
import { TechRadar } from "@/components/TechRadar";
import { Reveal } from "@/components/Reveal";
import { isConfiguredProfileValue } from "@/lib/isConfiguredProfileValue";
import { HeroVisual } from "@/components/HeroVisual";
import { ContactLinks } from "@/components/ContactLinks";
import Image from "next/image";
import { PERSONAL_ITEM_CATEGORIES } from "@/lib/personalItems";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const trpc = await serverTrpc();
  const [profile, projects, roadmapMeta, phases, posts, skills, personalItems] = await Promise.all([
    trpc.profile.get(),
    trpc.projects.list(),
    trpc.roadmap.getMeta(),
    trpc.roadmap.listPhases(),
    trpc.posts.listPublished(),
    trpc.skills.list(),
    trpc.personalItems.listPublished(),
  ]);

  const paletteItems = [
    { label: "Selected work", href: "#work", group: "section" },
    { label: "The roadmap", href: "#roadmap", group: "section" },
    { label: "Writing", href: "#writing", group: "section" },
    ...(personalItems.length > 0 ? [{ label: "Life outside code", href: "#life", group: "section" }] : []),
    { label: "Contact", href: "#contact", group: "section" },
    { label: "Story", href: "/about", group: "page" },
    ...projects.map((p) => ({ label: p.title, href: `/projects/${p.slug}`, group: "project" })),
    ...posts.map((p) => ({ label: p.title, href: "#writing", group: "post" })),
  ];
  const activePhase = phases.find((phase) => phase.active) ?? null;
  const currentProject = projects.find((project) => project.status !== "live") ?? null;
  const shippedCount = projects.filter((project) => project.status === "live").length;
  const personalItemGroups = PERSONAL_ITEM_CATEGORIES.map((category) => ({
    ...category,
    items: personalItems.filter((item) => item.category === category.value),
  })).filter((category) => category.items.length > 0);
  const visibleSectionIds = ["work", "roadmap"];
  if (skills.length > 0) visibleSectionIds.push("skills");
  if (personalItemGroups.length > 0) visibleSectionIds.push("life");
  visibleSectionIds.push("writing");
  const sectionIndex = (id: string) => {
    const index = visibleSectionIds.indexOf(id);
    return `${String(index + 1).padStart(2, "0")} / ${String(visibleSectionIds.length).padStart(2, "0")}`;
  };

  return (
    <>
      <nav id="top">
        <div className="navwrap">
          <a href="/" className="brand" aria-label="Noble — home">
            Noble<span className="brand-mark">.</span>
          </a>
          <div className="navlinks">
            <a href="#work">Work</a>
            <a href="#roadmap">Roadmap</a>
            <a href="#writing">Writing</a>
            {personalItems.length > 0 && <a href="#life">Life</a>}
            <a href="/about">Story</a>
            <a href="#contact">Contact</a>
            <CommandPalette items={paletteItems} />
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <header className="hero wrap">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">{profile.eyebrow}</div>
            <h1 className="title">{profile.title}</h1>
            <p className="lede">{profile.lede}</p>
            <div className="hero-actions">
              <a href={profile.ctaPrimaryHref} className="btn primary">
                {profile.ctaPrimaryLabel} <span aria-hidden="true">↗</span>
              </a>
              <a href={profile.ctaSecondaryHref} className="btn ghost">
                {profile.ctaSecondaryLabel}
              </a>
              {profile.resumeUrl && (
                <a href={profile.resumeUrl} className="btn ghost" download>
                  Download résumé <span aria-hidden="true">↓</span>
                </a>
              )}
            </div>
            <div className="hero-note">
              <span className="hero-note-mark" aria-hidden="true">↘</span>
              <span>Thoughtful software, built with curiosity and care.</span>
            </div>
          </div>
          <HeroVisual project={currentProject} activePhase={activePhase} shippedCount={shippedCount} />
        </div>
      </header>

      <section id="work">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="section-kicker mono">A few things I’ve made</span>
              <h2>Selected work</h2>
            </div>
            <span className="section-index mono">{sectionIndex("work")}</span>
          </div>
          <Reveal>
            <FilterableProjects projects={projects} />
          </Reveal>

          {isConfiguredProfileValue(profile.githubHandle) && (
            <>
              <div className="section-head" style={{ marginTop: 40, marginBottom: 8 }}>
                <span className="section-kicker mono">Recent activity on GitHub</span>
              </div>
              <Reveal>
                <GithubActivity handle={profile.githubHandle} />
              </Reveal>
            </>
          )}
        </div>
      </section>

      <section id="roadmap">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="section-kicker mono">Learning in public</span>
              <h2>Progress</h2>
            </div>
            <span className="section-index mono">{sectionIndex("roadmap")}</span>
          </div>
          <p className="roadmap-status">{roadmapMeta.statusText}</p>
          <div
            className="track"
            role="progressbar"
            aria-label="Overall learning roadmap progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={roadmapMeta.progressPercent}
          >
            <div className="track-fill" style={{ width: `${roadmapMeta.progressPercent}%` }} />
          </div>
          <div className="phases">
            {phases.map((phase) => (
              <div className={`phase${phase.active ? " active" : ""}`} key={phase.id} aria-current={phase.active ? "step" : undefined}>
                <span className="pname">{phase.name}</span>
                <span className="pweeks">{phase.weeksLabel}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {skills.length > 0 && (
        <section id="skills">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="section-kicker mono">Tools I’m learning and using</span>
                <h2>Tech radar</h2>
              </div>
              <span className="section-index mono">{sectionIndex("skills")}</span>
            </div>
            <Reveal>
              <TechRadar skills={skills} />
            </Reveal>
          </div>
        </section>
      )}

      {personalItemGroups.length > 0 && (
        <section id="life" className="personal-life">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="section-kicker mono">Outside the terminal</span>
                <h2>Beyond the screen</h2>
              </div>
              <span className="section-index mono">{sectionIndex("life")}</span>
            </div>
            <p className="personal-life-intro">
              Books, films, music, places, and moments that are part of the picture beyond work.
            </p>
            <div className="personal-item-groups">
              {personalItemGroups.map((group) => (
                <div className="personal-item-group" key={group.value} role="group" aria-label={group.label}>
                  <div className="personal-item-group-head">
                    <h3>{group.label}</h3>
                    <span className="mono">{String(group.items.length).padStart(2, "0")}</span>
                  </div>
                  <div className="personal-item-grid">
                    {group.items.map((item) => {
                      const external = /^https?:\/\//i.test(item.href);
                      return (
                        <article className="personal-item-card" key={item.id}>
                          {item.imageUrl && (
                            <div className="personal-item-image">
                              <Image
                                src={item.imageUrl}
                                alt={item.title}
                                fill
                                sizes="(max-width: 720px) 100vw, (max-width: 1000px) 50vw, 360px"
                                unoptimized
                              />
                            </div>
                          )}
                          <div className="personal-item-copy">
                            {item.detail && <p className="personal-item-detail">{item.detail}</p>}
                            <h4>{item.title}</h4>
                            {item.description && <p>{item.description}</p>}
                            {item.href && (
                              <a
                                className="personal-item-link"
                                href={item.href}
                                target={external ? "_blank" : undefined}
                                rel={external ? "noopener noreferrer" : undefined}
                              >
                                More <span aria-hidden="true">↗</span>
                              </a>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="writing">
        <div className="wrap">
          <div className="section-head">
            <div>
              <span className="section-kicker mono">Notes from the journey</span>
              <h2>Writing</h2>
            </div>
            <span className="section-index mono">{sectionIndex("writing")}</span>
            <a href="/feed.xml" className="mono" style={{ fontSize: "0.78rem", color: "var(--ink-soft)" }}>
              RSS <span aria-hidden="true">↗</span>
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
            <div>
              <span className="section-kicker mono">Have something in mind?</span>
              <h2>Let’s build something useful.</h2>
            </div>
            <ContactLinks profile={profile} />
          </div>

          <div style={{ marginTop: 36 }}>
            <ContactForm />
          </div>

          <div className="copyright">
            <span>© {new Date().getFullYear()} Noble · Nairobi, Kenya</span>
            <a href="#top" className="back-to-top">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </>
  );
}
