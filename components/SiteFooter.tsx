"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PORTFOLIO_CATEGORIES, SOCIAL_LINKS } from "@/lib/site-data";

export function SiteFooter() {
  const pathname = usePathname();
  const [portfolioExpanded, setPortfolioExpanded] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navLinkClass = (active: boolean) =>
    [
      "tfp-nav-link px-[10px] py-1 transition-opacity duration-200",
      active
        ? "text-[#a65561]"
        : "text-[#3a3a3a] hover:opacity-75",
    ].join(" ");

  return (
    <footer className="bg-white py-[60px] px-4 sm:px-[30px] md:px-[40px] xl:px-[60px] flex justify-center">
      <div className="w-full max-w-[1200px] flex flex-col items-center">
        {/* Social Links */}
        <div className="mb-[40px] flex items-center justify-center gap-[20px]">
          <a
            href={SOCIAL_LINKS.facebook}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="SAPT.CHITRA on Facebook"
            className="text-[#a65561] hover:opacity-80 transition-opacity duration-200"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 320 512"
              className="w-[10px] h-[16px]"
              fill="currentColor"
            >
              <path d="M80 299.3V512H196V299.3h86.5l18-97.8H196V166.9c0-51.7 20.3-71.5 72.7-71.5c16.3 0 29.4 .4 37 1.2V7.9C291.4 4 256.4 0 236.2 0C129.3 0 80 50.5 80 159.4v42.1H14v97.8H80z" />
            </svg>
          </a>
          <a
            href={SOCIAL_LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="SAPT.CHITRA on Instagram"
            className="text-[#a65561] hover:opacity-80 transition-opacity duration-200"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 448 512"
              className="w-[14px] h-[16px]"
              fill="currentColor"
            >
              <path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" />
            </svg>
          </a>
        </div>

        {/* Footer Navigation */}
        <nav aria-label="Footer Navigation" className="mb-[40px] w-full">
          <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 list-none m-0 p-0">
            <li>
              <Link href="/" className={navLinkClass(pathname === "/")}>
                Home
              </Link>
            </li>
            <li>
              <Link href="/about" className={navLinkClass(pathname === "/about")}>
                About
              </Link>
            </li>
            <li className="inline-flex items-center">
              <Link
                href="/new-page"
                className={navLinkClass(pathname === "/new-page")}
              >
                Portfolio
              </Link>
              <button
                type="button"
                onClick={() => setPortfolioExpanded((prev) => !prev)}
                aria-expanded={portfolioExpanded}
                aria-label="Toggle portfolio category links"
                className="p-1.5 -ml-1 text-[#3a3a3a] hover:text-[#a65561] transition-colors cursor-pointer bg-transparent border-0"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 320 512"
                  className={`w-[10px] h-[13px] transition-transform duration-200 ${
                    portfolioExpanded ? "rotate-180" : "rotate-0"
                  }`}
                  fill="currentColor"
                >
                  <path d="M151.5 347.8L3.5 201c-4.7-4.7-4.7-12.3 0-17l19.8-19.8c4.7-4.7 12.3-4.7 17 0L160 282.7l119.7-118.5c4.7-4.7 12.3-4.7 17 0l19.8 19.8c4.7 4.7 4.7 12.3 0 17l-148 146.8c-4.7 4.7-12.3 4.7-17 0z" />
                </svg>
              </button>
            </li>
            <li>
              <Link
                href="/contact"
                className={navLinkClass(pathname === "/contact")}
              >
                Contact
              </Link>
            </li>
          </ul>

          {/* Collapsible Footer Portfolio Drawer */}
          {portfolioExpanded && (
            <ul className="mt-5 flex flex-col items-center gap-4 list-none p-0 m-0">
              {PORTFOLIO_CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={category.href}
                    className="text-[0.8125rem] font-medium tracking-[0.125rem] uppercase text-[#3a3a3a]/60 hover:text-[#3a3a3a] transition-opacity duration-200"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </nav>

        {/* Copyright */}
        <div className="mb-[40px] md:mb-[60px] text-center">
          <p className="text-[0.75rem] md:text-[0.875rem] tracking-[0.031rem] leading-[1.33] text-[#3a3a3a] m-0">
            All content Copyright © 2026 SAPT.CHITRA
          </p>
        </div>

        {/* Scroll-to-Top Arrow */}
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="p-2 text-[#3a3a3a] hover:opacity-60 transition-opacity duration-200 cursor-pointer bg-transparent border-0"
        >
          <span className="ps-arrow ps-arrow--md ps-arrow--up text-[#3a3a3a]" />
        </button>
      </div>
    </footer>
  );
}
