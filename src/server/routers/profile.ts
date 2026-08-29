import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "@/server/trpc";

const profileInput = z.object({
  eyebrow: z.string().min(1),
  title: z.string().min(1),
  lede: z.string().min(1),
  ctaPrimaryLabel: z.string().min(1),
  ctaPrimaryHref: z.string().min(1),
  ctaSecondaryLabel: z.string().min(1),
  ctaSecondaryHref: z.string().min(1),
  email: z.string().email(),
  github: z.string().url(),
  githubHandle: z.string().default(""),
  linkedin: z.string().url(),
  resumeUrl: z.string().default(""),
  ogImageUrl: z.string().default(""),
});

export const profileRouter = router({
  get: publicProcedure.query(({ ctx }) =>
    ctx.prisma.profile.findUniqueOrThrow({ where: { id: "singleton" } })
  ),
  update: protectedProcedure.input(profileInput).mutation(({ ctx, input }) =>
    ctx.prisma.profile.update({ where: { id: "singleton" }, data: input })
  ),
});
