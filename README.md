# Personal site — dynamic, DB-backed

Next.js (App Router) + tRPC + Prisma + PostgreSQL + NextAuth. Every section
of the site (hero text, projects, roadmap, blog posts, the story page, personal picks) lives
in the database and is editable from `/admin`, with no redeploy needed.

## Stack

- **Next.js 14** (App Router, React Server Components for public pages)
- **tRPC** for typed reads/writes — same pattern as your ecommerce app
- **Prisma + PostgreSQL** for storage
- **NextAuth** (credentials provider) protecting `/admin`

## Features

Beyond the editable content covered above:

**Content & discovery**
- **Tags on projects and posts**, with a client-side tag-filter pill row
- **Featured projects** float to the top, marked with a star
- **Project artwork** uses original local illustrations until you add real screenshots in the project editor
- **Tech radar** — a skills section grouped by category with proficiency bars, editable from its own admin tab
- **Books, films, music, places, and memories** — optional curated cards, editable from the Books, media & memories tab; empty categories stay off the public site
- **Post view counts**, incremented when a post is expanded
- **Command palette (⌘K / Ctrl+K)** — jump to any section, project, or post from anywhere on the page

**Résumé, SEO & sharing**
- **Résumé download** — set a "Résumé URL" in the Hero & contact tab
- **Project case studies** at `/projects/<slug>`
- **Social preview / OG tags**, pulled from your Profile row
- **RSS feed** at `/feed.xml`
- **Sitemap** (`/sitemap.xml`) and **robots.txt**, auto-generated from your content

**Interaction & polish**
- **Dark mode** toggle, remembered via localStorage, no flash-of-wrong-theme
- **Scroll-reveal animations** on major sections (skipped automatically if the visitor has reduced-motion enabled)
- **GitHub activity** — your 4 most recently pushed public repos, no token needed

**Reliability & security**
- **Contact form** via Resend, with a honeypot field and rate limiting (5 messages/email/hour)
- **Rate-limited admin login** — 5 failed attempts locks it for 15 minutes
- **Draft preview** for unpublished posts, gated behind your admin session
- **Data export/backup** — full JSON dump from the admin dashboard
- **Validated environment variables** (`src/env.ts`) — the app fails fast with a clear message if something's misconfigured, instead of a confusing error three layers deep
- **Custom error boundary, 404 page, and loading skeleton**

**Engineering**
- **Unit tests** (Vitest) for the shared validation schema and the project filter/sort logic — `npm run test`
- **Type checking** — `npm run typecheck`
- **Linting** — `npm run lint`
- **CI** (`.github/workflows/ci.yml`) — runs typecheck, lint, and tests on every push/PR to `main`

## 1. Set up PostgreSQL locally

You need a Postgres server running on your machine. Pick one:

**macOS (Homebrew)**
```bash
brew install postgresql@16
brew services start postgresql@16
createdb personal_site
```

**Windows / Linux** — install from [postgresql.org/download](https://www.postgresql.org/download/),
or run it in Docker instead of installing anything system-wide:
```bash
docker run --name personal-site-db -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 -d postgres:16
docker exec personal-site-db createdb -U postgres personal_site
```

Either way, you end up with a connection string like:
```
postgresql://postgres:postgres@localhost:5432/personal_site
```
That's your `DATABASE_URL` — the default in `.env.example` already matches
the Homebrew/Docker setup above; just adjust user/password if yours differ.

## 2. Local app setup

```bash
npm install
cp .env.example .env
# edit .env: paste your DATABASE_URL, set NEXTAUTH_SECRET (openssl rand -base64 32),
# and choose ADMIN_EMAIL / ADMIN_PASSWORD for your login

npx prisma migrate dev --name init   # creates all tables
npm run seed                         # loads your admin user + starting content

npm run dev                          # http://localhost:3000
```

Visit `/admin/login` and sign in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD`
you set. From there every tab (Hero & contact, Projects, Roadmap, Blog
posts, Story page, Books, media & memories) edits the live database directly.

Contact and social details are optional; leave them blank until you have
real links to share. Project cards use original illustrative
artwork by default, and uploaded project images take precedence.
The profile editor also supports a phone number, WhatsApp, X, and Instagram;
only configured contact and social links appear in the site footer.

## 3. Deploy to Vercel

Heads up: Vercel's servers can't reach a database running on `localhost` on
your machine — that only works for local development. To put the site
online, you'll need a Postgres instance Vercel can actually connect to. The
easiest options are [Neon](https://neon.tech) or [Supabase](https://supabase.com),
both free — copy their connection string in as `DATABASE_URL` for the
*production* environment variable in step 3 below (your local `.env` can
keep pointing at `localhost` for development). Your local Postgres and the
production one are separate databases, so you'll run migrate + seed against
each independently. Use the pooled connection string for `DATABASE_URL` and
the direct (non-pooled) connection string for `DIRECT_URL`.

1. Push this folder to a GitHub repo.
2. Import the repo in Vercel.
3. In Vercel's project settings → Environment Variables, add:
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL` → your production URL, e.g. `https://yourname.vercel.app`
4. Before your first deploy, run migrations against the production database
   using its direct connection string:
   ```bash
   DATABASE_URL="<production pooled URL>" DIRECT_URL="<production direct URL>" npx prisma migrate deploy
   ```
   Vercel builds do not run migrations; apply new migrations before deploying
   schema changes.
5. Seed the production database once, from your machine:
   ```bash
   DATABASE_URL="<your production DATABASE_URL>" ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="..." npm run seed
   ```
6. Visit `https://yourname.vercel.app/admin/login`.

## Adding more later

Because everything is a Prisma model, adding a new editable section is:
add a model to `prisma/schema.prisma` → `npx prisma migrate dev` → add a
router in `src/server/routers/` → add an admin tab in
`src/app/admin/sections/`. The public pages (`src/app/page.tsx`,
`src/app/about/page.tsx`) just read whatever's in the database.

## Notes

- Only one admin account is supported by design (this is a personal site,
  not a multi-user CMS). To add a second, insert another row into `User`
  with a bcrypt password hash.
- Public pages are rendered dynamically (`export const dynamic = "force-dynamic"`)
  so edits show up immediately with no caching to worry about.
- Schema changed again in this round (Skill and ContactAttempt tables; tags
  and featured/viewCount fields on Project/Post). Run
  `npx prisma migrate dev` again to pick up the diff — it won't touch your
  existing data, just adds the new columns/tables.

## Known tradeoffs, stated plainly

- **Next.js is pinned to 14.2.35.** `npm audit` will flag several Next
  advisories that are only fixed in the 15.x line. Next 15 changes how
  route params and search params work (they become async), which touches
  several files here (`projects/[slug]`, `preview/[slug]`) — a real but
  contained upgrade, not something to do casually. Worth doing eventually;
  not blocking for a personal site with no untrusted user-generated routes.
- **The contact form and login are rate-limited at the database level**,
  not via a dedicated service like Upstash. That's fine at personal-site
  traffic levels; if this ever needs to survive a genuine bot flood, an
  edge-based rate limiter in front of it would hold up better.
- **Tests cover the pure logic that's actually worth unit-testing**
  (validation, sort/filter) rather than every route handler. tRPC
  procedures are thin wrappers around Prisma calls; testing them
  meaningfully would mean spinning up a real test database, which is a
  reasonable next step if this grows, not a gap in what's here now.
