import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir, unlink, readdir, stat, readFile } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";
import { prisma } from "@/server/db";
import { createHash } from "crypto";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB

// Calculate file hash for duplicate detection
async function calculateFileHash(buffer: Buffer): Promise<string> {
  return createHash("sha256").update(buffer).digest("hex");
}

// Check for duplicate files by hash
async function findDuplicateFile(hash: string, type: string): Promise<string | null> {
  const dirPath = join(process.cwd(), "public", "uploads", type);
  if (!existsSync(dirPath)) return null;

  const entries = await readdir(dirPath);
  for (const entry of entries) {
    const filePath = join(dirPath, entry);
    try {
      const fileBuffer = await readFile(filePath);
      const fileHash = await calculateFileHash(fileBuffer);
      if (fileHash === hash) {
        return `/uploads/${type}/${entry}`;
      }
    } catch (error) {
      // Skip files that can't be read
      continue;
    }
  }
  return null;
}

// Helper to get file info with metadata提取
async function getFileInfo(filePath: string, relativePath: string) {
  const stats = await stat(filePath);
  const isImage = relativePath.startsWith("/uploads/image/");
  const isVideo = relativePath.startsWith("/uploads/video/");
  
  let metadata: any = {};
  
  if (isImage) {
    try {
      // Basic image dimension extraction (would need sharp or image-size package for full implementation)
      // For now, we'll add placeholder metadata
      metadata = {
        dimensions: "N/A (requires image-size package)",
        format: relativePath.split(".").pop()?.toUpperCase() || "UNKNOWN"
      };
    } catch (error) {
      metadata = { dimensions: "Error", format: "UNKNOWN" };
    }
  }
  
  if (isVideo) {
    try {
      // Video metadata extraction (would require ffprobe for full implementation)
      metadata = {
        duration: "N/A (requires ffprobe)",
        format: relativePath.split(".").pop()?.toUpperCase() || "UNKNOWN"
      };
    } catch (error) {
      metadata = { duration: "Error", format: "UNKNOWN" };
    }
  }
  
  return {
    url: relativePath,
    name: relativePath.split("/").pop() || "",
    size: stats.size,
    type: isImage ? "image" : isVideo ? "video" : "unknown",
    createdAt: stats.birthtime,
    metadata,
    usage: [] as any[],
    folder: ""
  };
}

