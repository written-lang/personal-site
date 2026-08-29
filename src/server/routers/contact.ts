import { z } from "zod";
import { router, publicProcedure } from "@/server/trpc";
import { TRPCError } from "@trpc/server";
import { Resend } from "resend";

const MAX_MESSAGES_PER_WINDOW = 5;
const WINDOW_MINUTES = 60;

const contactInput = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  message: z.string().min(1).max(5000),
  // Honeypot field: real users never fill this in; bots often do.
  company: z.string().max(0).optional(),
});

export const contactRouter = router({
  send: publicProcedure.input(contactInput).mutation(async ({ ctx, input }) => {
    if (input.company) {
      // Silently succeed for bots so they don't learn the honeypot exists.
      return { ok: true };
    }

    const windowStart = new Date(Date.now() - WINDOW_MINUTES * 60 * 1000);
    const recentCount = await ctx.prisma.contactAttempt.count({
      where: { email: input.email, createdAt: { gte: windowStart } },
    });
    if (recentCount >= MAX_MESSAGES_PER_WINDOW) {
      throw new TRPCError({
        code: "TOO_MANY_REQUESTS",
        message: "Too many messages sent recently. Please try again later.",
      });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Contact form isn't configured yet (missing RESEND_API_KEY).",
      });
    }

    const profile = await ctx.prisma.profile.findUniqueOrThrow({ where: { id: "singleton" } });
    const resend = new Resend(apiKey);

    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL || "Portfolio site <onboarding@resend.dev>",
      to: profile.email,
      replyTo: input.email,
      subject: `New message from ${input.name} via your site`,
      text: `From: ${input.name} <${input.email}>\n\n${input.message}`,
    });

    await ctx.prisma.contactAttempt.create({ data: { email: input.email } });

    if (error) {
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to send message." });
    }

    return { ok: true };
  }),
});
