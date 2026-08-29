import { router } from "@/server/trpc";
import { profileRouter } from "./profile";
import { projectsRouter } from "./projects";
import { roadmapRouter } from "./roadmap";
import { postsRouter } from "./posts";
import { storyRouter } from "./story";
import { contactRouter } from "./contact";
import { skillsRouter } from "./skills";

export const appRouter = router({
  profile: profileRouter,
  projects: projectsRouter,
  roadmap: roadmapRouter,
  posts: postsRouter,
  story: storyRouter,
  contact: contactRouter,
  skills: skillsRouter,
});

export type AppRouter = typeof appRouter;
