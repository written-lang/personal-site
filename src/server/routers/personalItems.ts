import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "@/server/trpc";
import { isAllowedPersonalItemUrl, PERSONAL_ITEM_CATEGORY_VALUES } from "@/lib/personalItems";

const optionalMediaUrl = z.string().refine(
  isAllowedPersonalItemUrl,
  "Use an http(s) URL or a path within the site.",
);

const personalItemInput = z.object({
  category: z.enum(PERSONAL_ITEM_CATEGORY_VALUES),
  title: z.string().trim().min(1),
  detail: z.string().default(""),
  description: z.string().default(""),
  imageUrl: optionalMediaUrl.default(""),
  href: optionalMediaUrl.default(""),
  published: z.boolean().default(true),
  order: z.number().int().default(0),
});

export const personalItemsRouter = router({
  listPublished: publicProcedure.query(({ ctx }) =>
    ctx.prisma.personalItem.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    })
  ),
  list: protectedProcedure.query(({ ctx }) =>
    ctx.prisma.personalItem.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    })
  ),
  create: protectedProcedure.input(personalItemInput).mutation(({ ctx, input }) =>
    ctx.prisma.personalItem.create({ data: input })
  ),
  update: protectedProcedure
    .input(personalItemInput.extend({ id: z.string() }))
    .mutation(({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.prisma.personalItem.update({ where: { id }, data });
    }),
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => ctx.prisma.personalItem.delete({ where: { id: input.id } })),
});
