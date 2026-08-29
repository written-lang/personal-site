"use client";

import { useEffect, useMemo, useState } from "react";

type Item = { label: string; sublabel?: string; href: string; group: string };

export function CommandPalette({ items }: { items: Item[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const isMod = e.metaKey || e.ctrlKey;
      if (isMod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.sublabel?.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  if (!open) {
    return (
      <button
        className="theme-toggle"
        style={{ width: "auto", padding: "0 12px", fontFamily: "IBM Plex Mono, monospace", fontSize: "0.75rem" }}
        onClick={() => setOpen(true)}
        aria-label="Open command palette"
      >
        ⌘K
      </button>
    );
  }

  return (
    <div
      onClick={() => setOpen(false)}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.4)",
        zIndex: 100,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: "12vh",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--bg-raised)",
          border: "1px solid var(--line)",
          borderRadius: 10,
          width: "min(90vw, 480px)",
          maxHeight: "60vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
        }}
      >
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Jump to a section, project, or post…"
          style={{
            border: "none",
            borderBottom: "1px solid var(--line)",
            padding: "14px 16px",
            fontSize: "0.95rem",
            background: "transparent",
            color: "var(--ink)",
            outline: "none",
          }}
        />
        <div style={{ overflowY: "auto" }}>
          {filtered.length === 0 && (
            <p className="mono" style={{ padding: 16, color: "var(--ink-soft)", fontSize: "0.85rem" }}>
              No matches.
            </p>
          )}
          {filtered.map((item) => (
            <a
              key={item.href + item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 16px",
                textDecoration: "none",
                color: "var(--ink)",
                fontSize: "0.9rem",
                borderBottom: "1px solid var(--line)",
              }}
            >
              <span>{item.label}</span>
              <span className="mono" style={{ fontSize: "0.72rem", color: "var(--ink-soft)" }}>
                {item.group}
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
