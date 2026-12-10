import type { Metadata } from "next";
import Link from "next/link";
import { HeroBanner } from "@/components/HeroBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { getSiteMedia } from "@/lib/media-store";

export const metadata: Metadata = {
  title: "About - SAPT.CHITRA",
  description: "Everything you need to know about SAPT.CHITRA",
  openGraph: {
    siteName: "SAPT.CHITRA",
    title: "About - SAPT.CHITRA",
    description: "Everything you need to know about SAPT.CHITRA",
    type: "website",
  },
};

const FEATURED_PUBLICATIONS = [
  {
    name: "ArchDaily",
    href: "https://www.archdaily.com/photographer/ishita-sitwala-the-fishy-project",
  },
  {
    name: "YellowTraCE",
    href: "https://www.yellowtrace.com.au/md-apartment-ahmedabad-india-saransh-bohemian-residential-interior-design/",
  },
  {
    name: "domus web",
    href: "https://www.domusweb.it/en/design/2018/09/12/india-un-ufficio-per-avvocati-e-architetti.html",
  },
  {
    name: "Dezeen",
    href: "https://www.dezeen.com/2020/03/14/sarpanch-house-neogenesis-studi0261/",
  },
  {
    name: "Architecture Digest",
    href: "https://www.architecturaldigest.in/content/ad100-2020-the-definitive-list-of-100-most-influential-architects-and-interior-designers-in-india-part-3/",
  },
  {
    name: "Elle Decor",
    href: "http://elledecor.in/get-inspired/homes/studio-hinge-narrates-a-tale-of-lineage-through-this-pune-abode-with-a-global-design",
  },
  {
    name: "Beautifulhomes.in",
    href: "https://www.beautifulhomes.com/living/homes/a-modern-era-bungalow-in-ahmedabad-becomes-a-store-studio-and-cafe-for-clothing-brand-tilla.html",
  },
  { name: "Better Interiors", href: "#better-interiors" },
  { name: "Inside Outside", href: "#inside-outside" },
  { name: "Home Review", href: "#home-review" },
  { name: "Good Homes", href: "#good-homes" },
  { name: "Home & Design Trends", href: "#home-and-design-trends" },
];

export default async function AboutPage() {
  const media = await getSiteMedia();
  const aboutMedia = media.sections.about;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <HeroBanner
        titleLines={["Hello", "Y'all", "!"]}
        subtitle="Get to know me a little better"
        image={aboutMedia.heroImage}
        objectPosition={aboutMedia.heroObjectPosition}
        alt="SAR Residence photographed by SAPT.CHITRA"
      />

      {/* Main Content Blocks matching Pixieset Theme 4 */}
      <main className="flex-1 bg-white">
        {/* 1. Single Text Block */}
        <section className="py-[30px] sm:py-[40px] px-[15px] sm:px-[30px] md:px-[40px] xl:px-[60px]">
          <div className="max-w-[1200px] mx-auto">
            <div className="w-full md:w-10/12 lg:w-8/12 mx-auto">
              <h2
                className="text-[1.75rem] lg:text-[2rem] font-medium tracking-[0.031rem] lg:tracking-[0.031rem] leading-[1.2] lg:leading-[1.28] text-[#2d2d2d] mb-4"
                style={{
                  fontFamily:
                    'var(--font-barlow-condensed), "Barlow Condensed", sans-serif',
                }}
              >
                The story of a photographer
              </h2>

              <div className="space-y-4 text-[0.9357rem] lg:text-[1rem] font-normal leading-[2] text-[#3a3a3a]">
                <p className="m-0">
                  While Ishita Sitwala has studied architecture from renowned
                  institutes namely Bachelors Of Architecture from SCET, Surat
                  and Masters in Architecture from Cornell University, no later
                  than 3 years into the practice, she ventured into making a
                  career out of her love for photography.
                </p>
                <p className="m-0">
                  The passion for documenting and capturing&nbsp;buildings
                  budded quite early, while studying architecture, going back to
                  the basics of photography through Lomography and later in
                  Chicago, documenting each &amp; every building during her few
                  months there. But love inspired her to change her path
                  completely. Getting married to an educator who also happened
                  to be a marvelous photographer, Ravi Mistry, re-wrote the
                  success story for her.
                </p>
                <p className="m-0 text-justify">
                  It was at this time that a few college friends gave her her
                  first break at documenting their projects, one project led to
                  another&nbsp;but her eye for details fastened her the way
                  through this new field. She was lucky enough to have gotten
                  published quickly , got to document many privileged projects
                  with some fabulous architects and designers and she has not
                  looked back ever since.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Single Circular Portrait Block */}
        <section className="py-[30px] sm:py-[40px] px-[15px] sm:px-[30px] md:px-[40px] xl:px-[60px]">
          <div className="max-w-[1200px] mx-auto">
            <div className="w-full md:w-8/12 lg:w-6/12 mx-auto">
              <div className="relative w-full aspect-square rounded-full overflow-hidden bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={aboutMedia.portraitImage}
                  alt="Ishita Sitwala — SAPT.CHITRA"
                  className="absolute left-0 w-full h-auto"
                  style={{ top: "-5.18%" }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3. As Featured In (Vendor Links Style 1) */}
        <section className="py-[30px] sm:py-[40px] px-[15px] sm:px-[30px] md:px-[40px] xl:px-[60px]">
          <div className="py-[40px] md:py-[60px] lg:pt-[40px] lg:pb-[60px] sm:px-[30px] md:px-[40px] xl:px-[60px]">
            <div className="max-w-[1200px] mx-auto text-center">
              <p className="tfp-detail text-[#2d2d2d] mb-0 md:mb-[30px]">
                As featured in
              </p>

              <div className="flex flex-col md:flex-row md:flex-wrap items-center justify-center">
                {FEATURED_PUBLICATIONS.map((pub) => {
                  const isExternal = pub.href.startsWith("http");
                  return (
                    <div
                      key={pub.name}
                      className="mt-[40px] md:mt-[30px] md:mx-[30px]"
                    >
                      {isExternal ? (
                        <a
                          href={pub.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[1.25rem] lg:text-[1.375rem] font-medium tracking-[0.125rem] leading-[1.33] lg:leading-[1.18] uppercase text-[#3a3a3a] hover:text-[#a65561] transition-colors duration-200"
                          style={{
                            fontFamily:
                              'var(--font-barlow-condensed), "Barlow Condensed", sans-serif',
                          }}
                        >
                          {pub.name}
                        </a>
                      ) : (
                        <a
                          href={pub.href}
                          className="text-[1.25rem] lg:text-[1.375rem] font-medium tracking-[0.125rem] leading-[1.33] lg:leading-[1.18] uppercase text-[#3a3a3a] hover:text-[#a65561] transition-colors duration-200"
                          style={{
                            fontFamily:
                              'var(--font-barlow-condensed), "Barlow Condensed", sans-serif',
                          }}
                        >
                          {pub.name}
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Contact Me Button Block */}
        <section className="py-[30px] sm:py-[40px] px-[15px] sm:px-[30px] md:px-[40px] xl:px-[60px]">
          <div className="max-w-[1200px] mx-auto text-center">
            <Link
              href="/contact"
              className="tfp-button-pill bg-[#a65561] text-white hover:opacity-90"
            >
              Contact me
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
