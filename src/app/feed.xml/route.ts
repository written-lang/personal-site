import { prisma } from "@/server/db";

export const dynamic = "force-dynamic";

function escapeXml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(req: Request) {
  const siteUrl = process.env.NEXTAUTH_URL || new URL(req.url).origin;
  const fallbackProfile = {
    title: "Full-stack engineer, growing into ML.",
    lede:
      "I’m Noble, a software engineer in Nairobi. I build full-stack products and am developing a deeper practice in ML systems.",
  };
  const [profile, posts] = await Promise.all([
    prisma.profile
      .findUnique({ where: { id: "singleton" } })
      .then((value) => value ?? fallbackProfile)
      .catch(() => fallbackProfile),
    prisma.post
      .findMany({ where: { published: true }, orderBy: { createdAt: "desc" } })
      .catch(() => []),
  ]);

  const items = posts
    .map(
      (post) => `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${siteUrl}/#writing</link>
      <guid isPermaLink="false">${post.id}</guid>
      <pubDate>${post.createdAt.toUTCString()}</pubDate>
      <description>${escapeXml(post.excerpt)}</description>
    </item>`
    )
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(profile.title)}</title>
    <link>${siteUrl}</link>
    <description>${escapeXml(profile.lede)}</description>${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
