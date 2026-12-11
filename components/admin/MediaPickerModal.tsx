"use client";

import { useState, useEffect, useCallback } from "react";
import type { MediaAssetItem } from "@/lib/media-types";
import { uploadImageFile } from "@/components/admin/client-upload";

export interface SelectedAssetResult {
  url: string;
  width?: number;
  height?: number;
}

interface MediaPickerModalProps {
  open: boolean;
  title?: string;
  onClose: () => void;
  onSelect: (asset: SelectedAssetResult) => void;
  onDeletedUrl?: (url: string) => void;
}

export function MediaPickerModal({
  open,
  title = "Select or Upload Image",
  onClose,
  onSelect,
  onDeletedUrl,
}: MediaPickerModalProps) {
  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState<"all" | "cloud" | "builtin">("all");
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadAssets = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/media-library", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load media library");
      const data = (await res.json()) as { assets: MediaAssetItem[] };
      setAssets(data.assets ?? []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load assets");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    const run = async () => {
      try {
        const res = await fetch("/api/admin/media-library", {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to load media library");
        const data = (await res.json()) as { assets: MediaAssetItem[] };
        if (!cancelled) {
          setAssets(data.assets ?? []);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load assets"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void run();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const handleUpload = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded = await uploadImageFile(file);
      onSelect(uploaded);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAsset = async (
    asset: MediaAssetItem,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    if (!window.confirm(`Delete "${asset.name}" from storage?`)) {
      return;
    }
    try {
      const res = await fetch("/api/admin/media-library", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: asset.source === "uploaded" ? asset.name : undefined,
          publicId: asset.publicId,
        }),
      });
      if (!res.ok) throw new Error("Failed to delete file");
      onDeletedUrl?.(asset.url);
      await loadAssets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  if (!open) return null;

  const filtered = assets.filter((item) => {
    if (filter === "cloud" && item.source === "builtin") return false;
    if (filter === "builtin" && item.source !== "builtin") return false;
    if (
      search.trim() &&
      !item.name.toLowerCase().includes(search.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-[960px] max-h-[86vh] flex flex-col border border-black/10 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-black/10 flex items-center justify-between gap-4">
          <div>
            <h3 className="tfp-heading-display text-[1.35rem] tracking-[0.06rem] uppercase m-0">
              {title}
            </h3>
            <p className="text-[0.8125rem] text-[#3a3a3a]/70 m-0 mt-0.5">
              Upload a new image or pick an existing photograph from the library.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="text-2xl leading-none text-[#3a3a3a]/70 hover:text-[#2d2d2d] bg-transparent border-0 cursor-pointer p-1"
          >
            ×
          </button>
        </div>

        <div className="px-6 py-4 bg-[#FDF9EC] border-b border-black/10 flex flex-wrap items-center justify-between gap-3">
          <label className="tfp-button-pill bg-[#E5B324] text-[#1a1817] hover:opacity-90 cursor-pointer">
            <span>{uploading ? "Uploading..." : "Upload New Image"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={uploading}
              onChange={(e) => handleUpload(e.target.files)}
              className="sr-only"
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "all", label: "All" },
                { id: "cloud", label: "Uploaded" },
                { id: "builtin", label: "Built-in" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={[
                  "px-3 py-1.5 text-[0.75rem] uppercase tracking-[0.12rem] font-medium border cursor-pointer transition-colors",
                  filter === tab.id
                    ? "bg-[#2d2d2d] text-white border-[#2d2d2d]"
                    : "bg-white text-[#3a3a3a] border-black/15 hover:border-[#C4900E]",
                ].join(" ")}
              >
                {tab.label}
              </button>
            ))}

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search filename..."
              className="px-3 py-1.5 text-[0.8125rem] bg-white border border-black/15 focus:border-[#C4900E] focus:outline-none min-w-[180px]"
            />
          </div>
        </div>

        {error && (
          <div className="px-6 py-2.5 bg-[#C4900E]/10 text-[#C4900E] text-[0.8125rem]">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <p className="text-center text-[0.875rem] text-[#3a3a3a]/70 py-12">
              Loading media library...
            </p>
          ) : filtered.length === 0 ? (
            <p className="text-center text-[0.875rem] text-[#3a3a3a]/70 py-12">
              No matching images found. Upload a new image above.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filtered.map((asset) => (
                <div
                  key={asset.url}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    onSelect({ url: asset.url });
                    onClose();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect({ url: asset.url });
                      onClose();
                    }
                  }}
                  className="group relative border border-black/10 hover:border-[#C4900E] bg-[#fafafa] cursor-pointer transition-colors overflow-hidden text-left"
                >
                  <div className="aspect-[4/3] w-full bg-[#1a1817]/5 overflow-hidden flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset.url}
                      alt={asset.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="px-2.5 py-2 flex items-center justify-between gap-2 bg-white">
                    <span
                      className="text-[0.75rem] text-[#2d2d2d] truncate"
                      title={asset.name}
                    >
                      {asset.name}
                    </span>
                    {(asset.source === "uploaded" ||
                      asset.source === "cloudinary") && (
                      <button
                        type="button"
                        onClick={(e) => handleDeleteAsset(asset, e)}
                        title="Delete uploaded file"
                        aria-label={`Delete ${asset.name}`}
                        className="text-[0.7rem] uppercase tracking-wider text-[#C4900E] hover:underline bg-transparent border-0 cursor-pointer shrink-0 p-0"
                      >
                        Del
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
