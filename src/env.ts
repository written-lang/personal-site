import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  NEXTAUTH_SECRET: z.string().min(1, "NEXTAUTH_SECRET is required"),
  NEXTAUTH_URL: z.string().url().optional(),
  RESEND_API_KEY: z.string().optional(),
  CONTACT_FROM_EMAIL: z.string().optional(),
});

// Fails loudly at startup with a clear message instead of a confusing
// downstream error the first time something touches a missing var.
if (process.env.NODE_ENV === "development") {
  process.env.DATABASE_URL =
    process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/personal_site";
  process.env.NEXTAUTH_SECRET =
    process.env.NEXTAUTH_SECRET || "development-only-secret-change-before-production";
  process.env.NEXTAUTH_URL =
    process.env.NEXTAUTH_URL || "http://localhost:3001";
}

const developmentEnv = process.env;

const parsed = envSchema.safeParse(developmentEnv);

if (!parsed.success) {
  console.error(
    "❌ Invalid environment variables:",
    parsed.error.flatten().fieldErrors
  );
  throw new Error("Invalid environment variables — check .env against .env.example");
}

export const env = parsed.data;
