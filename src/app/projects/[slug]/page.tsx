import { notFound } from "next/navigation";
import { serverTrpc } from "@/trpc/server";
import { TRPCError } from "@trpc/server";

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

  return (
    <>
      <nav>
        <div className="navwrap">
          <a href="/" className="brand">
            Noble<span className="mono" style={{ color: "var(--teal)" }}>.</span>
          </a>
          <div className="navlinks">
            <a href="/#work">Work</a>
            <a href="/#roadmap">Roadmap</a>
            <a href="/#writing">Writing</a>
            <a href="/about">Story</a>
          </div>
        </div>
      </nav>

      <header className="hero wrap">
        <div className="eyebrow">Case study</div>
        <h1 className="title" style={{ maxWidth: "20ch" }}>{project.title}</h1>
        <div className="stack" style={{ marginTop: 20 }}>
          {project.stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      </header>

      <section className="chapter">
        <div className="wrap">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      <footer>
        <div className="wrap">
          <div className="contact-row">
            <h2>See the rest of the work.</h2>
            <div className="contact-links">
              <a href="/#work">Back to work</a>
            </div>
          </div>
          <div className="copyright">© 2026 Noble.</div>
        </div>
      </footer>
    </>
  );
}
