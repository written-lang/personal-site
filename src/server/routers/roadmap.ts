import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "@/server/trpc";

const metaInput = z.object({
  statusText: z.string().min(1),
  startDate: z.string().nullable(),
  progressPercent: z.number().int().min(0).max(100),
});

const phaseInput = z.object({
  name: z.string().min(1),
  weeksLabel: z.string().min(1),
  order: z.number().int().default(0),
  active: z.boolean().default(false),
});

export const roadmapRouter = router({
  getMeta: publicProcedure.query(({ ctx }) =>
    ctx.prisma.roadmapMeta.findUniqueOrThrow({ where: { id: "singleton" } })
  ),
  updateMeta: protectedProcedure.input(metaInput).mutation(({ ctx, input }) =>
    ctx.prisma.roadmapMeta.update({
      where: { id: "singleton" },
      data: { ...input, startDate: input.startDate ? new Date(input.startDate) : null },
    })
  ),
  listPhases: publicProcedure.query(({ ctx }) =>
    ctx.prisma.roadmapPhase.findMany({ orderBy: { order: "asc" } })
  ),
  createPhase: protectedProcedure.input(phaseInput).mutation(({ ctx, input }) =>
    ctx.prisma.roadmapPhase.create({ data: input })
  ),
  updatePhase: protectedProcedure
    .input(phaseInput.extend({ id: z.string() }))
    .mutation(({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.prisma.roadmapPhase.update({ where: { id }, data });
    }),
  deletePhase: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => ctx.prisma.roadmapPhase.delete({ where: { id: input.id } })),
});
