import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "@/server/trpc";

const skillInput = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  proficiency: z.number().int().min(0).max(100),
  order: z.number().int().default(0),
});

export const skillsRouter = router({
  list: publicProcedure.query(({ ctx }) =>
    ctx.prisma.skill.findMany({ orderBy: [{ category: "asc" }, { order: "asc" }] })
  ),
  create: protectedProcedure.input(skillInput).mutation(({ ctx, input }) =>
    ctx.prisma.skill.create({ data: input })
  ),
  update: protectedProcedure
    .input(skillInput.extend({ id: z.string() }))
    .mutation(({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.prisma.skill.update({ where: { id }, data });
    }),
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => ctx.prisma.skill.delete({ where: { id: input.id } })),
});
