import { getServerSession } from "next-auth";
import { authOptions } from "@/server/auth";
import { prisma } from "@/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  const [profile, projects, roadmapMeta, phases, posts, storyMeta, chapters, interests, personalItems] =
    await Promise.all([
      prisma.profile.findUnique({ where: { id: "singleton" } }),
      prisma.project.findMany({ orderBy: { order: "asc" } }),
      prisma.roadmapMeta.findUnique({ where: { id: "singleton" } }),
      prisma.roadmapPhase.findMany({ orderBy: { order: "asc" } }),
      prisma.post.findMany({ orderBy: { order: "asc" } }),
      prisma.storyMeta.findUnique({ where: { id: "singleton" } }),
      prisma.storyChapter.findMany({ orderBy: { order: "asc" } }),
      prisma.interest.findMany({ orderBy: { order: "asc" } }),
      prisma.personalItem.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }] }),
    ]);

  const dump = {
    exportedAt: new Date().toISOString(),
    profile,
    projects,
    roadmapMeta,
    phases,
    posts,
    storyMeta,
    chapters,
    interests,
    personalItems,
  };

  return new Response(JSON.stringify(dump, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="site-backup-${Date.now()}.json"`,
    },
  });
}
