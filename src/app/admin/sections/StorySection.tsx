"use client";

import { useEffect, useState } from "react";
import { trpc } from "@/trpc/client";

const emptyChapter = { label: "", title: "", body: "", order: 0 };

export function StorySection() {
  const utils = trpc.useUtils();
  const { data: meta, isLoading: metaLoading } = trpc.story.getMeta.useQuery();
  const { data: chapters, isLoading: chaptersLoading } = trpc.story.listChapters.useQuery();
  const { data: interests } = trpc.story.listInterests.useQuery();

  const updateMeta = trpc.story.updateMeta.useMutation({ onSuccess: () => utils.story.getMeta.invalidate() });
  const createChapter = trpc.story.createChapter.useMutation({ onSuccess: () => utils.story.listChapters.invalidate() });
  const updateChapter = trpc.story.updateChapter.useMutation({ onSuccess: () => utils.story.listChapters.invalidate() });
  const deleteChapter = trpc.story.deleteChapter.useMutation({ onSuccess: () => utils.story.listChapters.invalidate() });
  const createInterest = trpc.story.createInterest.useMutation({ onSuccess: () => utils.story.listInterests.invalidate() });
  const deleteInterest = trpc.story.deleteInterest.useMutation({ onSuccess: () => utils.story.listInterests.invalidate() });

  const [metaForm, setMetaForm] = useState<any>(null);
  const [draft, setDraft] = useState(emptyChapter);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<any>(null);
  const [newInterest, setNewInterest] = useState("");

  useEffect(() => {
    if (meta) setMetaForm(meta);
  }, [meta]);

  if (metaLoading || chaptersLoading || !metaForm) return <p className="mono">Loading…</p>;
  const chaptersArray = Array.isArray(chapters) ? chapters : [];
  const interestsArray = Array.isArray(interests) ? interests : [];
  if (!Array.isArray(chapters)) console.error('Chapters is not an array:', chapters);
  if (!Array.isArray(interests)) console.error('Interests is not an array:', interests);

  return (
    <>
      <div className="admin-card">
        <h3>Story intro</h3>
        <div className="field">
          <label>Eyebrow</label>
          <input value={metaForm.eyebrow} onChange={(e) => setMetaForm({ ...metaForm, eyebrow: e.target.value })} />
        </div>
        <div className="field">
          <label>Title</label>
          <input value={metaForm.title} onChange={(e) => setMetaForm({ ...metaForm, title: e.target.value })} />
        </div>
        <div className="field">
          <label>Lede</label>
          <textarea value={metaForm.lede} onChange={(e) => setMetaForm({ ...metaForm, lede: e.target.value })} />
        </div>
        <button
          className="btn primary"
          onClick={() => updateMeta.mutate({ eyebrow: metaForm.eyebrow, title: metaForm.title, lede: metaForm.lede })}
        >
          {updateMeta.isLoading ? "Saving…" : "Save intro"}
        </button>
      </div>

      <div className="admin-card">
        <h3>Add a chapter</h3>
        <div className="field">
          <label>Label (e.g. &quot;vi.&quot;)</label>
          <input value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} />
        </div>
        <div className="field">
          <label>Title</label>
          <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        </div>
        <div className="field">
          <label>Body (blank line = new paragraph)</label>
          <textarea style={{ minHeight: 140 }} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
        </div>
        <div className="field">
          <label>Order</label>
          <input type="number" value={draft.order} onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })} />
        </div>
        <button
          className="btn primary"
          disabled={!draft.title}
          onClick={() => {
            createChapter.mutate(draft);
            setDraft(emptyChapter);
          }}
        >
          Add chapter
        </button>
      </div>

      <div className="item-list">
        {chaptersArray.map((chapter) => (
          <div className="admin-card" key={chapter.id}>
            {editingId === chapter.id ? (
              <>
                <div className="field">
                  <label>Label</label>
                  <input value={editDraft.label} onChange={(e) => setEditDraft({ ...editDraft, label: e.target.value })} />
                </div>
                <div className="field">
                  <label>Title</label>
                  <input value={editDraft.title} onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })} />
                </div>
                <div className="field">
                  <label>Body</label>
                  <textarea style={{ minHeight: 140 }} value={editDraft.body} onChange={(e) => setEditDraft({ ...editDraft, body: e.target.value })} />
                </div>
                <div className="field">
                  <label>Order</label>
                  <input type="number" value={editDraft.order} onChange={(e) => setEditDraft({ ...editDraft, order: Number(e.target.value) })} />
                </div>
                <div className="row-actions">
                  <button
                    className="btn primary"
                    onClick={() => {
                      updateChapter.mutate({ id: chapter.id, ...editDraft });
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
                  <span className="mono" style={{ color: "var(--ink-soft)", marginRight: 8 }}>{chapter.label}</span>
                  {chapter.title}
                </h3>
                <div className="row-actions">
                  <button
                    className="btn ghost"
                    onClick={() => {
                      setEditingId(chapter.id);
                      setEditDraft(chapter);
                    }}
                  >
                    Edit
                  </button>
                  <button className="btn danger" onClick={() => deleteChapter.mutate({ id: chapter.id })}>
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="admin-card">
        <h3>Interest tags</h3>
        <div className="interest-tags" style={{ marginBottom: 16 }}>
          {interestsArray.map((i) => (
            <span key={i.id} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {i.label}
              <button
                onClick={() => deleteInterest.mutate({ id: i.id })}
                style={{ border: "none", background: "none", cursor: "pointer", color: "var(--indigo)" }}
                aria-label={`Remove ${i.label}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="field">
          <label>Add a tag</label>
          <input value={newInterest} onChange={(e) => setNewInterest(e.target.value)} />
        </div>
        <button
          className="btn primary"
          disabled={!newInterest}
          onClick={() => {
            createInterest.mutate({ label: newInterest, order: interests?.length ?? 0 });
            setNewInterest("");
          }}
        >
          Add tag
        </button>
      </div>
    </>
  );
}
