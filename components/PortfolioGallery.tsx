"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { PortfolioCategory } from "@/lib/site-data";

interface PortfolioGalleryProps {
  category: PortfolioCategory;
}

export function PortfolioGallery({ category }: PortfolioGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === "Escape") setSelectedIndex(null);
      if (e.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % category.projects.length
        );
      }
      if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + category.projects.length) % category.projects.length
        );
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [selectedIndex, category.projects.length]);

  const activeProject =
    selectedIndex !== null ? category.projects[selectedIndex] : null;

  return (
    <div className="max-w-[1200px] w-full mx-auto px-6 sm:px-10 py-14 md:py-20">
      <div className="mb-10">
        <Link
          href="/new-page"
          className="inline-flex items-center gap-3 text-[0.8125rem] font-medium tracking-[0.15rem] uppercase text-[#3a3a3a]/75 hover:text-[#a65561] transition-colors"
        >
          <span>←</span>
          <span>All Categories</span>
        </Link>
      </div>

      <div className="max-w-[740px] mb-14">
        <p className="tfp-subtitle text-[#a65561] mb-3">{category.subtitle}</p>
        <h1 className="tfp-heading-display text-[2.25rem] lg:text-[2.75rem] tracking-[0.04rem] mb-4">
          {category.name}
        </h1>
        <p className="text-[1rem] leading-[2] text-[#3a3a3a]">
          {category.description}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {category.projects.map((project, index) => (
          <figure
            key={`${project.title}-${index}`}
            className={[
              "group m-0 bg-[#FCF6F5] overflow-hidden",
              index === 0 ? "md:col-span-2" : "",
            ].join(" ")}
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(index)}
              className="block w-full text-left cursor-zoom-in bg-transparent border-0 p-0 focus:outline-none"
            >
              <div
                className={[
                  "relative w-full overflow-hidden bg-[#eae3e1]",
                  index === 0 ? "aspect-[16/9]" : "aspect-[4/3]",
                ].join(" ")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.image}
                  alt={`${project.title} — ${project.architect}`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
            </button>
            <figcaption className="px-6 py-5 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="tfp-heading-display text-[1.25rem] tracking-[0.08rem] uppercase m-0">
                  {project.title}
                </h2>
                <p className="text-[0.875rem] text-[#3a3a3a]/80 mt-1 mb-0">
                  {project.architect} · {project.location}
                </p>
              </div>
              <span className="text-[0.75rem] font-medium tracking-[0.15rem] uppercase text-[#a65561]">
                {project.year}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Lightbox Modal */}
      {activeProject && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/92 flex flex-col items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title}
          onClick={() => setSelectedIndex(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            aria-label="Close lightbox"
            className="absolute top-6 right-6 text-white/80 hover:text-white text-3xl leading-none cursor-pointer bg-transparent border-0"
          >
            ×
          </button>

          <div
            className="relative max-w-[1100px] w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeProject.image}
              alt={activeProject.title}
              className="max-h-[78vh] w-auto max-w-full object-contain"
            />
            <div className="mt-5 text-center text-white">
              <p className="text-[1rem] font-medium tracking-[0.125rem] uppercase m-0">
                {activeProject.title}
              </p>
              <p className="text-[0.875rem] text-white/75 mt-1 mb-0">
                {activeProject.architect} · {activeProject.location} (
                {selectedIndex + 1} / {category.projects.length})
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
