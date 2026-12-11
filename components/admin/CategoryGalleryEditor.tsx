"use client";

import { useState } from "react";
import type { PortfolioCategory, PortfolioProjectItem } from "@/lib/media-types";
import type { SelectedAssetResult } from "@/components/admin/MediaPickerModal";
import { ImageSlotCard } from "@/components/admin/ImageSlotCard";
import { uploadImageFile } from "@/components/admin/client-upload";

interface CategoryGalleryEditorProps {
  category: PortfolioCategory;
  onUpdateCategory: (nextCategory: PortfolioCategory) => void;
  onOpenLibrary: (
    title: string,
    onPick: (asset: SelectedAssetResult) => void
  ) => void;
}

export function CategoryGalleryEditor({
  category,
  onUpdateCategory,
  onOpenLibrary,
}: CategoryGalleryEditorProps) {
  const [bulkUploading, setBulkUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleBulkUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBulkUploading(true);
    setUploadError(null);

    try {
      const uploadedItems: PortfolioProjectItem[] = [];
      for (const file of Array.from(files)) {
        const data = await uploadImageFile(file);
        const isPortrait =
          data.width && data.height ? data.height > data.width : false;
        uploadedItems.push({
          title: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          location: "",
          architect: "",
          year: String(new Date().getFullYear()),
          image: data.url,
          aspect: isPortrait ? "portrait" : "landscape",
          width: data.width,
          height: data.height,
        });
      }

      onUpdateCategory({
        ...category,
        projects: [...category.projects, ...uploadedItems],
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBulkUploading(false);
    }
  };

  const replacePhotoAt = (index: number, asset: SelectedAssetResult) => {
    const nextProjects = [...category.projects];
    const current = nextProjects[index];
    if (!current) return;
    const isPortrait =
      asset.width && asset.height ? asset.height > asset.width : false;
    nextProjects[index] = {
      ...current,
      image: asset.url,
      aspect: asset.width && asset.height ? (isPortrait ? "portrait" : "landscape") : current.aspect,
      width: asset.width,
      height: asset.height,
    };
    onUpdateCategory({ ...category, projects: nextProjects });
  };

  const handleDirectReplace = async (index: number, files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const data = await uploadImageFile(file);
      replacePhotoAt(index, data);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    }
  };

  const movePhoto = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= category.projects.length) return;
    const nextProjects = [...category.projects];
    const [moved] = nextProjects.splice(index, 1);
    nextProjects.splice(target, 0, moved);
    onUpdateCategory({ ...category, projects: nextProjects });
  };

  const removePhoto = (index: number) => {
    const nextProjects = category.projects.filter((_, idx) => idx !== index);
    onUpdateCategory({ ...category, projects: nextProjects });
    if (editingIndex === index) setEditingIndex(null);
  };

  const updateProjectField = (
    index: number,
    field: keyof PortfolioProjectItem,
    value: string
  ) => {
    const nextProjects = [...category.projects];
    const current = nextProjects[index];
    if (!current) return;
    nextProjects[index] = { ...current, [field]: value };
    onUpdateCategory({ ...category, projects: nextProjects });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-black/10">
        <div>
          <h3 className="tfp-heading-display text-[1.6rem] tracking-[0.04rem] uppercase m-0">
            {category.name}
          </h3>
          <p className="text-[0.875rem] text-[#3a3a3a]/75 m-0 mt-1">
            Manage hero cover banner and masonry gallery photos for{" "}
            <code className="text-[0.8rem] bg-[#FDF9EC] px-1.5 py-0.5">
              {category.href}
            </code>
          </p>
        </div>

        <a
          href={category.href}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 text-[0.75rem] font-medium uppercase tracking-[0.14rem] border border-black/15 text-[#2d2d2d] hover:border-[#C4900E] hover:text-[#C4900E] transition-colors"
        >
          View Live Page ↗
        </a>
      </div>

      {/* Category Hero Cover */}
      <div className="max-w-[540px]">
        <ImageSlotCard
          label="Category Hero Banner"
          description="Full-width header banner displayed at the top of this category page."
          image={category.coverImage}
          objectPosition={category.coverObjectPosition ?? "50% 50%"}
          onChangeImage={(asset) =>
            onUpdateCategory({ ...category, coverImage: asset.url })
          }
          onChangeObjectPosition={(pos) =>
            onUpdateCategory({ ...category, coverObjectPosition: pos })
          }
          onOpenLibrary={() =>
            onOpenLibrary(`${category.name} — Hero Banner`, (asset) =>
              onUpdateCategory({ ...category, coverImage: asset.url })
            )
          }
        />
      </div>

      {/* Masonry Photo Grid Manager */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FDF9EC] p-4 border border-black/10">
          <div>
            <h4 className="tfp-heading-display text-[1.15rem] tracking-[0.05rem] uppercase m-0">
              Gallery Photos ({category.projects.length})
            </h4>
            <p className="text-[0.8125rem] text-[#3a3a3a]/75 m-0 mt-0.5">
              Uploads auto-compress to Full HD WebP before sending to
              Cloudinary. Removed/replaced images are deleted from Cloudinary on
              Save &amp; Publish.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="tfp-button-pill bg-[#E5B324] text-[#1a1817] hover:opacity-90 cursor-pointer">
              <span>
                {bulkUploading ? "Uploading..." : "+ Add Photos (Multi-Upload)"}
              </span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif"
                disabled={bulkUploading}
                onChange={(e) => handleBulkUpload(e.target.files)}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={() =>
                onOpenLibrary(`Add Photo to ${category.name}`, (asset) => {
                  const isPortrait =
                    asset.width && asset.height
                      ? asset.height > asset.width
                      : false;
                  onUpdateCategory({
                    ...category,
                    projects: [
                      ...category.projects,
                      {
                        title: category.name,
                        location: "",
                        architect: "",
                        year: String(new Date().getFullYear()),
                        image: asset.url,
                        aspect: isPortrait ? "portrait" : "landscape",
                        width: asset.width,
                        height: asset.height,
                      },
                    ],
                  });
                })
              }
              className="px-4 py-2.5 text-[0.75rem] font-medium uppercase tracking-[0.14rem] bg-white text-[#2d2d2d] border border-black/15 hover:border-[#C4900E] cursor-pointer transition-colors"
            >
              + Pick from Library
            </button>
          </div>
        </div>

        {uploadError && (
          <p className="text-[0.8125rem] text-[#C4900E] m-0">{uploadError}</p>
        )}

        {category.projects.length === 0 ? (
          <div className="border border-dashed border-black/20 p-10 text-center text-[#3a3a3a]/70 text-[0.875rem]">
            No photos in this category yet. Use &ldquo;+ Add Photos&rdquo;
            above to upload images.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {category.projects.map((project, index) => (
              <div
                key={`${project.image}-${index}`}
                className="bg-white border border-black/10 p-3 flex flex-col gap-3"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1a1817]/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.image}
                    alt={project.title || `${category.name} ${index + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 text-[0.7rem] font-medium bg-black/70 text-white">
                    #{index + 1}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-[0.75rem] text-[#3a3a3a]/70">
                  <span className="truncate" title={project.image}>
                    {project.title || project.image}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => movePhoto(index, -1)}
                      title="Move earlier"
                      className="px-2 py-1 border border-black/15 bg-white text-[#2d2d2d] disabled:opacity-35 cursor-pointer"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      disabled={index === category.projects.length - 1}
                      onClick={() => movePhoto(index, 1)}
                      title="Move later"
                      className="px-2 py-1 border border-black/15 bg-white text-[#2d2d2d] disabled:opacity-35 cursor-pointer"
                    >
                      →
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <label className="px-2.5 py-1.5 text-[0.7rem] font-medium uppercase tracking-[0.1rem] bg-[#E5B324] text-[#1a1817] hover:opacity-90 cursor-pointer">
                    <span>Replace</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={(e) => handleDirectReplace(index, e.target.files)}
                      className="sr-only"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenLibrary(
                        `Replace Photo #${index + 1} in ${category.name}`,
                        (asset) => replacePhotoAt(index, asset)
                      )
                    }
                    className="px-2.5 py-1.5 text-[0.7rem] font-medium uppercase tracking-[0.1rem] bg-[#FDF9EC] text-[#2d2d2d] border border-black/15 hover:border-[#C4900E] cursor-pointer"
                  >
                    Library
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setEditingIndex(editingIndex === index ? null : index)
                    }
                    className="px-2.5 py-1.5 text-[0.7rem] font-medium uppercase tracking-[0.1rem] bg-white text-[#2d2d2d] border border-black/15 hover:border-[#C4900E] cursor-pointer"
                  >
                    {editingIndex === index ? "Done" : "Info"}
                  </button>

                  <button
                    type="button"
                    onClick={() => removePhoto(index)}
                    className="ml-auto px-2.5 py-1.5 text-[0.7rem] font-medium uppercase tracking-[0.1rem] bg-white text-[#C4900E] border border-[#C4900E]/30 hover:bg-[#C4900E]/10 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>

                {editingIndex === index && (
                  <div className="pt-2 border-t border-black/10 space-y-2 text-[0.75rem]">
                    <input
                      type="text"
                      value={project.title}
                      onChange={(e) =>
                        updateProjectField(index, "title", e.target.value)
                      }
                      placeholder="Project title (alt text)"
                      className="w-full px-2.5 py-1.5 border border-black/15 focus:border-[#C4900E] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={project.architect}
                      onChange={(e) =>
                        updateProjectField(index, "architect", e.target.value)
                      }
                      placeholder="Architect / Studio"
                      className="w-full px-2.5 py-1.5 border border-black/15 focus:border-[#C4900E] focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={project.location}
                        onChange={(e) =>
                          updateProjectField(index, "location", e.target.value)
                        }
                        placeholder="Location"
                        className="flex-1 px-2.5 py-1.5 border border-black/15 focus:border-[#C4900E] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={project.year}
                        onChange={(e) =>
                          updateProjectField(index, "year", e.target.value)
                        }
                        placeholder="Year"
                        className="w-20 px-2.5 py-1.5 border border-black/15 focus:border-[#C4900E] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
