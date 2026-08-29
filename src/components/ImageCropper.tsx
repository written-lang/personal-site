"use client";

import { useState, useRef, useEffect } from "react";

interface ImageCropperProps {
  imageFile: File;
  onCrop: (croppedFile: File) => void;
  onCancel: () => void;
}

export function ImageCropper({ imageFile, onCrop, onCancel }: ImageCropperProps) {
  const [imageSrc, setImageSrc] = useState<string>("");
  const [crop, setCrop] = useState({ x: 0, y: 0, width: 100, height: 100 });
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setImageSrc(e.target?.result as string);
    };
    reader.readAsDataURL(imageFile);
  }, [imageFile]);

  useEffect(() => {
    if (imageRef.current && imageSrc) {
      imageRef.current.onload = () => {
        setImageDimensions({
          width: imageRef.current!.naturalWidth,
          height: imageRef.current!.naturalHeight
        });
        // Set initial crop to center 80% of image
        const width = imageRef.current!.naturalWidth * 0.8;
        const height = imageRef.current!.naturalHeight * 0.8;
        setCrop({
          x: (imageRef.current!.naturalWidth - width) / 2,
          y: (imageRef.current!.naturalHeight - height) / 2,
          width,
          height
        });
      };
    }
  }, [imageSrc]);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const startCrop = { ...crop };

    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      
      let newX = startCrop.x + dx;
      let newY = startCrop.y + dy;
      
      // Constrain to image bounds
      newX = Math.max(0, Math.min(newX, imageDimensions.width - crop.width));
      newY = Math.max(0, Math.min(newY, imageDimensions.height - crop.height));
      
      setCrop({ ...crop, x: newX, y: newY });
    };

    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleCrop = () => {
    if (!canvasRef.current || !imageRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = crop.width;
    canvas.height = crop.height;

    ctx.drawImage(
      imageRef.current,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      0,
      0,
      crop.width,
      crop.height
    );

    canvas.toBlob((blob) => {
      if (blob) {
        const croppedFile = new File([blob], imageFile.name, { type: imageFile.type });
        onCrop(croppedFile);
      }
    }, imageFile.type);
  };

  const scale = Math.min(500 / imageDimensions.width, 400 / imageDimensions.height, 1);

  return (
    <div style={{ padding: 20, background: "#f5f5f5", borderRadius: 8 }}>
      <h4 style={{ marginBottom: 16 }}>Crop Image</h4>
      
      <div style={{ position: "relative", marginBottom: 16, display: "inline-block" }}>
        <img
          ref={imageRef}
          src={imageSrc}
          alt="Crop preview"
          style={{ 
            maxWidth: "100%", 
            maxHeight: 400,
            display: "block"
          }}
        />
        
        <div
          onMouseDown={handleMouseDown}
          style={{
            position: "absolute",
            left: `${(crop.x / imageDimensions.width) * 100}%`,
            top: `${(crop.y / imageDimensions.height) * 100}%`,
            width: `${(crop.width / imageDimensions.width) * 100}%`,
            height: `${(crop.height / imageDimensions.height) * 100}%`,
            border: "2px dashed #fff",
            boxShadow: "0 0 0 2px var(--accent)",
            cursor: "move",
            background: "rgba(0,0,0,0.1)"
          }}
        />
      </div>

      <canvas ref={canvasRef} style={{ display: "none" }} />

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <button
          className="btn ghost"
          onClick={onCancel}
          style={{ padding: "8px 16px" }}
        >
          Cancel
        </button>
        <button
          className="btn primary"
          onClick={handleCrop}
          style={{ padding: "8px 16px" }}
        >
          Apply Crop
        </button>
      </div>

      <div style={{ fontSize: "0.75rem", color: "var(--ink-soft)", marginTop: 8 }}>
        Drag the selection box to position the crop area
      </div>
    </div>
  );
}