// GET - List all uploaded files with usage tracking
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type"); // "image", "video", or undefined for all
  const folder = searchParams.get("folder"); // optional folder filter

  try {
    const files: any[] = [];
    const directories = type === "image" ? ["image"] : type === "video" ? ["video"] : ["image", "video"];

    // Fetch all posts and projects for usage tracking
    const [posts, projects] = await Promise.all([
      prisma.post.findMany({ select: { id: true, title: true, imageUrl: true, imageUrls: true, videoUrl: true } }),
      prisma.project.findMany({ select: { id: true, title: true, imageUrl: true, imageUrls: true, videoUrl: true } })
    ]);

    // Build usage map
    const fileUsage = new Map<string, { type: "post" | "project"; id: string; title: string }[]>();
    
    posts.forEach(post => {
      if (post.imageUrl) {
        if (!fileUsage.has(post.imageUrl)) fileUsage.set(post.imageUrl, []);
        fileUsage.get(post.imageUrl)!.push({ type: "post", id: post.id, title: post.title });
      }
      if (post.videoUrl) {
        if (!fileUsage.has(post.videoUrl)) fileUsage.set(post.videoUrl, []);
        fileUsage.get(post.videoUrl)!.push({ type: "post", id: post.id, title: post.title });
      }
      (post.imageUrls || []).forEach(url => {
        if (!fileUsage.has(url)) fileUsage.set(url, []);
        fileUsage.get(url)!.push({ type: "post", id: post.id, title: post.title });
      });
    });

    projects.forEach(project => {
      if (project.imageUrl) {
        if (!fileUsage.has(project.imageUrl)) fileUsage.set(project.imageUrl, []);
        fileUsage.get(project.imageUrl)!.push({ type: "project", id: project.id, title: project.title });
      }
      if (project.videoUrl) {
        if (!fileUsage.has(project.videoUrl)) fileUsage.set(project.videoUrl, []);
        fileUsage.get(project.videoUrl)!.push({ type: "project", id: project.id, title: project.title });
      }
      (project.imageUrls || []).forEach(url => {
        if (!fileUsage.has(url)) fileUsage.set(url, []);
        fileUsage.get(url)!.push({ type: "project", id: project.id, title: project.title });
      });
    });

    for (const dir of directories) {
      const dirPath = join(process.cwd(), "public", "uploads", dir, folder || "");
      if (!existsSync(dirPath)) continue;

      const entries = await readdir(dirPath);
      for (const entry of entries) {
        const filePath = join(dirPath, entry);
        const relativePath = `/uploads/${dir}${folder ? "/" + folder : ""}/${entry}`;
        const fileInfo = await getFileInfo(filePath, relativePath);
        fileInfo.usage = fileUsage.get(relativePath) || [];
        fileInfo.folder = folder || "";
        files.push(fileInfo);
      }
    }

    // Sort by creation date (newest first)
    files.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return NextResponse.json({ files });
  } catch (error) {
    console.error("Error listing files:", error);
    return NextResponse.json({ error: "Failed to list files" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const type = formData.get("type") as string || "image";
    const folder = formData.get("folder") as string || "";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file size
    const maxSize = type === "image" ? MAX_IMAGE_SIZE : MAX_VIDEO_SIZE;
    if (file.size > maxSize) {
      const maxSizeMB = maxSize / (1024 * 1024);
      return NextResponse.json({ 
        error: `File too large. Maximum size for ${type}s is ${maxSizeMB}MB. Your file is ${(file.size / (1024 * 1024)).toFixed(2)}MB.` 
      }, { status: 400 });
    }

    // Validate file type
    const allowedImageTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    const allowedVideoTypes = ["video/mp4", "video/webm", "video/ogg"];
    
    if (type === "image" && !allowedImageTypes.includes(file.type)) {
      return NextResponse.json({ 
        error: `Invalid image type. Allowed types: ${allowedImageTypes.join(", ")}` 
      }, { status: 400 });
    }
    
    if (type === "video" && !allowedVideoTypes.includes(file.type)) {
      return NextResponse.json({ 
        error: `Invalid video type. Allowed types: ${allowedVideoTypes.join(", ")}` 
      }, { status: 400 });
    }

    // Convert file to buffer for hash calculation
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileHash = await calculateFileHash(buffer);

    // Check for duplicate
    const duplicateUrl = await findDuplicateFile(fileHash, type);
    if (duplicateUrl) {
      return NextResponse.json({ 
        url: duplicateUrl, 
        duplicate: true,
        message: "File already exists. Using existing file." 
      });
    }

    // Create uploads directory if it doesn't exist
    const uploadDir = join(process.cwd(), "public", "uploads", type, folder);
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = file.name.split(".").pop();
    const filename = `${timestamp}-${randomString}.${extension}`;
    const filepath = join(uploadDir, filename);

    // Write file to disk
    await writeFile(filepath, buffer);

    // Return the public URL
    const publicUrl = `/uploads/${type}${folder ? "/" + folder : ""}/${filename}`;
    return NextResponse.json({ url: publicUrl, filename, size: file.size });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const fileUrl = searchParams.get("url");

    if (!fileUrl) {
      return NextResponse.json({ error: "No file URL provided" }, { status: 400 });
    }

    // Extract filename from URL
    const filename = fileUrl.split("/").pop();
    const type = fileUrl.includes("/image/") ? "image" : "video";
    const filepath = join(process.cwd(), "public", "uploads", type, filename || "");

    // Check if file exists
    if (!existsSync(filepath)) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    // Delete the file
    await unlink(filepath);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete error:", error);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
