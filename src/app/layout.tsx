import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import { Providers } from "@/trpc/Providers";
import { prisma } from "@/server/db";
import "./globals.css";

// Pulls title/description/OG image straight from the Profile row, so editing
// it in /admin also updates how the site looks when shared as a link.
export async function generateMetadata(): Promise<Metadata> {
  try {
    const profile = await prisma.profile.findUnique({ where: { id: "singleton" } });
    if (!profile) throw new Error("no profile");
    return {
      title: profile.title,
      description: profile.lede,
      openGraph: {
        title: profile.title,
        description: profile.lede,
        images: profile.ogImageUrl ? [profile.ogImageUrl] : [],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: profile.title,
        description: profile.lede,
        images: profile.ogImageUrl ? [profile.ogImageUrl] : [],
      },
      alternates: {
        types: { "application/rss+xml": "/feed.xml" },
      },
    };
  } catch {
    return { title: "Noble — AI/ML Engineer, Nairobi" };
  }
}

// Runs before paint so the page never flashes light-then-dark on load.
const noFlashScript = `
(function() {
  try {
    var stored = localStorage.getItem('theme');
    var theme = stored === 'dark' || stored === 'light'
      ? stored
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: noFlashScript }} />
      </head>
      <body>
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
