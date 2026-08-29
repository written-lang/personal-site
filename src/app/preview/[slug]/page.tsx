import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/server/auth";
import { prisma } from "@/server/db";

export const dynamic = "force-dynamic";

export default async function PreviewPage({ params }: { params: { slug: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect(`/admin/login?callbackUrl=/preview/${params.slug}`);
  }

  const post = await prisma.post.findUnique({ where: { slug: params.slug } });
  if (!post) notFound();

  return (
    <>
      <nav>
        <div className="navwrap">
          <a href="/admin" className="brand">
            Noble<span className="mono" style={{ color: "var(--teal)" }}>.</span>
          </a>
          <div className="navlinks">
            <span className="mono" style={{ color: "var(--indigo)" }}>
              {post.published ? "Published — previewing anyway" : "Draft preview"}
            </span>
            <a href="/admin">Back to admin</a>
          </div>
        </div>
      </nav>

      <header className="hero wrap">
        <div className="eyebrow">{post.dateLabel}</div>
        <h1 className="title" style={{ maxWidth: "24ch" }}>{post.title}</h1>
      </header>

      <section className="chapter">
        <div className="wrap">
          <p>{post.body}</p>
        </div>
      </section>
    </>
  );
}
