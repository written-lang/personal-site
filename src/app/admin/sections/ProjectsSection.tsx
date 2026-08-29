"use client";

import { useState } from "react";
import { trpc } from "@/trpc/client";
import { ImageCropper } from "@/components/ImageCropper";

const empty = {
  title: "",
  slug: "",
  status: "live" as "live" | "planned",
  statusLabel: "Shipped",
  description: "",
  caseStudy: "",
  screenshotUrl: "",
  imageUrl: "",
  imageUrls: [] as string[],
  imageAlt: "",
  videoUrl: "",
  stack: "",
  tags: "",
  featured: false,
  order: 0,
};

export function ProjectsSection() {
  const utils = trpc.useUtils();
  const { data: projects, isLoading } = trpc.projects.list.useQuery();
  const create = trpc.projects.create.useMutation({ onSuccess: () => utils.projects.list.invalidate() });
  const update = trpc.projects.update.useMutation({ onSuccess: () => utils.projects.list.invalidate() });
  const del = trpc.projects.delete.useMutation({ onSuccess: () => utils.projects.list.invalidate() });

  const [draft, setDraft] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [draggedImageIndex, setDraggedImageIndex] = useState<number | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const [fileToCrop, setFileToCrop] = useState<File | null>(null);

  function startEdit(p: any) {
    setEditingId(p.id);
    setEditDraft({ ...p, stack: p.stack.join(", "), tags: p.tags.join(", ") });
  }

  async function handleFileUpload(file: File, type: "image" | "video") {
    setUploading(true);
    setUploadProgress(0);
    setUploadError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);

    try {
      const xhr = new XMLHttpRequest();
      
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(progress);
        }
      };

      xhr.onload = async () => {
        if (xhr.status === 200) {
          const data = JSON.parse(xhr.responseText);
          if (data.url) {
            if (type === "image") {
              // First image goes to imageUrl, additional to imageUrls
              if (!draft.imageUrl) {
                setDraft({ ...draft, imageUrl: data.url });
              } else {
                setDraft({ ...draft, imageUrls: [...draft.imageUrls, data.url] });
              }
            } else {
              setDraft({ ...draft, videoUrl: data.url });
            }
          } else if (data.error) {
            setUploadError(data.error);
          }
        } else {
          setUploadError("Upload failed. Please try again.");
        }
        setUploading(false);
        setUploadProgress(0);
      };

      xhr.onerror = () => {
        setUploadError("Upload failed. Please try again.");
        setUploading(false);
        setUploadProgress(0);
      };

      xhr.open("POST", "/api/upload");
      xhr.send(formData);
    } catch (error) {
      setUploadError("Upload failed. Please try again.");
      setUploading(false);
      setUploadProgress(0);
    }
  }

  async function handleEditFileUpload(file: File, type: "image" | "video") {
    setUploading(true);
    setUploadProgress(0);
    setUploadError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);

    try {
      const xhr = new XMLHttpRequest();
      
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(progress);
        }
      };

      xhr.onload = async () => {
        if (xhr.status === 200) {
          const data = JSON.parse(xhr.responseText);
          if (data.url) {
            if (type === "image") {
              // First image goes to imageUrl, additional to imageUrls
              if (!editDraft.imageUrl) {
                setEditDraft({ ...editDraft, imageUrl: data.url });
              } else {
                setEditDraft({ ...editDraft, imageUrls: [...(editDraft.imageUrls || []), data.url] });
              }
            } else {
              setEditDraft({ ...editDraft, videoUrl: data.url });
            }
          } else if (data.error) {
            setUploadError(data.error);
          }
        } else {
          setUploadError("Upload failed. Please try again.");
        }
        setUploading(false);
        setUploadProgress(0);
      };

      xhr.onerror = () => {
        setUploadError("Upload failed. Please try again.");
        setUploading(false);
        setUploadProgress(0);
      };

      xhr.open("POST", "/api/upload");
      xhr.send(formData);
    } catch (error) {
      setUploadError("Upload failed. Please try again.");
      setUploading(false);
      setUploadProgress(0);
    }
  }

  async function handleFileDelete(url: string, isEdit: boolean = false) {
    try {
      const res = await fetch(`/api/upload?url=${encodeURIComponent(url)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        if (isEdit) {
          setEditDraft({ 
            ...editDraft, 
            imageUrl: url === editDraft.imageUrl ? "" : editDraft.imageUrl,
            videoUrl: url === editDraft.videoUrl ? "" : editDraft.videoUrl,
          });
        } else {
          setDraft({ 
            ...draft, 
            imageUrl: url === draft.imageUrl ? "" : draft.imageUrl,
            videoUrl: url === draft.videoUrl ? "" : draft.videoUrl,
          });
        }
      }
    } catch (error) {
      console.error("Delete failed:", error);
    }
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
  }

  function handleDrop(e: React.DragEvent, type: "image" | "video", isEdit: boolean = false) {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length > 0) {
      if (isEdit) {
        files.forEach((file) => handleEditFileUpload(file, type));
      } else {
        files.forEach((file) => handleFileUpload(file, type));
      }
    }
  }

  function handleImageDragStart(index: number) {
    setDraggedImageIndex(index);
  }

  function handleImageDragOver(e: React.DragEvent, index: number) {
    e.preventDefault();
    if (draggedImageIndex === null || draggedImageIndex === index) return;
    
    const newImageUrls = [...draft.imageUrls];
    const draggedUrl = newImageUrls[draggedImageIndex];
    newImageUrls.splice(draggedImageIndex, 1);
    newImageUrls.splice(index, 0, draggedUrl);
    setDraft({ ...draft, imageUrls: newImageUrls });
    setDraggedImageIndex(index);
  }

  function handleImageDragEnd() {
    setDraggedImageIndex(null);
  }

  function handleCropImage(file: File) {
    setFileToCrop(file);
    setShowCropper(true);
  }

  function handleCropComplete(croppedFile: File) {
    setShowCropper(false);
    setFileToCrop(null);
    handleFileUpload(croppedFile, "image");
  }

  function handleCropCancel() {
    setShowCropper(false);
    setFileToCrop(null);
  }

  if (isLoading) return <p className="mono">Loading…</p>;
  const projectsArray = Array.isArray(projects) ? projects : [];
  if (!Array.isArray(projects)) console.error('Projects is not an array:', projects);

  return (
    <>
      <div className="admin-card">
        <h3>Add a project</h3>
        <div className="field">
          <label>Title</label>
          <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        </div>
        <div className="field">
          <label>Slug (used in /projects/&lt;slug&gt;)</label>
          <input value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} />
        </div>
        <div className="field">
          <label>Status</label>
          <select
            value={draft.status}
            onChange={(e) => setDraft({ ...draft, status: e.target.value as "live" | "planned" })}
          >
            <option value="live">Live</option>
            <option value="planned">Planned</option>
          </select>
        </div>
        <div className="field">
          <label>Status label (e.g. &quot;Shipped&quot;, &quot;In progress&quot;)</label>
          <input value={draft.statusLabel} onChange={(e) => setDraft({ ...draft, statusLabel: e.target.value })} />
        </div>
        <div className="field">
          <label>Short description (shown on the card)</label>
          <textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
        </div>
        <div className="field">
          <label>Case study (blank line = new paragraph; shown on its own page)</label>
          <textarea style={{ minHeight: 140 }} value={draft.caseStudy} onChange={(e) => setDraft({ ...draft, caseStudy: e.target.value })} />
        </div>
        <div className="field">
          <label>Screenshot URL (optional)</label>
          <input value={draft.screenshotUrl} onChange={(e) => setDraft({ ...draft, screenshotUrl: e.target.value })} />
        </div>
        <div className="field">
          <label>Image upload</label>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, "image")}
            style={{
              border: dragOver ? "2px dashed var(--accent)" : "2px dashed #ccc",
              padding: "20px",
              textAlign: "center",
              borderRadius: "4px",
              marginBottom: "10px",
              background: dragOver ? "rgba(0,0,0,0.05)" : "transparent"
            }}
          >
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                if (files.length === 1 && files[0].type.startsWith("image/")) {
                  handleCropImage(files[0]);
                } else {
                  files.forEach((file) => handleFileUpload(file, "image"));
                }
              }}
              disabled={uploading}
              style={{ display: "block", margin: "0 auto" }}
            />
            <p style={{ fontSize: "0.85rem", color: "var(--ink-soft)", marginTop: "8px" }}>
              or drag and drop images here (multiple allowed)
            </p>
            <p style={{ fontSize: "0.75rem", color: "var(--ink-soft)", marginTop: 4 }}>
              Single image uploads will show crop option
            </p>
          </div>
          {uploading && uploadProgress > 0 && (
            <div style={{ marginTop: 8, fontSize: "0.85rem", color: "var(--ink-soft)" }}>
              Uploading... {uploadProgress}%
            </div>
          )}
          {uploadError && (
            <div style={{ marginTop: 8, fontSize: "0.85rem", color: "red" }}>{uploadError}</div>
          )}
          {draft.imageUrl && (
            <div style={{ marginTop: 10 }}>
              <img src={draft.imageUrl} alt="Preview" style={{ maxWidth: 200, borderRadius: 4 }} />
              <button
                className="btn danger"
                style={{ marginTop: 8, fontSize: "0.85rem", padding: "4px 8px" }}
                onClick={() => handleFileDelete(draft.imageUrl)}
              >
                Remove
              </button>
            </div>
          )}
          {draft.imageUrls.length > 0 && (
            <div style={{ marginTop: 10 }}>
              <p style={{ fontSize: "0.85rem", color: "var(--ink-soft)", marginBottom: 8 }}>Additional images (drag to reorder):</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {draft.imageUrls.map((url: string, index: number) => (
                  <div
                    key={index}
                    draggable
                    onDragStart={() => handleImageDragStart(index)}
                    onDragOver={(e) => handleImageDragOver(e, index)}
                    onDragEnd={handleImageDragEnd}
                    style={{
                      position: "relative",
                      cursor: "grab",
                      opacity: draggedImageIndex === index ? 0.5 : 1,
                      border: draggedImageIndex === index ? "2px dashed var(--accent)" : "1px solid #ddd",
                      borderRadius: 4
                    }}
                  >
                    <img src={url} alt={`Additional ${index + 1}`} style={{ maxWidth: 100, borderRadius: 4 }} />
                    <button
                      className="btn danger"
                      style={{
                        position: "absolute",
                        top: -8,
                        right: -8,
                        fontSize: "0.75rem",
                        padding: "2px 6px",
                        borderRadius: "50%"
                      }}
                      onClick={() => {
                        setDraft({
                          ...draft,
                          imageUrls: draft.imageUrls.filter((_: string, i: number) => i !== index)
                        });
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="field">
          <label>Image alt text (for accessibility)</label>
          <input
            value={draft.imageAlt}
            onChange={(e) => setDraft({ ...draft, imageAlt: e.target.value })}
            placeholder="Describe the image for screen readers"
          />
        </div>
        <div className="field">
          <label>Video upload</label>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, "video")}
            style={{
              border: dragOver ? "2px dashed var(--accent)" : "2px dashed #ccc",
              padding: "20px",
              textAlign: "center",
              borderRadius: "4px",
              marginBottom: "10px",
              background: dragOver ? "rgba(0,0,0,0.05)" : "transparent"
            }}
          >
            <input
              type="file"
              accept="video/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file, "video");
              }}
              disabled={uploading}
              style={{ display: "block", margin: "0 auto" }}
            />
            <p style={{ fontSize: "0.85rem", color: "var(--ink-soft)", marginTop: "8px" }}>
              or drag and drop a video here
            </p>
          </div>
          {uploading && uploadProgress > 0 && (
            <div style={{ marginTop: 8, fontSize: "0.85rem", color: "var(--ink-soft)" }}>
              Uploading... {uploadProgress}%
            </div>
          )}
          {uploadError && (
            <div style={{ marginTop: 8, fontSize: "0.85rem", color: "red" }}>{uploadError}</div>
          )}
          {draft.videoUrl && (
            <div style={{ marginTop: 10 }}>
              <video src={draft.videoUrl} controls style={{ maxWidth: 200, borderRadius: 4 }} />
              <button
                className="btn danger"
                style={{ marginTop: 8, fontSize: "0.85rem", padding: "4px 8px" }}
                onClick={() => handleFileDelete(draft.videoUrl)}
              >
                Remove
              </button>
            </div>
          )}
        </div>
        <div className="field">
          <label>Stack (comma-separated)</label>
          <input value={draft.stack} onChange={(e) => setDraft({ ...draft, stack: e.target.value })} />
        </div>
        <div className="field">
          <label>Tags (comma-separated, used for filtering — e.g. &quot;ml, web, featured-tech&quot;)</label>
          <input value={draft.tags} onChange={(e) => setDraft({ ...draft, tags: e.target.value })} />
        </div>
        <div className="field" style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <input type="checkbox" checked={draft.featured} onChange={(e) => setDraft({ ...draft, featured: e.target.checked })} />
          <label>Featured (shown first, marked with a star)</label>
        </div>
        <div className="field">
          <label>Order</label>
          <input type="number" value={draft.order} onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })} />
        </div>
        <button
          className="btn primary"
          disabled={create.isLoading || !draft.title || !draft.slug}
          onClick={() => {
            create.mutate({
              ...draft,
              stack: draft.stack.split(",").map((s) => s.trim()).filter(Boolean),
              tags: draft.tags.split(",").map((s) => s.trim()).filter(Boolean),
              imageUrl: draft.imageUrl || "",
              imageUrls: draft.imageUrls || [],
              imageAlt: draft.imageAlt || "",
              videoUrl: draft.videoUrl || "",
            });
            setDraft(empty);
          }}
        >
          {create.isLoading ? "Adding…" : "Add project"}
        </button>
        {create.error && <p className="error-text">{create.error.message}</p>}
      </div>

      <div className="item-list">
        {projectsArray.map((p) => (
          <div className="admin-card" key={p.id}>
            {editingId === p.id ? (
              <>
                <div className="field">
                  <label>Title</label>
                  <input value={editDraft.title} onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })} />
                </div>
                <div className="field">
                  <label>Slug</label>
                  <input value={editDraft.slug} onChange={(e) => setEditDraft({ ...editDraft, slug: e.target.value })} />
                </div>
                <div className="field">
                  <label>Status</label>
                  <select value={editDraft.status} onChange={(e) => setEditDraft({ ...editDraft, status: e.target.value })}>
                    <option value="live">Live</option>
                    <option value="planned">Planned</option>
                  </select>
                </div>
                <div className="field">
                  <label>Status label</label>
                  <input value={editDraft.statusLabel} onChange={(e) => setEditDraft({ ...editDraft, statusLabel: e.target.value })} />
                </div>
                <div className="field">
                  <label>Short description</label>
                  <textarea value={editDraft.description} onChange={(e) => setEditDraft({ ...editDraft, description: e.target.value })} />
                </div>
                <div className="field">
                  <label>Case study</label>
                  <textarea style={{ minHeight: 140 }} value={editDraft.caseStudy} onChange={(e) => setEditDraft({ ...editDraft, caseStudy: e.target.value })} />
                </div>
                <div className="field">
                  <label>Screenshot URL</label>
                  <input value={editDraft.screenshotUrl} onChange={(e) => setEditDraft({ ...editDraft, screenshotUrl: e.target.value })} />
                </div>
                <div className="field">
                  <label>Image upload</label>
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, "image", true)}
                    style={{
                      border: dragOver ? "2px dashed var(--accent)" : "2px dashed #ccc",
                      padding: "20px",
                      textAlign: "center",
                      borderRadius: "4px",
                      marginBottom: "10px",
                      background: dragOver ? "rgba(0,0,0,0.05)" : "transparent"
                    }}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        if (files.length === 1 && files[0].type.startsWith("image/")) {
                          handleCropImage(files[0]);
                        } else {
                          files.forEach((file) => handleEditFileUpload(file, "image"));
                        }
                      }}
                      disabled={uploading}
                      style={{ display: "block", margin: "0 auto" }}
                    />
                    <p style={{ fontSize: "0.85rem", color: "var(--ink-soft)", marginTop: "8px" }}>
                      or drag and drop images here (multiple allowed)
                    </p>
                    <p style={{ fontSize: "0.75rem", color: "var(--ink-soft)", marginTop: 4 }}>
                      Single image uploads will show crop option
                    </p>
                  </div>
                  {uploading && uploadProgress > 0 && (
                    <div style={{ marginTop: 8, fontSize: "0.85rem", color: "var(--ink-soft)" }}>
                      Uploading... {uploadProgress}%
                    </div>
                  )}
                  {uploadError && (
                    <div style={{ marginTop: 8, fontSize: "0.85rem", color: "red" }}>{uploadError}</div>
                  )}
                  {editDraft.imageUrl && (
                    <div style={{ marginTop: 10 }}>
                      <img src={editDraft.imageUrl} alt="Preview" style={{ maxWidth: 200, borderRadius: 4 }} />
                      <button
                        className="btn danger"
                        style={{ marginTop: 8, fontSize: "0.85rem", padding: "4px 8px" }}
                        onClick={() => handleFileDelete(editDraft.imageUrl, true)}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                  {editDraft.imageUrls && editDraft.imageUrls.length > 0 && (
                    <div style={{ marginTop: 10 }}>
                      <p style={{ fontSize: "0.85rem", color: "var(--ink-soft)", marginBottom: 8 }}>Additional images (drag to reorder):</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                        {editDraft.imageUrls.map((url: string, index: number) => (
                          <div
                            key={index}
                            draggable
                            onDragStart={() => handleImageDragStart(index)}
                            onDragOver={(e) => {
                              e.preventDefault();
                              if (draggedImageIndex === null || draggedImageIndex === index) return;
                              const newImageUrls = [...(editDraft.imageUrls || [])];
                              const draggedUrl = newImageUrls[draggedImageIndex];
                              newImageUrls.splice(draggedImageIndex, 1);
                              newImageUrls.splice(index, 0, draggedUrl);
                              setEditDraft({ ...editDraft, imageUrls: newImageUrls });
                              setDraggedImageIndex(index);
                            }}
                            onDragEnd={handleImageDragEnd}
                            style={{
                              position: "relative",
                              cursor: "grab",
                              opacity: draggedImageIndex === index ? 0.5 : 1,
                              border: draggedImageIndex === index ? "2px dashed var(--accent)" : "1px solid #ddd",
                              borderRadius: 4
                            }}
                          >
                            <img src={url} alt={`Additional ${index + 1}`} style={{ maxWidth: 100, borderRadius: 4 }} />
                            <button
                              className="btn danger"
                              style={{
                                position: "absolute",
                                top: -8,
                                right: -8,
                                fontSize: "0.75rem",
                                padding: "2px 6px",
                                borderRadius: "50%"
                              }}
                              onClick={() => {
                                setEditDraft({
                                  ...editDraft,
                                  imageUrls: editDraft.imageUrls.filter((_: string, i: number) => i !== index)
                                });
                              }}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="field">
                  <label>Image alt text (for accessibility)</label>
                  <input
                    value={editDraft.imageAlt || ""}
                    onChange={(e) => setEditDraft({ ...editDraft, imageAlt: e.target.value })}
                    placeholder="Describe the image for screen readers"
                  />
                </div>
                <div className="field">
                  <label>Video upload</label>
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, "video", true)}
                    style={{
                      border: dragOver ? "2px dashed var(--accent)" : "2px dashed #ccc",
                      padding: "20px",
                      textAlign: "center",
                      borderRadius: "4px",
                      marginBottom: "10px",
                      background: dragOver ? "rgba(0,0,0,0.05)" : "transparent"
                    }}
                  >
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleEditFileUpload(file, "video");
                      }}
                      disabled={uploading}
                      style={{ display: "block", margin: "0 auto" }}
                    />
                    <p style={{ fontSize: "0.85rem", color: "var(--ink-soft)", marginTop: "8px" }}>
                      or drag and drop a video here
                    </p>
                  </div>
                  {uploading && uploadProgress > 0 && (
                    <div style={{ marginTop: 8, fontSize: "0.85rem", color: "var(--ink-soft)" }}>
                      Uploading... {uploadProgress}%
                    </div>
                  )}
                  {uploadError && (
                    <div style={{ marginTop: 8, fontSize: "0.85rem", color: "red" }}>{uploadError}</div>
                  )}
                  {editDraft.videoUrl && (
                    <div style={{ marginTop: 10 }}>
                      <video src={editDraft.videoUrl} controls style={{ maxWidth: 200, borderRadius: 4 }} />
                      <button
                        className="btn danger"
                        style={{ marginTop: 8, fontSize: "0.85rem", padding: "4px 8px" }}
                        onClick={() => handleFileDelete(editDraft.videoUrl, true)}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
                <div className="field">
                  <label>Stack (comma-separated)</label>
                  <input value={editDraft.stack} onChange={(e) => setEditDraft({ ...editDraft, stack: e.target.value })} />
                </div>
                <div className="field">
                  <label>Tags (comma-separated)</label>
                  <input value={editDraft.tags} onChange={(e) => setEditDraft({ ...editDraft, tags: e.target.value })} />
                </div>
                <div className="field" style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <input type="checkbox" checked={editDraft.featured} onChange={(e) => setEditDraft({ ...editDraft, featured: e.target.checked })} />
                  <label>Featured</label>
                </div>
                <div className="field">
                  <label>Order</label>
                  <input type="number" value={editDraft.order} onChange={(e) => setEditDraft({ ...editDraft, order: Number(e.target.value) })} />
                </div>
                <div className="row-actions">
                  <button
                    className="btn primary"
                    onClick={() => {
                      update.mutate({
                        id: p.id,
                        title: editDraft.title,
                        slug: editDraft.slug,
                        status: editDraft.status,
                        statusLabel: editDraft.statusLabel,
                        description: editDraft.description,
                        caseStudy: editDraft.caseStudy,
                        screenshotUrl: editDraft.screenshotUrl,
                        imageUrl: editDraft.imageUrl || "",
                        imageUrls: editDraft.imageUrls || [],
                        imageAlt: editDraft.imageAlt || "",
                        videoUrl: editDraft.videoUrl || "",
                        stack: editDraft.stack.split(",").map((s: string) => s.trim()).filter(Boolean),
                        tags: editDraft.tags.split(",").map((s: string) => s.trim()).filter(Boolean),
                        featured: editDraft.featured,
                        order: editDraft.order,
                      });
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
                <h3>{p.title}</h3>
                <p style={{ color: "var(--ink-soft)", marginBottom: 10 }}>{p.description}</p>
                <div className="row-actions">
                  <a href={`/projects/${p.slug}`} target="_blank" className="btn ghost">
                    View case study
                  </a>
                  <button className="btn ghost" onClick={() => startEdit(p)}>
                    Edit
                  </button>
                  <button className="btn danger" onClick={() => del.mutate({ id: p.id })}>
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {showCropper && fileToCrop && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ maxWidth: 600, maxHeight: "90vh", overflow: "auto" }}>
            <ImageCropper
              imageFile={fileToCrop}
              onCrop={handleCropComplete}
              onCancel={handleCropCancel}
            />
          </div>
        </div>
      )}
    </>
  );
}
