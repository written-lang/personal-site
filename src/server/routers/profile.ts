import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "@/server/trpc";

const optionalPhone = z.string().refine((value) => {
  if (!value) return true;
  const digits = value.replace(/\D/g, "");
  return /^\+?[\d\s().-]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
}, "Enter a valid phone number, including the country code for WhatsApp.");

const profileInput = z.object({
  eyebrow: z.string().min(1),
  title: z.string().min(1),
  lede: z.string().min(1),
  ctaPrimaryLabel: z.string().min(1),
  ctaPrimaryHref: z.string().min(1),
  ctaSecondaryLabel: z.string().min(1),
  ctaSecondaryHref: z.string().min(1),
  email: z.union([z.string().email(), z.literal("")]),
  phone: optionalPhone,
  whatsapp: optionalPhone,
  github: z.union([z.string().url(), z.literal("")]),
  githubHandle: z.string().default(""),
  linkedin: z.union([z.string().url(), z.literal("")]),
  xUrl: z.union([z.string().url(), z.literal("")]),
  instagramUrl: z.union([z.string().url(), z.literal("")]),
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
