"use client";

import { useState } from "react";
import type { SelectedAssetResult } from "@/components/admin/MediaPickerModal";
import { uploadImageFile } from "@/components/admin/client-upload";

interface ImageSlotCardProps {
  label: string;
  description?: string;
  image: string;
  objectPosition?: string;
  previewShape?: "landscape" | "portrait" | "circle" | "logo";
  onChangeImage: (result: SelectedAssetResult) => void;
  onChangeObjectPosition?: (nextPos: string) => void;
  onOpenLibrary: () => void;
}

function parseObjectPosition(pos?: string): { x: number; y: number } {
  const match = (pos ?? "50% 50%").match(/^(\d{1,3})%\s+(\d{1,3})%$/);
  if (!match) return { x: 50, y: 50 };
  return {
    x: Math.min(100, Math.max(0, Number(match[1]))),
    y: Math.min(100, Math.max(0, Number(match[2]))),
  };
}

export function ImageSlotCard({
  label,
  description,
  image,
  objectPosition = "50% 50%",
  previewShape = "landscape",
  onChangeImage,
  onChangeObjectPosition,
  onOpenLibrary,
}: ImageSlotCardProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const focal = parseObjectPosition(objectPosition);

  const handleDirectUpload = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded = await uploadImageFile(file);
      onChangeImage(uploaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleFocalClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onChangeObjectPosition) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    onChangeObjectPosition(
      `${Math.min(100, Math.max(0, x))}% ${Math.min(100, Math.max(0, y))}%`
    );
  };

  const containerClass =
    previewShape === "circle"
      ? "relative w-44 h-44 mx-auto rounded-full overflow-hidden bg-[#1a1817]"
      : previewShape === "logo"
      ? "relative w-full h-32 bg-[#1a1817] flex items-center justify-center p-4 overflow-hidden"
      : previewShape === "portrait"
      ? "relative w-full aspect-[3/4] overflow-hidden bg-[#1a1817]"
      : "relative w-full aspect-[16/9] overflow-hidden bg-[#1a1817]";

  return (
    <div className="bg-white border border-black/10 p-4 flex flex-col gap-3">
      <div>
        <h4 className="tfp-heading-display text-[1.1rem] tracking-[0.05rem] uppercase m-0">
          {label}
        </h4>
        {description && (
          <p className="text-[0.8125rem] text-[#3a3a3a]/75 m-0 mt-0.5">
            {description}
          </p>
        )}
      </div>

      <div
        className={[
          containerClass,
          onChangeObjectPosition ? "cursor-crosshair" : "",
        ].join(" ")}
        onClick={handleFocalClick}
        title={
          onChangeObjectPosition
            ? "Click anywhere on the image to set the focal point"
            : undefined
        }
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={label}
          className={
            previewShape === "logo"
              ? "max-w-full max-h-full object-contain"
              : "w-full h-full object-cover"
          }
          style={
            previewShape === "logo"
              ? undefined
              : { objectPosition: `${focal.x}% ${focal.y}%` }
          }
        />

        {onChangeObjectPosition && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#E5B324] shadow"
            style={{ left: `${focal.x}%`, top: `${focal.y}%` }}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[0.75rem] text-[#3a3a3a]/70">
        <span className="truncate max-w-[230px]" title={image}>
          {image}
        </span>
        {onChangeObjectPosition && (
          <button
            type="button"
            onClick={() => onChangeObjectPosition("50% 50%")}
            className="text-[0.7rem] uppercase tracking-[0.1rem] text-[#3a3a3a]/75 hover:text-[#C4900E] bg-transparent border-0 cursor-pointer p-0"
          >
            Focal: {focal.x}% {focal.y}% (Reset)
          </button>
        )}
      </div>

      {error && (
        <p className="text-[0.75rem] text-[#C4900E] m-0">{error}</p>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <label className="px-3.5 py-2 text-[0.75rem] font-medium uppercase tracking-[0.12rem] bg-[#E5B324] text-[#1a1817] hover:opacity-90 cursor-pointer transition-opacity">
          <span>{uploading ? "Uploading..." : "Upload Image"}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={uploading}
            onChange={(e) => handleDirectUpload(e.target.files)}
            className="sr-only"
          />
        </label>

        <button
          type="button"
          onClick={onOpenLibrary}
          className="px-3.5 py-2 text-[0.75rem] font-medium uppercase tracking-[0.12rem] bg-[#FDF9EC] text-[#2d2d2d] border border-black/15 hover:border-[#C4900E] cursor-pointer transition-colors"
        >
          Media Library
        </button>
      </div>
    </div>
  );
}
