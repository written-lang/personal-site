import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "@/server/trpc";
import { slugSchema } from "@/lib/validation";

const postInput = z.object({
  title: z.string().min(1),
  slug: slugSchema,
  dateLabel: z.string().min(1),
  excerpt: z.string().min(1),
  body: z.string().min(1),
  tags: z.array(z.string()).default([]),
  published: z.boolean().default(true),
  order: z.number().int().default(0),
  imageUrl: z.string().default(""),
  imageUrls: z.array(z.string()).default([]),
  imageAlt: z.string().default(""),
  videoUrl: z.string().default(""),
});

export const postsRouter = router({
  list: publicProcedure.query(({ ctx }) =>
    ctx.prisma.post.findMany({ orderBy: { order: "asc" } })
  ),
  listPublished: publicProcedure.query(({ ctx }) =>
    ctx.prisma.post.findMany({ where: { published: true }, orderBy: { order: "asc" } })
  ),
  // Fire-and-forget style call from the client when a post is expanded/read.
  recordView: publicProcedure
    .input(z.object({ slug: z.string() }))
    .mutation(({ ctx, input }) =>
      ctx.prisma.post.update({
        where: { slug: input.slug },
        data: { viewCount: { increment: 1 } },
      })
    ),
  create: protectedProcedure.input(postInput).mutation(({ ctx, input }) =>
    ctx.prisma.post.create({ data: input })
  ),
  update: protectedProcedure
    .input(postInput.extend({ id: z.string() }))
    .mutation(({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.prisma.post.update({ where: { id }, data });
    }),
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => ctx.prisma.post.delete({ where: { id: input.id } })),
});
