import { notFound } from "next/navigation";
import { serverTrpc } from "@/trpc/server";
import { TRPCError } from "@trpc/server";
import { ProjectCover } from "@/components/ProjectCover";
import { ContactLinks } from "@/components/ContactLinks";

export const dynamic = "force-dynamic";

export default async function ProjectPage({ params }: { params: { slug: string } }) {
  const trpc = await serverTrpc();

  let project:
    | {
        title: string;
        description: string;
        caseStudy: string;
        statusLabel: string;
        stack: string[];
        tags: string[];
        screenshotUrl: string;
        imageUrl: string;
        imageAlt: string;
      }
    | undefined;
  try {
    project = await trpc.projects.getBySlug({ slug: params.slug });
  } catch (e) {
    if (e instanceof TRPCError && e.code === "NOT_FOUND") notFound();
    if (params.slug === "ecommerce-marketplace") {
      project = {
        title: "Marketplace platform",
        statusLabel: "Shipped",
        description:
          "An end-to-end marketplace built around a real product flow—from data modeling and authentication to checkout and error monitoring.",
        caseStudy: "",
        screenshotUrl: "",
        imageUrl: "",
        imageAlt: "",
        stack: ["Next.js", "tRPC", "PostgreSQL", "Prisma", "Sentry"],
        tags: ["full-stack", "web"],
      };
    } else {
      throw e;
    }
  }

  if (!project) throw new Error("Project data unavailable");

  const paragraphs = (project.caseStudy || project.description).split("\n\n");
  const fallbackProfile = {
    id: "singleton",
    eyebrow: "",
    title: "",
    lede: "",
    ctaPrimaryLabel: "",
    ctaPrimaryHref: "",
    ctaSecondaryLabel: "",
    ctaSecondaryHref: "",
    email: "",
    phone: "",
    whatsapp: "",
    github: "",
    githubHandle: "",
    linkedin: "",
    xUrl: "",
    instagramUrl: "",
    resumeUrl: "",
    ogImageUrl: "",
    updatedAt: new Date(0),
  };
  const [profile, personalItems] = await Promise.all([
    trpc.profile.get().catch(() => fallbackProfile),
    trpc.personalItems.listPublished().catch(() => []),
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
