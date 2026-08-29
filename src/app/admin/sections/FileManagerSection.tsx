"use client";

import { useState, useEffect } from "react";
import { trpc } from "@/trpc/client";

interface FileInfo {
  url: string;
  name: string;
  size: number;
  type: "image" | "video" | "unknown";
  createdAt: Date;
  usage?: { type: "post" | "project"; id: string; title: string }[];
  folder?: string;
  metadata?: {
    dimensions?: string;
    duration?: string;
    format?: string;
  };
}

export function FileManagerSection() {
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFolder, setSelectedFolder] = useState("");
  const [newFolderName, setNewFolderName] = useState("");
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const fetchFiles = async () => {
    setLoading(true);
    setError(null);
    try {
      const type = filter === "all" ? undefined : filter;
      const folderParam = selectedFolder ? `&folder=${encodeURIComponent(selectedFolder)}` : "";
      const res = await fetch(`/api/upload?type=${type || ""}${folderParam}`);
      const data = await res.json();
      if (data.files) {
        setFiles(data.files);
      } else if (data.error) {
        setError(data.error);
      }
    } catch (err) {
      setError("Failed to load files");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [filter, selectedFolder]);

  const handleDelete = async (url: string) => {
    if (!confirm("Are you sure you want to delete this file?")) return;
    
    try {
      const res = await fetch(`/api/upload?url=${encodeURIComponent(url)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setFiles(files.filter((f) => f.url !== url));
      } else {
        setError("Failed to delete file");
      }
    } catch (err) {
      setError("Failed to delete file");
    }
  };

  const handleCopyUrl = (url: string) => {
    const fullUrl = `${window.location.origin}${url}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="admin-card">
      <h3>File Manager</h3>
      
      <div style={{ marginBottom: 20, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <label style={{ fontSize: "0.9rem" }}>Filter:</label>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as "all" | "image" | "video")}
          style={{ padding: "6px 12px", borderRadius: 4 }}
        >
          <option value="all">All Files</option>
          <option value="image">Images</option>
          <option value="video">Videos</option>
        </select>
        <label style={{ fontSize: "0.9rem", marginLeft: 10 }}>Folder:</label>
        <select
          value={selectedFolder}
          onChange={(e) => setSelectedFolder(e.target.value)}
          style={{ padding: "6px 12px", borderRadius: 4 }}
        >
          <option value="">Root</option>
          <option value="projects">Projects</option>
          <option value="blog">Blog</option>
          <option value="assets">Assets</option>
        </select>
        <button
          className="btn ghost"
          onClick={() => setShowNewFolder(!showNewFolder)}
          style={{ fontSize: "0.85rem", padding: "6px 12px" }}
        >
          + New Folder
        </button>
        {showNewFolder && (
          <>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name..."
              style={{ padding: "6px 12px", borderRadius: 4, minWidth: 150 }}
            />
            <button
              className="btn primary"
              onClick={() => {
                if (newFolderName.trim()) {
                  setSelectedFolder(newFolderName.trim());
                  setNewFolderName("");
                  setShowNewFolder(false);
                }
              }}
              style={{ fontSize: "0.85rem", padding: "6px 12px" }}
            >
              Create
            </button>
          </>
        )}
        <label style={{ fontSize: "0.9rem", marginLeft: 10 }}>Search:</label>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by filename..."
          style={{ padding: "6px 12px", borderRadius: 4, minWidth: 200 }}
        />
        <button
          className="btn ghost"
          onClick={fetchFiles}
          style={{ marginLeft: "auto", fontSize: "0.85rem", padding: "6px 12px" }}
        >
          Refresh
        </button>
      </div>

      {loading && <p className="mono">Loading files…</p>}
      
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && files.length === 0 && (
        <p className="mono" style={{ color: "var(--ink-soft)" }}>
          No files found. Upload files in the Posts or Projects sections.
        </p>
      )}

      {!loading && !error && files.length > 0 && (
        <>
          {searchQuery && (
            <p className="mono" style={{ color: "var(--ink-soft)", marginBottom: 10 }}>
              Showing {files.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase())).length} of {files.length} files
            </p>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
            {files
              .filter(file => file.name.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((file) => (
            <div
              key={file.url}
              style={{
                border: "1px solid #ddd",
                borderRadius: 8,
                padding: 12,
                background: "#fff",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: 120,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "#f5f5f5",
                  borderRadius: 4,
                  marginBottom: 10,
                  overflow: "hidden",
                }}
              >
                {file.type === "image" ? (
                  <img
                    src={file.url}
                    alt={file.name}
                    style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                  />
                ) : file.type === "video" ? (
                  <video
                    src={file.url}
                    style={{ maxWidth: "100%", maxHeight: "100%" }}
                    controls
                  />
                ) : (
                  <span className="mono" style={{ fontSize: "0.85rem" }}>
                    Unknown type
                  </span>
                )}
              </div>

              <div style={{ fontSize: "0.85rem", marginBottom: 4 }}>
                <strong>{file.name}</strong>
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--ink-soft)", marginBottom: 8 }}>
                {formatFileSize(file.size)} • {formatDate(file.createdAt)}
              </div>

              {file.metadata && (
                <div style={{ fontSize: "0.75rem", color: "var(--ink-soft)", marginBottom: 8 }}>
                  {file.metadata.dimensions && (
                    <div>Dimensions: {file.metadata.dimensions}</div>
                  )}
                  {file.metadata.duration && (
                    <div>Duration: {file.metadata.duration}</div>
                  )}
                  {file.metadata.format && (
                    <div>Format: {file.metadata.format}</div>
                  )}
                </div>
              )}

              {file.usage && file.usage.length > 0 && (
                <div style={{ fontSize: "0.75rem", color: "var(--ink-soft)", marginBottom: 8 }}>
                  <strong>Used in:</strong>
                  <ul style={{ margin: "4px 0 0 16px, padding: 0" }}>
                    {file.usage.map((usage, i) => (
                      <li key={i} style={{ marginBottom: 2 }}>
                        {usage.type === "post" ? "Post" : "Project"}: {usage.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {file.usage && file.usage.length === 0 && (
                <div style={{ fontSize: "0.75rem", color: "#999", marginBottom: 8, fontStyle: "italic" }}>
                  Not used in any content
                </div>
              )}

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  className="btn ghost"
                  onClick={() => handleCopyUrl(file.url)}
                  style={{ fontSize: "0.75rem", padding: "4px 8px", flex: 1 }}
                >
                  {copiedUrl === file.url ? "Copied!" : "Copy URL"}
                </button>
                <button
                  className="btn danger"
                  onClick={() => handleDelete(file.url)}
                  style={{ fontSize: "0.75rem", padding: "4px 8px" }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
        </>
      )}
    </div>
  );
}
