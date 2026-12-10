"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PORTFOLIO_CATEGORIES } from "@/lib/site-data";
import { useBrandLogo } from "@/components/BrandContext";

interface SiteHeaderProps {
  variant?: "overlay" | "solid";
}

export function SiteHeader({ variant = "solid" }: SiteHeaderProps) {
  const pathname = usePathname();
  const logoSrc = useBrandLogo();
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const [mobilePortfolioOpen, setMobilePortfolioOpen] = useState(false);
  const [dropdownPath, setDropdownPath] = useState<string | null>(null);

  const mobileMenuOpen = mobileMenuPath === pathname;
  const desktopDropdownOpen = dropdownPath === pathname;
  const isOverlay = variant === "overlay";

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const isPortfolioActive =
    pathname === "/new-page" ||
    pathname === "/portfolio" ||
    PORTFOLIO_CATEGORIES.some((c) => pathname.toLowerCase() === c.href.toLowerCase());

  const linkClass = (active: boolean) =>
    [
      "tfp-nav-link px-[10px] py-1 transition-all duration-200 whitespace-nowrap",
      isOverlay
        ? "text-white hover:opacity-80"
        : active
        ? "text-[#a65561]"
        : "text-[#2d2d2d] hover:text-[#a65561]",
    ].join(" ");

  return (
    <header
      className={
        isOverlay
          ? "absolute top-0 left-0 right-0 z-30"
          : "relative z-30 bg-white border-b border-black/[0.06]"
      }
    >
      <nav
        aria-label="Primary Navigation"
        className="flex items-center justify-between min-h-[80px] sm:min-h-[120px] xl:min-h-[140px] px-[15px] sm:px-[45px] md:px-[55px] xl:px-[75px]"
      >
        <Link
          href="/"
          className="inline-flex items-center shrink-0 focus:outline-none"
          aria-label="SAPT.CHITRA Home"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoSrc}
            alt="Sapt.chitra Photography"
            className={[
              "w-auto h-auto object-contain transition-opacity duration-200 hover:opacity-85",
              "max-h-[42px] max-w-[175px] sm:max-h-[50px] sm:max-w-[210px] lg:max-h-[58px] lg:max-w-[240px] xl:max-h-[68px] xl:max-w-[280px]",
              isOverlay ? "" : "invert brightness-90",
            ].join(" ")}
          />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center justify-end ml-[50px]">
          <ul className="flex items-center flex-wrap justify-end gap-2 xl:gap-3 list-none m-0 p-0">
            <li>
              <Link href="/" className={linkClass(pathname === "/")}>
                Home
              </Link>
            </li>
            <li>
              <Link href="/about" className={linkClass(pathname === "/about")}>
                About
              </Link>
            </li>
            <li
              className="relative"
              onMouseEnter={() => setDropdownPath(pathname)}
              onMouseLeave={() => setDropdownPath(null)}
            >
              <Link
                href="/new-page"
                className={linkClass(isPortfolioActive)}
                aria-expanded={desktopDropdownOpen}
                onFocus={() => setDropdownPath(pathname)}
              >
                Portfolio
              </Link>

              <div
                className={[
                  "absolute left-1/2 -translate-x-1/2 top-full pt-[20px] z-50 transition-all duration-200",
                  desktopDropdownOpen
                    ? "opacity-100 visible pointer-events-auto"
                    : "opacity-0 invisible pointer-events-none",
                ].join(" ")}
              >
                <ul className="w-[240px] bg-[#FCF6F5] py-[26px] text-center list-none m-0 shadow-sm">
                  {PORTFOLIO_CATEGORIES.map((category) => {
                    const isActiveCat =
                      pathname.toLowerCase() === category.href.toLowerCase();
                    return (
                      <li key={category.slug}>
                        <Link
                          href={category.href}
                          className={[
                            "block px-4 py-[8px] text-[0.8125rem] font-medium tracking-[0.125rem] uppercase transition-colors duration-200",
                            isActiveCat
                              ? "text-[#a65561]"
                              : "text-[#2d2d2d] hover:text-[#a65561]",
                          ].join(" ")}
                        >
                          {category.name}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </li>
            <li>
              <Link href="/contact" className={linkClass(pathname === "/contact")}>
                Contact
              </Link>
            </li>
          </ul>
        </div>

        {/* Mobile / Tablet Menu Button */}
        <div className="flex lg:hidden items-center">
          <button
            type="button"
            onClick={() => setMobileMenuPath(pathname)}
            aria-label="Open navigation menu"
            className={[
              "inline-flex items-center gap-2.5 cursor-pointer bg-transparent border-0 p-2",
              isOverlay ? "text-white" : "text-[#2d2d2d]",
            ].join(" ")}
          >
            <span className="tfp-nav-link">Menu</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 448 512"
              className="w-[14px] h-[16px]"
              fill="currentColor"
            >
              <path d="M442 114H6a6 6 0 0 1-6-6V84a6 6 0 0 1 6-6h436a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6zm0 160H6a6 6 0 0 1-6-6v-24a6 6 0 0 1 6-6h436a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6zm0 160H6a6 6 0 0 1-6-6v-24a6 6 0 0 1 6-6h436a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6z" />
            </svg>
          </button>
        </div>
      </nav>

      {/* Full-Screen Mobile Overlay Menu */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-white overflow-y-auto flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div className="flex justify-end items-center min-h-[80px] px-[15px] sm:px-[30px]">
            <button
              type="button"
              onClick={() => setMobileMenuPath(null)}
              aria-label="Close navigation menu"
              className="p-2 text-[#362d30] hover:text-[#a65561] transition-colors cursor-pointer bg-transparent border-0"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 320 512"
                className="w-4 h-6"
                fill="currentColor"
              >
                <path d="M193.94 256L296.5 153.44l21.15-21.15c3.12-3.12 3.12-8.19 0-11.31l-22.63-22.63c-3.12-3.12-8.19-3.12-11.31 0L160 222.06 36.29 98.34c-3.12-3.12-8.19-3.12-11.31 0L2.34 120.97c-3.12 3.12-3.12 8.19 0 11.31L126.06 256 2.34 379.71c-3.12 3.12-3.12 8.19 0 11.31l22.63 22.63c3.12 3.12 8.19 3.12 11.31 0L160 289.94 262.56 392.5l21.15 21.15c3.12 3.12 8.19 3.12 11.31 0l22.63-22.63c3.12-3.12 3.12-8.19 0-11.31L193.94 256z" />
              </svg>
            </button>
          </div>

          <ul className="flex-1 flex flex-col justify-center items-center gap-6 py-10 px-6 list-none m-0 text-center">
            <li>
              <Link
                href="/"
                onClick={() => setMobileMenuPath(null)}
                className="text-[1.25rem] font-medium tracking-[0.125rem] uppercase text-[#2d2d2d] hover:text-[#a65561]"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                onClick={() => setMobileMenuPath(null)}
                className="text-[1.25rem] font-medium tracking-[0.125rem] uppercase text-[#2d2d2d] hover:text-[#a65561]"
              >
                About
              </Link>
            </li>
            <li className="flex flex-col items-center">
              <div className="inline-flex items-center gap-2">
                <Link
                  href="/new-page"
                  onClick={() => setMobileMenuPath(null)}
                  className="text-[1.25rem] font-medium tracking-[0.125rem] uppercase text-[#2d2d2d] hover:text-[#a65561]"
                >
                  Portfolio
                </Link>
                <button
                  type="button"
                  onClick={() => setMobilePortfolioOpen((prev) => !prev)}
                  aria-expanded={mobilePortfolioOpen}
                  aria-label="Toggle portfolio categories"
                  className="p-1.5 text-[#362d30] hover:text-[#a65561] cursor-pointer bg-transparent border-0"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 256 512"
                    className={`w-3 h-4 transition-transform duration-200 ${
                      mobilePortfolioOpen ? "rotate-0" : "rotate-180"
                    }`}
                    fill="currentColor"
                  >
                    <path d="M136.5 185.1l116 117.8c4.7 4.7 4.7 12.3 0 17l-7.1 7.1c-4.7 4.7-12.3 4.7-17 0L128 224.7 27.6 326.9c-4.7 4.7-12.3 4.7-17 0l-7.1-7.1c-4.7-4.7-4.7-12.3 0-17l116-117.8c4.7-4.6 12.3-4.6 17 .1z" />
                  </svg>
                </button>
              </div>

              {mobilePortfolioOpen && (
                <ul className="mt-4 flex flex-col gap-3 list-none p-0">
                  {PORTFOLIO_CATEGORIES.map((category) => (
                    <li key={category.slug}>
                      <Link
                        href={category.href}
                        onClick={() => setMobileMenuPath(null)}
                        className="text-[0.875rem] font-medium tracking-[0.125rem] uppercase text-[#2d2d2d]/75 hover:text-[#a65561]"
                      >
                        {category.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
            <li>
              <Link
                href="/contact"
                onClick={() => setMobileMenuPath(null)}
                className="text-[1.25rem] font-medium tracking-[0.125rem] uppercase text-[#2d2d2d] hover:text-[#a65561]"
              >
                Contact
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
