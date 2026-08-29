import { serverTrpc } from "@/trpc/server";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const trpc = await serverTrpc();
  const [meta, chapters, interests, profile] = await Promise.all([
    trpc.story.getMeta(),
    trpc.story.listChapters(),
    trpc.story.listInterests(),
    trpc.profile.get(),
  ]);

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
            <a href="/about" className="current">
              Story
            </a>
          </div>
        </div>
      </nav>

      <header className="hero wrap">
        <div className="eyebrow">{meta.eyebrow}</div>
        <h1 className="title">{meta.title}</h1>
        <p className="lede">{meta.lede}</p>
      </header>

      {chapters.map((chapter) => (
        <section className="chapter" key={chapter.id}>
          <div className="wrap">
            <div className="chapter-head">
              <span className="mono">{chapter.label}</span>
              <h2>{chapter.title}</h2>
            </div>
            <p>{chapter.body}</p>
            {chapter.label === "iii." && interests.length > 0 && (
              <div className="interest-tags">
                {interests.map((i) => (
                  <span key={i.id}>{i.label}</span>
                ))}
              </div>
            )}
          </div>
        </section>
      ))}

      <footer>
        <div className="wrap">
          <div className="contact-row">
            <h2>The projects and the roadmap live on the work page.</h2>
            <div className="contact-links">
              <a href="/#work">Back to work</a>
              <a href={`mailto:${profile.email}`}>Email</a>
            </div>
          </div>
          <div className="copyright">© 2026 Noble.</div>
        </div>
      </footer>
    </>
  );
}
