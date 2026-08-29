import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure, protectedProcedure } from "@/server/trpc";
import { slugSchema } from "@/lib/validation";

const projectInput = z.object({
  title: z.string().min(1),
  slug: slugSchema,
  status: z.enum(["live", "planned"]),
  statusLabel: z.string().min(1),
  description: z.string().min(1),
  caseStudy: z.string().default(""),
  screenshotUrl: z.string().default(""),
  imageUrl: z.string().default(""),
  imageUrls: z.array(z.string()).default([]),
  imageAlt: z.string().default(""),
  videoUrl: z.string().default(""),
  stack: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  order: z.number().int().default(0),
});

export const projectsRouter = router({
  list: publicProcedure.query(({ ctx }) =>
    ctx.prisma.project.findMany({ orderBy: { order: "asc" } })
  ),
  getBySlug: publicProcedure.input(z.object({ slug: z.string() })).query(async ({ ctx, input }) => {
    const project = await ctx.prisma.project.findUnique({ where: { slug: input.slug } });
    if (!project) throw new TRPCError({ code: "NOT_FOUND" });
    return project;
  }),
  create: protectedProcedure.input(projectInput).mutation(({ ctx, input }) =>
    ctx.prisma.project.create({ data: input })
  ),
  update: protectedProcedure
    .input(projectInput.extend({ id: z.string() }))
    .mutation(({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.prisma.project.update({ where: { id }, data });
    }),
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => ctx.prisma.project.delete({ where: { id: input.id } })),
});
