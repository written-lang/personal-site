"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { ProfileSection } from "./sections/ProfileSection";
import { ProjectsSection } from "./sections/ProjectsSection";
import { RoadmapSection } from "./sections/RoadmapSection";
import { PostsSection } from "./sections/PostsSection";
import { StorySection } from "./sections/StorySection";
import { SkillsSection } from "./sections/SkillsSection";
import { FileManagerSection } from "./sections/FileManagerSection";
import { PersonalItemsSection } from "./sections/PersonalItemsSection";

const TABS = [
  { id: "profile", label: "Hero & contact" },
  { id: "projects", label: "Projects" },
  { id: "roadmap", label: "Roadmap" },
  { id: "posts", label: "Blog posts" },
  { id: "story", label: "Story page" },
  { id: "personal", label: "Books, media & memories" },
  { id: "skills", label: "Tech radar" },
  { id: "files", label: "File manager" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function AdminPage() {
  const [tab, setTab] = useState<TabId>("profile");

  return (
    <div className="admin-shell wrap" style={{ paddingTop: 40, paddingBottom: 80 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 }}>
        <div>
          <h1 style={{ fontSize: "1.6rem" }}>Site admin</h1>
          <p className="mono" style={{ color: "var(--ink-soft)", fontSize: "0.85rem", marginTop: 4 }}>
            Changes save straight to the database and appear on the live site immediately.
          </p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <a href="/" className="btn ghost">
            View site
          </a>
          <a href="/api/admin/export" className="btn ghost">
            Export data
          </a>
          <button className="btn ghost" onClick={() => signOut({ callbackUrl: "/admin/login" })}>
            Sign out
          </button>
        </div>
      </div>

      <div className="admin-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`admin-tab${tab === t.id ? " active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "profile" && <ProfileSection />}
      {tab === "projects" && <ProjectsSection />}
      {tab === "roadmap" && <RoadmapSection />}
      {tab === "posts" && <PostsSection />}
      {tab === "story" && <StorySection />}
      {tab === "personal" && <PersonalItemsSection />}
      {tab === "skills" && <SkillsSection />}
      {tab === "files" && <FileManagerSection />}
    </div>
  );
}
