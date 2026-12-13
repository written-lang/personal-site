import { serverTrpc } from "@/trpc/server";
import { ContactLinks } from "@/components/ContactLinks";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const trpc = await serverTrpc();
  const fallbackMeta = {
    id: "singleton",
    eyebrow: "Nairobi, Kenya · Full-stack engineering + machine learning",
    title: "Building useful software, learning in public.",
    lede:
      "I’m Noble, a software engineer focused on full-stack products and machine-learning systems.",
  };
  const fallbackChapters = [
    {
      id: "current",
      label: "i.",
      title: "Where I am now",
      body: "I’m based in Nairobi and building full-stack products while developing a deeper practice in machine learning.",
      order: 0,
    },
  ];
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
  const [meta, chapters, interests, profile, personalItems] = await Promise.all([
    trpc.story.getMeta().catch(() => fallbackMeta),
    trpc.story.listChapters().catch(() => fallbackChapters),
    trpc.story.listInterests().catch(() => []),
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
            </div>
          </div>
          <ContactLinks profile={profile} />
          <div className="copyright">© {new Date().getFullYear()} Noble · Nairobi, Kenya</div>
        </div>
      </footer>
    </>
  );
}
