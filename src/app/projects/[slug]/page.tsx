import { notFound } from "next/navigation";
import { serverTrpc } from "@/trpc/server";
import { TRPCError } from "@trpc/server";
import { ProjectCover } from "@/components/ProjectCover";
import { ContactLinks } from "@/components/ContactLinks";

export const dynamic = "force-dynamic";

export default async function ProjectPage({ params }: { params: { slug: string } }) {
  const trpc = await serverTrpc();

  let project;
  try {
    project = await trpc.projects.getBySlug({ slug: params.slug });
  } catch (e) {
    if (e instanceof TRPCError && e.code === "NOT_FOUND") notFound();
    throw e;
  }

  const paragraphs = (project.caseStudy || project.description).split("\n\n");
  const [profile, personalItems] = await Promise.all([
    trpc.profile.get(),
    trpc.personalItems.listPublished(),
  ]);

  return (
    <>
      <nav>
        <div className="navwrap">
          <a href="/" className="brand">
            Noble<span className="brand-mark">.</span>
          </a>
          <div className="navlinks">
            <a href="/#work">Work</a>
            <a href="/#roadmap">Roadmap</a>
            <a href="/#writing">Writing</a>
            {personalItems.length > 0 && <a href="/#life">Life</a>}
            <a href="/about">Story</a>
          </div>
        </div>
      </nav>

      <header className="hero wrap">
        <div className="eyebrow">{project.statusLabel} · Project notes</div>
        <h1 className="title" style={{ maxWidth: "20ch" }}>{project.title}</h1>
        <p className="lede">{project.description}</p>
        <div className="stack" style={{ marginTop: 20 }}>
          {project.stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      </header>

      <div className="wrap case-study-art">
        <ProjectCover project={project} />
      </div>

      <section className="chapter">
        <div className="wrap">
          <div className="chapter-head">
            <span className="mono">01</span>
            <h2>What I learned</h2>
          </div>
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      <footer>
        <div className="wrap">
          <div className="contact-row">
            <h2>More work, more experiments.</h2>
            <div className="contact-links">
              <a href="/#work">Back to work</a>
            </div>
          </div>
          <ContactLinks profile={profile} />
          <div className="copyright">© {new Date().getFullYear()} Noble · Nairobi, Kenya</div>
        </div>
      </footer>
    </>
  );
}
