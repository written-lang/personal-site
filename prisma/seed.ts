import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    throw new Error(
      "Set ADMIN_EMAIL and ADMIN_PASSWORD env vars before seeding (see .env.example)."
    );
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash },
    create: { email: adminEmail, passwordHash },
  });

  await prisma.profile.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      eyebrow: "Nairobi, Kenya — building toward ML engineering",
      title: "Full-stack engineer, retraining deliberately for AI/ML.",
      lede: "I'm Noble. I build software, then take it apart to understand it better. Currently running a self-directed 48-week roadmap into ML engineering and MLOps — aiming for remote work now, and research programs like AMMI next.",
      ctaPrimaryLabel: "See the work",
      ctaPrimaryHref: "#work",
      ctaSecondaryLabel: "Get in touch",
      ctaSecondaryHref: "#contact",
      email: "your.email@example.com",
      github: "https://github.com/yourhandle",
      githubHandle: "yourhandle",
      linkedin: "https://linkedin.com/in/yourhandle",
      resumeUrl: "",
      ogImageUrl: "",
    },
  });

  await prisma.project.deleteMany();
  await prisma.project.createMany({
    data: [
      {
        title: "Ecommerce marketplace",
        slug: "ecommerce-marketplace",
        status: "live",
        statusLabel: "Shipped",
        description:
          "A full-stack marketplace app built and debugged end-to-end locally — from schema migrations to production error tracking.",
        caseStudy:
          "The goal was a working full-stack marketplace, not a tutorial clone — real auth, real checkout flow, real error tracking.\n\nThe hardest part wasn't the framework, it was the environment: getting Prisma migrations, a local PostgreSQL role, and Sentry integration all talking to each other correctly in WSL2. Most of the actual engineering time went into that plumbing, which doesn't show up in a features list but is exactly the kind of debugging a production app actually requires.\n\nThis is also the app the RAG chatbot project below is built on top of — same Postgres database, extended with pgvector.",
        screenshotUrl: "",
        stack: ["Next.js", "tRPC", "PostgreSQL", "Prisma", "Sentry"],
        tags: ["full-stack", "web"],
        featured: true,
        order: 0,
      },
      {
        title: "Job scraper",
        slug: "job-scraper",
        status: "live",
        statusLabel: "Shipped",
        description:
          "A tool for automating the search across remote engineering job boards, built while researching which platforms and listings are actually worth a freelancer's time.",
        caseStudy:
          "Before writing this, I spent real time researching which remote job platforms had legitimate success rates versus which ones were mostly noise or a scam risk for freelancers outside the US. That research shaped what the scraper actually filters for.\n\nIt automates the repetitive part — checking multiple boards, filtering by relevance — so the human judgment part (actually evaluating a listing) gets more attention instead of less.",
        screenshotUrl: "",
        stack: ["Python", "Automation", "Data extraction"],
        tags: ["python", "automation"],
        featured: false,
        order: 1,
      },
      {
        title: "RAG chatbot — Swahili NLP focus",
        slug: "rag-chatbot-swahili",
        status: "planned",
        statusLabel: "In progress",
        description:
          "Retrieval-augmented generation over pgvector and LangChain, extending the existing marketplace's Postgres backbone. The architecture was one I sketched out years ago in a final-year project, before I had the tools to build it — this is that idea, revisited with Masakhane's Swahili NLP work as the research angle.",
        caseStudy:
          "I sketched this architecture during my final year of university, before I had the vocabulary or tooling to actually build it. Retrieve relevant context, then generate a grounded answer — the idea existed before the term \"RAG\" was something I'd encountered.\n\nBuilding it now, for real, on pgvector and LangChain, extending the same Postgres database from the ecommerce project. The differentiator is the corpus: instead of English demo data, I'm working with Masakhane's MasakhaNER and MasakhaNEWS datasets, which exposes retrieval failure modes that English-first tooling usually hides.",
        screenshotUrl: "",
        stack: ["pgvector", "LangChain", "FastAPI", "Masakhane"],
        tags: ["ml", "nlp", "in-progress"],
        featured: true,
        order: 2,
      },
    ],
  });

  await prisma.roadmapMeta.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      statusText:
        "48 weeks, six phases, starting August 4, 2026. Currently in prep — hardening the dev environment and locking the plan before week one.",
      startDate: new Date("2026-08-04"),
      progressPercent: 2,
    },
  });

  await prisma.roadmapPhase.deleteMany();
  await prisma.roadmapPhase.createMany({
    data: [
      { name: "Foundations", weeksLabel: "Wks 1–4", order: 0, active: true },
      { name: "Core ML & DL", weeksLabel: "Wks 5–12", order: 1, active: false },
      { name: "MLOps Core", weeksLabel: "Wks 13–20", order: 2, active: false },
      { name: "DevOps & Cloud", weeksLabel: "Wks 21–28", order: 3, active: false },
      { name: "Advanced Systems", weeksLabel: "Wks 29–36", order: 4, active: false },
      { name: "Portfolio & Career", weeksLabel: "Wks 37–48", order: 5, active: false },
    ],
  });

  await prisma.post.deleteMany();
  await prisma.post.createMany({
    data: [
      {
        title: "Why I'm building a RAG chatbot for Swahili, not English",
        slug: "rag-for-swahili",
        dateLabel: "Draft",
        excerpt:
          "Most RAG tutorials assume English embeddings and English data. Here's why building for Swahili first — with Masakhane's datasets — is both harder and more useful for me.",
        body: "Most RAG tutorials assume English embeddings and English data. Here's why building for Swahili first — with Masakhane's datasets — is both harder and more useful for me. Low-resource language NLP exposes exactly the failure modes that polished English-first tooling hides: tokenizer bias, thin embedding coverage, and retrieval that quietly degrades without any obvious error. Working through those problems with MasakhaNER and MasakhaNEWS as reference corpora is slower going, but it's the kind of differentiator that a research program like AMMI is actually built to recognize.",
        tags: ["ml", "nlp", "rag"],
        order: 0,
      },
      {
        title: "Notes from building an ML dev environment in WSL2",
        slug: "wsl2-ml-dev-environment",
        dateLabel: "Draft",
        excerpt:
          "Zsh, lazygit, fzf, ripgrep, Podman, a dedicated ml_env — and the disconnection bugs that came with all of it.",
        body: "Zsh, lazygit, fzf, ripgrep, Podman, a dedicated ml_env — and the disconnection bugs that came with all of it. Getting a WSL2 environment to a state where it disappears into the background took longer than I expected, mostly because the failures were intermittent.",
        tags: ["devops", "tooling"],
        order: 1,
      },
      {
        title: "AMMI vs. Georgia Tech OMSCS: how I'm actually deciding",
        slug: "ammi-vs-omscs",
        dateLabel: "Draft",
        excerpt:
          "One is a near-term stretch application with a real network. The other is a reliable, well-trodden fallback. Here's the honest comparison.",
        body: "One is a near-term stretch application with a real network. The other is a reliable, well-trodden fallback. AMMI offers proximity to a research network. OMSCS is the calmer bet: a known curriculum and a credential that reads well anywhere. My plan is to apply to AMMI now, while treating OMSCS as the fallback I'd genuinely be glad to have.",
        tags: ["career", "grad-school"],
        order: 2,
      },
    ],
  });

  await prisma.storyMeta.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      eyebrow: "The long version",
      title: "Everything the projects page leaves out.",
      lede: "A portfolio shows what I've built. This is more about why — the constraints I started with, the things I care about outside a terminal, and the chapter I'm in right now.",
    },
  });

  await prisma.storyChapter.deleteMany();
  await prisma.storyChapter.createMany({
    data: [
      {
        label: "i.",
        title: "Where I started",
        body: "I got my Computer Science degree from Kenyatta University. On paper, my transcript isn't remarkable — a 2.2 classification that undersells more than it reveals. I was studying on inconsistent hardware, in classes that moved faster than the resources around them could support, without the kind of early computer access that a lot of my peers elsewhere took for granted.\n\nNone of that shows up on a transcript. What does show up is a number, and numbers flatten context. Part of why this page exists is to put that context back.",
        order: 0,
      },
      {
        label: "ii.",
        title: "An idea before its time",
        body: "In my final year, I sketched out an architecture for a project that — without knowing the term for it yet — was essentially retrieval-augmented generation. I didn't have the tools, the libraries, or the vocabulary to build it properly at the time. It stayed a sketch.\n\nYears later, the tools caught up to the idea. I'm building it now — pgvector, LangChain, the whole stack — as part of my current roadmap.",
        order: 1,
      },
      {
        label: "iii.",
        title: "Outside the terminal",
        body: "I've never been a one-track person. I follow geopolitics and history closely, watch football constantly, and read about fundamental science and astronomy for the same reason I read about anything: understanding how something actually works is satisfying in a way shortcuts aren't.\n\nI also learn better on my own than in a classroom. The 48-week roadmap on the work page is that instinct, formalized.",
        order: 2,
      },
      {
        label: "iv.",
        title: "This chapter",
        body: "Right now I'm based in Nairobi, moving into an independent apartment and building a life around a fairly deliberate daily structure. I'm doing it alongside a partner, which changes the shape of a plan like this in ways that are mostly good.\n\nThere's also a financial clock running underneath it — enough runway to make this bet, not so much that it isn't real pressure.",
        order: 3,
      },
      {
        label: "v.",
        title: "Where it's going",
        body: "The near-term goal is remote ML engineering work. The longer view is a research-oriented career — AMMI first, OMSCS as the fallback — with low-resource NLP for Swahili as the thread that ties my background to work that doesn't already have a hundred people doing it.",
        order: 4,
      },
    ],
  });

  await prisma.skill.deleteMany();
  await prisma.skill.createMany({
    data: [
      { name: "TypeScript", category: "Languages", proficiency: 85, order: 0 },
      { name: "Python", category: "Languages", proficiency: 75, order: 1 },
      { name: "SQL", category: "Languages", proficiency: 70, order: 2 },
      { name: "Next.js", category: "Frameworks", proficiency: 85, order: 3 },
      { name: "tRPC", category: "Frameworks", proficiency: 75, order: 4 },
      { name: "Prisma", category: "Frameworks", proficiency: 80, order: 5 },
      { name: "PyTorch", category: "ML", proficiency: 45, order: 6 },
      { name: "LangChain", category: "ML", proficiency: 40, order: 7 },
      { name: "pgvector", category: "ML", proficiency: 35, order: 8 },
      { name: "Docker", category: "Infra & MLOps", proficiency: 55, order: 9 },
      { name: "Kubernetes", category: "Infra & MLOps", proficiency: 35, order: 10 },
      { name: "GCP", category: "Infra & MLOps", proficiency: 30, order: 11 },
    ],
  });

  await prisma.interest.deleteMany();
  await prisma.interest.createMany({
    data: [
      { label: "Geopolitics", order: 0 },
      { label: "History", order: 1 },
      { label: "Astronomy & science", order: 2 },
      { label: "Football", order: 3 },
      { label: "Consumer electronics", order: 4 },
      { label: "Self-directed learning", order: 5 },
    ],
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
