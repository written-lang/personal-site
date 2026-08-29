import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "@/server/trpc";

const metaInput = z.object({
  eyebrow: z.string().min(1),
  title: z.string().min(1),
  lede: z.string().min(1),
});

const chapterInput = z.object({
  label: z.string().min(1),
  title: z.string().min(1),
  body: z.string().min(1),
  order: z.number().int().default(0),
});

export const storyRouter = router({
  getMeta: publicProcedure.query(({ ctx }) =>
    ctx.prisma.storyMeta.findUniqueOrThrow({ where: { id: "singleton" } })
  ),
  updateMeta: protectedProcedure.input(metaInput).mutation(({ ctx, input }) =>
    ctx.prisma.storyMeta.update({ where: { id: "singleton" }, data: input })
  ),
  listChapters: publicProcedure.query(({ ctx }) =>
    ctx.prisma.storyChapter.findMany({ orderBy: { order: "asc" } })
  ),
  createChapter: protectedProcedure.input(chapterInput).mutation(({ ctx, input }) =>
    ctx.prisma.storyChapter.create({ data: input })
  ),
  updateChapter: protectedProcedure
    .input(chapterInput.extend({ id: z.string() }))
    .mutation(({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.prisma.storyChapter.update({ where: { id }, data });
    }),
  deleteChapter: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => ctx.prisma.storyChapter.delete({ where: { id: input.id } })),

  listInterests: publicProcedure.query(({ ctx }) =>
    ctx.prisma.interest.findMany({ orderBy: { order: "asc" } })
  ),
  createInterest: protectedProcedure
    .input(z.object({ label: z.string().min(1), order: z.number().int().default(0) }))
    .mutation(({ ctx, input }) => ctx.prisma.interest.create({ data: input })),
  deleteInterest: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => ctx.prisma.interest.delete({ where: { id: input.id } })),
});
