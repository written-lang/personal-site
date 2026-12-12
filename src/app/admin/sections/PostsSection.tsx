"use client";

import { useState } from "react";
import { trpc } from "@/trpc/client";
import { ImageCropper } from "@/components/ImageCropper";

const empty = {
  title: "",
  slug: "",
  dateLabel: "Draft",
  excerpt: "",
  body: "",
  tags: "",
  published: false,
  order: 0,
  imageUrl: "",
  imageUrls: [] as string[],
  imageAlt: "",
  videoUrl: "",
};

export function PostsSection() {
  const utils = trpc.useUtils();
  const { data: posts, isLoading } = trpc.posts.list.useQuery();
  const create = trpc.posts.create.useMutation({ onSuccess: () => utils.posts.list.invalidate() });
  const update = trpc.posts.update.useMutation({ onSuccess: () => utils.posts.list.invalidate() });
  const del = trpc.posts.delete.useMutation({ onSuccess: () => utils.posts.list.invalidate() });

  const [draft, setDraft] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<{ file: File; type: "image" | "video"; progress: number; status: "pending" | "uploading" | "success" | "error"; url?: string; error?: string }[]>([]);
  const [draggedImageIndex, setDraggedImageIndex] = useState<number | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const [fileToCrop, setFileToCrop] = useState<File | null>(null);

  async function uploadSingleFile(file: File, type: "image" | "video", queueIndex: number) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);

    try {
      const xhr = new XMLHttpRequest();
      
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          setUploadQueue(prev => prev.map((item, i) => 
            i === queueIndex ? { ...item, progress, status: "uploading" } : item
          ));
        }
      };

      xhr.onload = async () => {
        if (xhr.status === 200) {
          const data = JSON.parse(xhr.responseText);
          if (data.url) {
            setUploadQueue(prev => prev.map((item, i) => 
              i === queueIndex ? { ...item, progress: 100, status: "success", url: data.url } : item
            ));
          } else if (data.error) {
            setUploadQueue(prev => prev.map((item, i) => 
              i === queueIndex ? { ...item, status: "error", error: data.error } : item
            ));
          }
        } else {
          setUploadQueue(prev => prev.map((item, i) => 
            i === queueIndex ? { ...item, status: "error", error: "Upload failed" } : item
          ));
        }
      };

      xhr.onerror = () => {
        setUploadQueue(prev => prev.map((item, i) => 
          i === queueIndex ? { ...item, status: "error", error: "Upload failed" } : item
        ));
      };

      xhr.open("POST", "/api/upload");
      xhr.send(formData);
    } catch (error) {
      setUploadQueue(prev => prev.map((item, i) => 
        i === queueIndex ? { ...item, status: "error", error: "Upload failed" } : item
      ));
    }
  }

  function handleBulkUpload(files: File[], type: "image" | "video") {
    const newQueueItems = files.map(file => ({
      file,
      type,
      progress: 0,
      status: "pending" as const
    }));
    
    setUploadQueue(prev => {
      const startIndex = prev.length;
      newQueueItems.forEach((item, index) => {
        setTimeout(() => {
          uploadSingleFile(item.file, item.type, startIndex + index);
        }, index * 100); // Stagger uploads slightly
      });
      return [...prev, ...newQueueItems];
    });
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
        handleBulkUpload(files, type);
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
    handleBulkUpload([croppedFile], "image");
  }

  function handleCropCancel() {
    setShowCropper(false);
    setFileToCrop(null);
  }

  if (isLoading) return <p className="mono">Loading…</p>;
  const postsArray = Array.isArray(posts) ? posts : [];
  if (!Array.isArray(posts)) console.error('Posts is not an array:', posts);

  return (
    <>
      <div className="admin-card">
        <h3>Add a post</h3>
        <div className="field">
          <label>Title</label>
          <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        </div>
        <div className="field">
          <label>Slug (lowercase, hyphens only)</label>
          <input value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} />
        </div>
        <div className="field">
          <label>Date label (e.g. &quot;Draft&quot;, &quot;Jul 2026&quot;)</label>
          <input value={draft.dateLabel} onChange={(e) => setDraft({ ...draft, dateLabel: e.target.value })} />
        </div>
        <div className="field">
          <label>Excerpt</label>
          <textarea value={draft.excerpt} onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })} />
        </div>
        <div className="field">
          <label>Full body</label>
          <textarea style={{ minHeight: 160 }} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
        </div>
        <div className="field">
          <label>Tags (comma-separated, used for filtering — e.g. &quot;ml, career&quot;)</label>
          <input value={draft.tags} onChange={(e) => setDraft({ ...draft, tags: e.target.value })} />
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
                handleBulkUpload(files, "image");
              }}
              disabled={uploading}
              style={{ display: "block", margin: "0 auto" }}
            />
            <p style={{ fontSize: "0.85rem", color: "var(--ink-soft)", marginTop: "8px" }}>
              or drag and drop images here (multiple allowed)
            </p>
          </div>
          {uploadQueue.length > 0 && (
            <div style={{ marginTop: 10 }}>
              <p style={{ fontSize: "0.85rem", color: "var(--ink-soft)", marginBottom: 8 }}>
                Upload queue ({uploadQueue.length} files):
              </p>
              {uploadQueue.map((item, index) => (
                <div key={index} style={{ marginBottom: 8, padding: 8, background: "#f5f5f5", borderRadius: 4 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: 4 }}>
                    <span>{item.file.name}</span>
                    <span style={{ color: item.status === "success" ? "green" : item.status === "error" ? "red" : "var(--ink-soft)" }}>
                      {item.status === "success" ? "✓ Complete" : item.status === "error" ? `✗ ${item.error}` : `${item.progress}%`}
                    </span>
                  </div>
                  {item.status === "uploading" && (
                    <div style={{ height: 4, background: "#ddd", borderRadius: 2, overflow: "hidden" }}>
                      <div style={{ height: "100%", background: "var(--accent)", width: `${item.progress}%`, transition: "width 0.2s" }} />
                    </div>
                  )}
                  {item.status === "success" && item.url && (
                    <button
                      className="btn ghost"
                      style={{ fontSize: "0.75rem", padding: "2px 6px", marginTop: 4 }}
                      onClick={() => {
                        if (item.url) {
                          if (!draft.imageUrl) {
                            setDraft({ ...draft, imageUrl: item.url });
                          } else {
                            setDraft({ ...draft, imageUrls: [...draft.imageUrls, item.url] });
                          }
                          setUploadQueue(prev => prev.filter((_, i) => i !== index));
                        }
                      }}
                    >
                      Add to post
                    </button>
                  )}
                  {item.status === "pending" && item.type === "image" && (
                    <button
                      className="btn ghost"
                      style={{ fontSize: "0.75rem", padding: "2px 6px", marginTop: 4 }}
                      onClick={() => handleCropImage(item.file)}
                    >
                      Crop
                    </button>
                  )}
                  {item.status === "error" && (
                    <button
                      className="btn ghost"
                      style={{ fontSize: "0.75rem", padding: "2px 6px", marginTop: 4 }}
                      onClick={() => {
                        setUploadQueue(prev => prev.filter((_, i) => i !== index));
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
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
        <div className="field" style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <input type="checkbox" checked={draft.published} onChange={(e) => setDraft({ ...draft, published: e.target.checked })} />
          <label>Published (visible on the site)</label>
        </div>
        <button
          className="btn primary"
          disabled={create.isLoading || !draft.title || !draft.slug}
          onClick={() => {
            create.mutate({ 
              ...draft, 
              tags: draft.tags.split(",").map((t) => t.trim()).filter(Boolean),
              imageUrl: draft.imageUrl || "",
              imageUrls: draft.imageUrls || [],
              imageAlt: draft.imageAlt || "",
              videoUrl: draft.videoUrl || "",
            });
            setDraft(empty);
          }}
        >
          {create.isLoading ? "Adding…" : "Add post"}
        </button>
        {create.error && <p className="error-text">{create.error.message}</p>}
      </div>

      <div className="item-list">
        {postsArray.map((post) => (
          <div className="admin-card" key={post.id}>
            {editingId === post.id ? (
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
                  <label>Date label</label>
                  <input value={editDraft.dateLabel} onChange={(e) => setEditDraft({ ...editDraft, dateLabel: e.target.value })} />
                </div>
                <div className="field">
                  <label>Excerpt</label>
                  <textarea value={editDraft.excerpt} onChange={(e) => setEditDraft({ ...editDraft, excerpt: e.target.value })} />
                </div>
                <div className="field">
                  <label>Full body</label>
                  <textarea style={{ minHeight: 160 }} value={editDraft.body} onChange={(e) => setEditDraft({ ...editDraft, body: e.target.value })} />
                </div>
                <div className="field">
                  <label>Tags (comma-separated)</label>
                  <input value={editDraft.tags} onChange={(e) => setEditDraft({ ...editDraft, tags: e.target.value })} />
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
                        files.forEach((file) => handleEditFileUpload(file, "image"));
                      }}
                      disabled={uploading}
                      style={{ display: "block", margin: "0 auto" }}
                    />
                    <p style={{ fontSize: "0.85rem", color: "var(--ink-soft)", marginTop: "8px" }}>
                      or drag and drop images here (multiple allowed)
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
                <div className="field" style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <input type="checkbox" checked={editDraft.published} onChange={(e) => setEditDraft({ ...editDraft, published: e.target.checked })} />
                  <label>Published</label>
                </div>
                <p className="mono" style={{ fontSize: "0.75rem", color: "var(--ink-soft)" }}>
                  {post.viewCount} views so far
                </p>
                <div className="row-actions">
                  <button
                    className="btn primary"
                    onClick={() => {
                      update.mutate({
                        id: post.id,
                        ...editDraft,
                        tags: editDraft.tags.split(",").map((t: string) => t.trim()).filter(Boolean),
                        order: post.order,
                        imageUrl: editDraft.imageUrl || "",
                        imageUrls: editDraft.imageUrls || [],
                        imageAlt: editDraft.imageAlt || "",
                        videoUrl: editDraft.videoUrl || "",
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
                <h3>
                  {post.title}{" "}
                  {!post.published && (
                    <span className="mono" style={{ fontSize: "0.75rem", color: "var(--ink-soft)" }}>
                      (unpublished)
                    </span>
                  )}
                </h3>
                <p style={{ color: "var(--ink-soft)", marginBottom: 10 }}>{post.excerpt}</p>
                <div className="row-actions">
                  <a href={`/preview/${post.slug}`} target="_blank" className="btn ghost">
                    Preview
                  </a>
                  <button
                    className="btn ghost"
                    onClick={() => {
                      setEditingId(post.id);
                      setEditDraft({ ...post, tags: post.tags.join(", ") });
                    }}
                  >
                    Edit
                  </button>
                  <button className="btn danger" onClick={() => del.mutate({ id: post.id })}>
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
