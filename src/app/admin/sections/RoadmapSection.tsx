"use client";

import { useEffect, useState } from "react";
import { trpc } from "@/trpc/client";

const emptyPhase = { name: "", weeksLabel: "", order: 0, active: false };

export function RoadmapSection() {
  const utils = trpc.useUtils();
  const { data: meta, isLoading: metaLoading } = trpc.roadmap.getMeta.useQuery();
  const { data: phases, isLoading: phasesLoading } = trpc.roadmap.listPhases.useQuery();
  const updateMeta = trpc.roadmap.updateMeta.useMutation({ onSuccess: () => utils.roadmap.getMeta.invalidate() });
  const createPhase = trpc.roadmap.createPhase.useMutation({ onSuccess: () => utils.roadmap.listPhases.invalidate() });
  const updatePhase = trpc.roadmap.updatePhase.useMutation({ onSuccess: () => utils.roadmap.listPhases.invalidate() });
  const deletePhase = trpc.roadmap.deletePhase.useMutation({ onSuccess: () => utils.roadmap.listPhases.invalidate() });

  const [metaForm, setMetaForm] = useState<any>(null);
  const [draft, setDraft] = useState(emptyPhase);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<any>(null);

  useEffect(() => {
    if (meta) {
      setMetaForm({
        statusText: meta.statusText,
        startDate: meta.startDate ? new Date(meta.startDate).toISOString().slice(0, 10) : "",
        progressPercent: meta.progressPercent,
      });
    }
  }, [meta]);

  if (metaLoading || phasesLoading || !metaForm) return <p className="mono">Loading…</p>;
  const phasesArray = Array.isArray(phases) ? phases : [];
  if (!Array.isArray(phases)) console.error('Phases is not an array:', phases);

  return (
    <>
      <div className="admin-card">
        <h3>Roadmap status</h3>
        <div className="field">
          <label>Status text</label>
          <textarea value={metaForm.statusText} onChange={(e) => setMetaForm({ ...metaForm, statusText: e.target.value })} />
        </div>
        <div className="field">
          <label>Start date</label>
          <input type="date" value={metaForm.startDate} onChange={(e) => setMetaForm({ ...metaForm, startDate: e.target.value })} />
        </div>
        <div className="field">
          <label>Progress (%)</label>
          <input
            type="number"
            min={0}
            max={100}
            value={metaForm.progressPercent}
            onChange={(e) => setMetaForm({ ...metaForm, progressPercent: Number(e.target.value) })}
          />
        </div>
        <button
          className="btn primary"
          onClick={() =>
            updateMeta.mutate({
              statusText: metaForm.statusText,
              startDate: metaForm.startDate || null,
              progressPercent: metaForm.progressPercent,
            })
          }
        >
          {updateMeta.isLoading ? "Saving…" : "Save status"}
        </button>
      </div>

      <div className="admin-card">
        <h3>Add a phase</h3>
        <div className="field">
          <label>Name</label>
          <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        </div>
        <div className="field">
          <label>Weeks label (e.g. &quot;Wks 1–4&quot;)</label>
          <input value={draft.weeksLabel} onChange={(e) => setDraft({ ...draft, weeksLabel: e.target.value })} />
        </div>
        <div className="field">
          <label>Order</label>
          <input type="number" value={draft.order} onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })} />
        </div>
        <div className="field" style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />
          <label>Currently active phase</label>
        </div>
        <button
          className="btn primary"
          disabled={!draft.name}
          onClick={() => {
            createPhase.mutate(draft);
            setDraft(emptyPhase);
          }}
        >
          Add phase
        </button>
      </div>

      <div className="item-list">
        {phasesArray.map((phase) => (
          <div className="admin-card" key={phase.id}>
            {editingId === phase.id ? (
              <>
                <div className="field">
                  <label>Name</label>
                  <input value={editDraft.name} onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })} />
                </div>
                <div className="field">
                  <label>Weeks label</label>
                  <input value={editDraft.weeksLabel} onChange={(e) => setEditDraft({ ...editDraft, weeksLabel: e.target.value })} />
                </div>
                <div className="field">
                  <label>Order</label>
                  <input type="number" value={editDraft.order} onChange={(e) => setEditDraft({ ...editDraft, order: Number(e.target.value) })} />
                </div>
                <div className="field" style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <input type="checkbox" checked={editDraft.active} onChange={(e) => setEditDraft({ ...editDraft, active: e.target.checked })} />
                  <label>Active</label>
                </div>
                <div className="row-actions">
                  <button
                    className="btn primary"
                    onClick={() => {
                      updatePhase.mutate({ id: phase.id, ...editDraft });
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
                  {phase.name} <span className="mono" style={{ fontSize: "0.8rem", color: "var(--ink-soft)" }}>{phase.weeksLabel}</span>
                </h3>
                <div className="row-actions">
                  <button
                    className="btn ghost"
                    onClick={() => {
                      setEditingId(phase.id);
                      setEditDraft(phase);
                    }}
                  >
                    Edit
                  </button>
                  <button className="btn danger" onClick={() => deletePhase.mutate({ id: phase.id })}>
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
