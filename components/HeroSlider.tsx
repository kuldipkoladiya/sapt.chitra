"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { HERO_SLIDES, type HeroSlide } from "@/lib/site-data";

export function HeroSlider({ slides = HERO_SLIDES }: { slides?: HeroSlide[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const totalSlides = slides.length;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(goNext, 6000);
    return () => clearInterval(timer);
  }, [isPaused, goNext, activeIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev]);

  const safeIndex = totalSlides > 0 ? activeIndex % totalSlides : 0;
  const activeSlide = slides[safeIndex];
  const formattedTotal = String(totalSlides).padStart(2, "0");

  if (!activeSlide) {
    return null;
  }

  return (
    <section
      aria-label="Featured Portfolio Slider"
      className="relative w-full h-[100dvh] min-h-[560px] overflow-hidden bg-[#1a1817]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Slides (500ms crossfade matching Slick fade) */}
      {slides.map((slide, idx) => {
        const isActive = idx === safeIndex;
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            className={[
              "absolute inset-0 transition-opacity duration-500 ease-in-out",
              isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none",
            ].join(" ")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.image}
              alt={`${slide.titleLines.join(" ")} — ${slide.subtitle}`}
              className="w-full h-full object-cover"
              style={{ objectPosition: slide.objectPosition || "50% 50%" }}
              loading={idx === 0 ? "eager" : "lazy"}
            />
            {slide.hasTint && <div className="absolute inset-0 bg-black/15" />}
            {/* Subtle editorial scrim for top navigation and centered white typography */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(to bottom, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0.08) 38%, rgba(0,0,0,0.18) 65%, rgba(0,0,0,0.38) 100%)",
              }}
            />
          </div>
        );
      })}

      {/* Invisible 20% left/right edge click zones below header */}
      <button
        type="button"
        aria-label="Previous slide"
        onClick={goPrev}
        className="hidden sm:block absolute left-0 top-[140px] w-[20%] h-[calc(100%-140px)] z-20 cursor-pointer bg-transparent border-0 focus:outline-none"
      />
      <button
        type="button"
        aria-label="Next slide"
        onClick={goNext}
        className="hidden sm:block absolute right-0 top-[140px] w-[20%] h-[calc(100%-140px)] z-20 cursor-pointer bg-transparent border-0 focus:outline-none"
      />

      {/* Foreground Content & Controls */}
      <div className="
        absolute left-0 right-0 bottom-[50px] z-20
        sm:left-[45px] sm:right-[45px]
        md:left-[55px] md:right-[55px]
        xl:left-[75px] xl:right-[75px]
        min-h-[25%] flex items-end lg:items-center justify-center
        pointer-events-none
      ">
        <div className="w-full flex items-center justify-center lg:justify-between">
          {/* Desktop Left Arrow */}
          <button
            type="button"
            aria-label="Previous slide"
            onClick={goPrev}
            className="hidden lg:inline-flex items-center justify-center p-2 text-white hover:opacity-25 transition-opacity duration-200 cursor-pointer bg-transparent border-0 pointer-events-auto"
          >
            <span className="ps-arrow ps-arrow--left ps-arrow--xl text-white" />
          </button>

          {/* Centered Title, Subtitle & Optional CTA */}
          <div className="w-full max-w-[900px] mx-auto text-center px-4 pointer-events-auto">
            <h1 className="tfp-hero-title text-white m-0">
              {activeSlide.titleLines.map((word, index) => (
                <span key={word} className="inline-block">
                  {word}
                  {index < activeSlide.titleLines.length - 1 ? "\u00A0" : ""}
                </span>
              ))}
            </h1>

            <p className="tfp-subtitle text-white mt-[20px] mb-0">
              {activeSlide.subtitle}
            </p>

            {activeSlide.ctaHref && activeSlide.ctaLabel && (
              <div className="mt-[40px]">
                <Link
                  href={activeSlide.ctaHref}
                  className="tfp-button-pill bg-[#E5B324] text-[#1a1817] hover:opacity-90"
                >
                  {activeSlide.ctaLabel}
                </Link>
              </div>
            )}

            {/* Mobile Slide Controls */}
            <div className="flex lg:hidden items-center justify-center mt-8">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={goPrev}
                className="p-2 text-white hover:opacity-50 cursor-pointer bg-transparent border-0"
              >
                <span className="ps-arrow ps-arrow--left ps-arrow--sm text-white" />
              </button>
              <span className="tfp-detail text-white ml-[25px] mr-[10px]">
                {String(safeIndex + 1).padStart(2, "0")}
              </span>
              <span className="tfp-detail text-white">/</span>
              <span className="tfp-detail text-white ml-[10px] mr-[25px]">
                {formattedTotal}
              </span>
              <button
                type="button"
                aria-label="Next slide"
                onClick={goNext}
                className="p-2 text-white hover:opacity-50 cursor-pointer bg-transparent border-0"
              >
                <span className="ps-arrow ps-arrow--right ps-arrow--sm text-white" />
              </button>
            </div>
          </div>

          {/* Desktop Right Arrow + Counter (01 -> 09) */}
          <button
            type="button"
            aria-label="Next slide"
            onClick={goNext}
            className="hidden lg:flex flex-col items-center justify-center p-2 text-white hover:opacity-50 transition-opacity duration-200 cursor-pointer bg-transparent border-0 pointer-events-auto"
          >
            <span className="tfp-detail text-white mb-[5px]">
              {String(safeIndex + 1).padStart(2, "0")}
            </span>
            <span className="ps-arrow ps-arrow--right ps-arrow--xl text-white" />
            <span className="tfp-detail text-white mt-[5px]">
              {formattedTotal}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
