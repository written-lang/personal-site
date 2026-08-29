"use client";

import { useState } from "react";
import { trpc } from "@/trpc/client";

const empty = { name: "", category: "", proficiency: 50, order: 0 };

export function SkillsSection() {
  const utils = trpc.useUtils();
  const { data: skills, isLoading } = trpc.skills.list.useQuery();
  const create = trpc.skills.create.useMutation({ onSuccess: () => utils.skills.list.invalidate() });
  const update = trpc.skills.update.useMutation({ onSuccess: () => utils.skills.list.invalidate() });
  const del = trpc.skills.delete.useMutation({ onSuccess: () => utils.skills.list.invalidate() });

  const [draft, setDraft] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<any>(null);

  if (isLoading) return <p className="mono">Loading…</p>;
  const skillsArray = Array.isArray(skills) ? skills : [];
  if (!Array.isArray(skills)) console.error('Skills is not an array:', skills);

  return (
    <>
      <div className="admin-card">
        <h3>Add a skill</h3>
        <p style={{ color: "var(--ink-soft)", fontSize: "0.85rem", marginBottom: 14 }}>
          Shown as a bar under its category in the &quot;Tech radar&quot; section. Proficiency is your own
          honest estimate, not a certification — 0–100.
        </p>
        <div className="field">
          <label>Name</label>
          <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        </div>
        <div className="field">
          <label>Category (e.g. &quot;Languages&quot;, &quot;ML&quot;, &quot;Infra &amp; MLOps&quot;)</label>
          <input value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} />
        </div>
        <div className="field">
          <label>Proficiency (0–100)</label>
          <input
            type="number"
            min={0}
            max={100}
            value={draft.proficiency}
            onChange={(e) => setDraft({ ...draft, proficiency: Number(e.target.value) })}
          />
        </div>
        <div className="field">
          <label>Order within category</label>
          <input type="number" value={draft.order} onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })} />
        </div>
        <button
          className="btn primary"
          disabled={!draft.name || !draft.category}
          onClick={() => {
            create.mutate(draft);
            setDraft(empty);
          }}
        >
          Add skill
        </button>
      </div>

      <div className="item-list">
        {skillsArray.map((skill) => (
          <div className="admin-card" key={skill.id}>
            {editingId === skill.id ? (
              <>
                <div className="field">
                  <label>Name</label>
                  <input value={editDraft.name} onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })} />
                </div>
                <div className="field">
                  <label>Category</label>
                  <input value={editDraft.category} onChange={(e) => setEditDraft({ ...editDraft, category: e.target.value })} />
                </div>
                <div className="field">
                  <label>Proficiency</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={editDraft.proficiency}
                    onChange={(e) => setEditDraft({ ...editDraft, proficiency: Number(e.target.value) })}
                  />
                </div>
                <div className="row-actions">
                  <button
                    className="btn primary"
                    onClick={() => {
                      update.mutate({ id: skill.id, ...editDraft });
                      setEditingId(null);
                    }}
                  >
                    Save
                  </button>
                  <button className="btn ghost" onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3>
                  {skill.name}{" "}
                  <span className="mono" style={{ fontSize: "0.75rem", color: "var(--ink-soft)" }}>
                    {skill.category} · {skill.proficiency}%
                  </span>
                </h3>
                <div className="row-actions">
                  <button
                    className="btn ghost"
                    onClick={() => {
                      setEditingId(skill.id);
                      setEditDraft(skill);
                    }}
                  >
                    Edit
                  </button>
                  <button className="btn danger" onClick={() => del.mutate({ id: skill.id })}>
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
