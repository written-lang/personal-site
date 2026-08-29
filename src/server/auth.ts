import { type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/server/db";

const MAX_ATTEMPTS = 5;
const WINDOW_MINUTES = 15;

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/admin/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const windowStart = new Date(Date.now() - WINDOW_MINUTES * 60 * 1000);
        const recentFailures = await prisma.loginAttempt.count({
          where: { email: credentials.email, success: false, createdAt: { gte: windowStart } },
        });

        if (recentFailures >= MAX_ATTEMPTS) {
          throw new Error(
            `Too many failed attempts. Try again in a few minutes.`
          );
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        const valid = user
          ? await bcrypt.compare(credentials.password, user.passwordHash)
          : false;

        await prisma.loginAttempt.create({
          data: { email: credentials.email, success: valid },
        });

        if (!user || !valid) return null;

        return { id: user.id, email: user.email };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.uid = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) (session.user as { id?: string }).id = token.uid as string;
      return session;
    },
  },
};
