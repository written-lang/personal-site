"use client";

import { useState } from "react";
import { trpc } from "@/trpc/client";
import {
  PERSONAL_ITEM_CATEGORIES,
  type PersonalItemCategory,
} from "@/lib/personalItems";

type PersonalItemDraft = {
  category: PersonalItemCategory;
  title: string;
  detail: string;
  description: string;
  imageUrl: string;
  href: string;
  published: boolean;
  order: number;
};

const emptyDraft: PersonalItemDraft = {
  category: "books",
  title: "",
  detail: "",
  description: "",
  imageUrl: "",
  href: "",
  published: true,
  order: 0,
};

function ItemFields({
  draft,
  onChange,
}: {
  draft: PersonalItemDraft;
  onChange: <K extends keyof PersonalItemDraft>(key: K, value: PersonalItemDraft[K]) => void;
}) {
  return (
    <>
      <div className="field">
        <label>Category</label>
        <select
          value={draft.category}
          onChange={(event) =>
            onChange(
              "category",
              PERSONAL_ITEM_CATEGORIES.find((category) => category.value === event.target.value)?.value ?? "other",
            )
          }
        >
          {PERSONAL_ITEM_CATEGORIES.map((category) => (
            <option key={category.value} value={category.value}>{category.label}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>Title</label>
        <input value={draft.title} onChange={(event) => onChange("title", event.target.value)} />
      </div>
      <div className="field">
        <label>Author, artist, place, or date (optional)</label>
        <input value={draft.detail} onChange={(event) => onChange("detail", event.target.value)} />
      </div>
      <div className="field">
        <label>Note or memory (optional)</label>
        <textarea value={draft.description} onChange={(event) => onChange("description", event.target.value)} />
      </div>
      <div className="field">
        <label>Image URL or public path (optional)</label>
        <input value={draft.imageUrl} onChange={(event) => onChange("imageUrl", event.target.value)} />
      </div>
      <div className="field">
        <label>Link (optional)</label>
        <input value={draft.href} onChange={(event) => onChange("href", event.target.value)} />
      </div>
      <div className="field">
        <label>Display order</label>
        <input
          type="number"
          value={draft.order}
          onChange={(event) => onChange("order", Number(event.target.value) || 0)}
        />
      </div>
      <label className="personal-item-publish">
        <input
          type="checkbox"
          checked={draft.published}
          onChange={(event) => onChange("published", event.target.checked)}
        />
        Show this on the public site
      </label>
    </>
  );
}

export function PersonalItemsSection() {
  const utils = trpc.useUtils();
  const { data: items, isLoading, error: listError } = trpc.personalItems.list.useQuery();
  const [draft, setDraft] = useState(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<PersonalItemDraft | null>(null);
  const refresh = () => void utils.personalItems.list.invalidate();

  const create = trpc.personalItems.create.useMutation({
    onSuccess: () => {
      refresh();
      setDraft(emptyDraft);
    },
  });
  const update = trpc.personalItems.update.useMutation({
    onSuccess: () => {
      refresh();
      setEditingId(null);
      setEditDraft(null);
    },
  });
  const remove = trpc.personalItems.delete.useMutation({ onSuccess: refresh });

  if (isLoading) return <p className="mono">Loading personal items…</p>;

  const itemsArray = Array.isArray(items) ? items : [];
  const mutationError = create.error ?? update.error ?? remove.error;

  function updateDraft<K extends keyof PersonalItemDraft>(
    key: K,
    value: PersonalItemDraft[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function updateEditDraft<K extends keyof PersonalItemDraft>(
    key: K,
    value: PersonalItemDraft[K],
  ) {
    setEditDraft((current) => current && { ...current, [key]: value });
  }

  return (
    <>
      <div className="admin-card">
        <h3>Add a personal item</h3>
        <p className="personal-items-help">
          Curate books, films, music, places, and memories. Published items appear on the site; hidden items stay in admin.
        </p>
        <ItemFields draft={draft} onChange={updateDraft} />
        <button
          className="btn primary"
          disabled={!draft.title.trim() || create.isLoading}
          onClick={() => create.mutate(draft)}
        >
          {create.isLoading ? "Adding…" : "Add item"}
        </button>
      </div>

      {listError && <p className="error-text" role="alert">{listError.message}</p>}
      {mutationError && <p className="error-text" role="alert">{mutationError.message}</p>}

      <div className="item-list">
        {itemsArray.map((item) => {
          const categoryLabel = PERSONAL_ITEM_CATEGORIES.find(
            (category) => category.value === item.category,
          )?.label ?? "Other";

          return (
            <div className="admin-card" key={item.id}>
              {editingId === item.id && editDraft ? (
                <>
                  <ItemFields draft={editDraft} onChange={updateEditDraft} />
                  <div className="row-actions">
                    <button
                      className="btn primary"
                      disabled={update.isLoading || !editDraft.title.trim()}
                      onClick={() => update.mutate({ id: item.id, ...editDraft })}
                    >
                      Save
                    </button>
                    <button
                      className="btn ghost"
                      onClick={() => {
                        setEditingId(null);
                        setEditDraft(null);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h3>{item.title}</h3>
                  <p className="mono personal-item-meta">
                    {categoryLabel}{item.detail ? ` · ${item.detail}` : ""} · {item.published ? "Public" : "Hidden"}
                  </p>
                  {item.description && <p className="personal-item-description">{item.description}</p>}
                  <div className="row-actions">
                    <button
                      className="btn ghost"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditDraft({
                          category: PERSONAL_ITEM_CATEGORIES.find(
                            (category) => category.value === item.category,
                          )?.value ?? "other",
                          title: item.title,
                          detail: item.detail,
                          description: item.description,
                          imageUrl: item.imageUrl,
                          href: item.href,
                          published: item.published,
                          order: item.order,
                        });
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="btn danger"
                      disabled={remove.isLoading}
                      onClick={() => remove.mutate({ id: item.id })}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
