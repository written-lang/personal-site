"use client";

import { useMemo, useState } from "react";
import { trpc } from "@/trpc/client";

type Post = {
  id: string;
  slug: string;
  title: string;
  dateLabel: string;
  excerpt: string;
  body: string;
  tags: string[];
  viewCount: number;
};

export function PostList({ posts }: { posts: Post[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const recordView = trpc.posts.recordView.useMutation();

  const allTags = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return Array.from(set);
  }, [posts]);

  const filtered = activeTag ? posts.filter((p) => p.tags.includes(activeTag)) : posts;

  return (
    <div>
      {allTags.length > 0 && (
        <div className="tag-filter" role="group" aria-label="Filter writing by topic">
          <button
            className={`tag-pill${activeTag === null ? " active" : ""}`}
            onClick={() => setActiveTag(null)}
            aria-pressed={activeTag === null}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              className={`tag-pill${activeTag === tag ? " active" : ""}`}
              onClick={() => setActiveTag(tag)}
              aria-pressed={activeTag === tag}
            >
              {tag}
            </button>
          ))}
        </div>
      )}
      {filtered.length > 0 ? (
        <div className="posts">
          {filtered.map((post) => {
            const isOpen = openId === post.id;
            function toggle() {
              const opening = !isOpen;
              setOpenId(opening ? post.id : null);
              if (opening) recordView.mutate({ slug: post.slug });
            }
            return (
              <article
                key={post.id}
                className={`post${isOpen ? " open" : ""}`}
                tabIndex={0}
                role="button"
                aria-expanded={isOpen}
                onClick={toggle}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggle();
                  }
                }}
              >
                <div className="post-head">
                  <h3>{post.title}</h3>
                  {post.dateLabel.trim().toLowerCase() !== "draft" && (
                    <span className="post-date">{post.dateLabel}</span>
                  )}
                </div>
                <p className="post-excerpt">{post.excerpt}</p>
                <div className="post-full">{post.body}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                  <span className="read-toggle">{isOpen ? "Show less ←" : "Read more →"}</span>
                  <span className="view-count">{post.viewCount} views</span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="empty-state">A new note will appear here when there’s something worth sharing.</p>
      )}
    </div>
  );
}
