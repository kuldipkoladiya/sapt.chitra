import type { Metadata } from "next";
import Link from "next/link";
import { HeroBanner } from "@/components/HeroBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { getSiteMedia } from "@/lib/media-store";

export const metadata: Metadata = {
  title: "Portfolio - SAPT.CHITRA",
  description:
    "Selected Photographs of all Projects photographed by SAPT.CHITRA",
  openGraph: {
    siteName: "SAPT.CHITRA",
    title: "Portfolio - SAPT.CHITRA",
    description:
      "Selected Photographs of all Projects photographed by SAPT.CHITRA",
    type: "website",
  },
};

export async function PortfolioOverviewContent() {
  const media = await getSiteMedia();
  const overviewMedia = media.sections.portfolioOverview;
  const linkBlocks = media.portfolioLinkBlocks;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <HeroBanner
        titleLines={["PORTFOLIO", "LINKS"]}
        image={overviewMedia.heroImage}
        objectPosition={overviewMedia.heroObjectPosition}
        alt="CoLab Studio Office — SAPT.CHITRA"
      />

      {/* Full-Width Stacked Feature Photo Link Blocks with clean uniform vertical white gaps */}
      <main className="flex-1 bg-white">
        {linkBlocks.map((item, idx) => (
          <div
            key={item.href}
            className={
              idx < linkBlocks.length - 1
                ? "w-full mb-[30px] md:mb-[40px]"
                : "w-full mb-0"
            }
          >
            <div className="relative overflow-hidden w-full">
              <Link href={item.href} className="group block relative w-full">
                <div className="relative w-full h-[525px] lg:h-[600px] min-[1800px]:h-[700px] overflow-hidden bg-[#1a1817]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    style={{ objectPosition: item.objectPosition ?? "50% 50%" }}
                    loading={idx < 2 ? "eager" : "lazy"}
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/25 transition-colors duration-200" />
                </div>

                <div className="absolute top-[40px] bottom-[40px] left-[30px] right-[30px] md:left-[5vw] md:right-[5vw] lg:top-[60px] lg:bottom-[60px] lg:max-w-[825px] flex flex-col justify-between pointer-events-none">
                  <p className="tfp-detail text-white m-0">
                    {item.subtitle ?? ""}
                  </p>

                  <h2
                    className="text-[2.25rem] lg:text-[2.5rem] font-medium tracking-[0.063rem] lg:tracking-[0.031rem] leading-[1.2] lg:leading-[1.35] text-white m-0"
                    style={{
                      fontFamily:
                        'var(--font-barlow-condensed), "Barlow Condensed", sans-serif',
                    }}
                  >
                    {item.title}
                  </h2>

                  <div>
                    <span className="ps-arrow ps-arrow--right ps-arrow--xl text-white group-hover:opacity-100" />
                  </div>
                </div>
              </Link>
            </div>
          </div>
        ))}
      </main>

      <SiteFooter />
    </div>
  );
}

export default function PortfolioOverviewPage() {
  return <PortfolioOverviewContent />;
}
