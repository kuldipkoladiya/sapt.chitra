import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getSiteMedia } from "@/lib/media-store";

export const metadata: Metadata = {
  title: "About - SAPT.CHITRA",
  description:
    "Meet Malay Makwana, architect-turned-photographer and founder of SAPT.CHITRA, documenting architecture and interiors across India.",
  openGraph: {
    siteName: "SAPT.CHITRA",
    title: "About - SAPT.CHITRA",
    description:
      "Meet Malay Makwana, architect-turned-photographer and founder of SAPT.CHITRA, documenting architecture and interiors across India.",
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
    name: "Domus Web",
    href: "https://www.domusweb.it/en/design/2018/09/12/india-un-ufficio-per-avvocati-e-architetti.html",
  },
  {
    name: "Dezeen",
    href: "https://www.dezeen.com/2020/03/14/sarpanch-house-neogenesis-studi0261/",
  },
  {
    name: "Architectural Digest",
    href: "https://www.architecturaldigest.in/content/ad100-2020-the-definitive-list-of-100-most-influential-architects-and-interior-designers-in-india-part-3/",
  },
  {
    name: "Elle Decor",
    href: "http://elledecor.in/get-inspired/homes/studio-hinge-narrates-a-tale-of-lineage-through-this-pune-abode-with-a-global-design",
  },
  {
    name: "BeautifulHomes.in",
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
      {/* 1. Full-Width Top Hero Image with Overlay Header */}
      <div className="relative w-full">
        <SiteHeader variant="overlay" />
        <section
          aria-label="About SAPT.CHITRA"
          className="relative w-full h-[100dvh] min-h-[560px] overflow-hidden bg-[#1a1817]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={aboutMedia.heroImage}
            alt="Architectural space photographed by SAPT.CHITRA"
            className="w-full h-full object-cover"
            style={{ objectPosition: aboutMedia.heroObjectPosition }}
            loading="eager"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(to bottom, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0.36) 100%)",
            }}
          />

          <div
            className="
              absolute left-0 right-0 bottom-[80px] z-20
              sm:left-[45px] sm:right-[45px]
              md:left-[55px] md:right-[55px]
              xl:left-[75px] xl:right-[75px]
              min-h-[25%] flex items-end lg:items-center justify-center
            "
          >
            <div className="w-full max-w-[900px] mx-auto text-center px-4">
              <h1 className="tfp-hero-title text-white m-0">
                About the Studio
              </h1>
              <p className="tfp-subtitle text-white mt-[20px] mb-0">
                Architecture &amp; Interior Photography · Ahmedabad &amp; Beyond
              </p>
            </div>
          </div>
        </section>
      </div>

      <main className="flex-1 bg-white">
        {/* 2. Asymmetric Bio Block: warm cream #F5EFE6 box + overlapping portrait */}
        <section className="py-[50px] md:py-[85px] px-[15px] sm:px-[30px] md:px-[40px] xl:px-[75px]">
          <div className="max-w-[1280px] mx-auto relative">
            {/* Desktop accent backdrop spanning upper half behind portrait & heading */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute inset-x-0 top-0 h-[56%] bg-[#F5EFE6]/25 border border-[#E2D9CC]/25"
            />

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 lg:gap-14 items-start md:px-10 lg:px-14 md:pt-12">
              {/* Mobile Heading Banner */}
              <div className="md:hidden bg-[#F5EFE6]/25 border border-[#E2D9CC]/25 p-6">
                <h2 className="tfp-heading-display text-[2rem] tracking-[0.06rem] uppercase text-[#2d2d2d] m-0">
                  Hi, I am Malay Makwana
                </h2>
                <p className="tfp-subtitle text-[#C4900E] mt-2.5 mb-0">
                  Architecture &amp; Interior Photographer
                </p>
              </div>

              {/* Left Column: Tall Vertical Portrait overlapping out of the cream box */}
              <div className="md:col-span-5">
                <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#EFEAD8] border border-[#F5EFE6]/25">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={aboutMedia.portraitImage}
                    alt="Malay Makwana — SAPT.CHITRA"
                    className="w-full h-full object-cover"
                    style={{
                      objectPosition:
                        aboutMedia.portraitObjectPosition ?? "50% 25%",
                    }}
                    loading="eager"
                  />
                </div>
              </div>

              {/* Right Column: Upper heading inside accent box + Lower bio on white */}
              <div className="md:col-span-7 flex flex-col">
                <div className="hidden md:flex flex-col justify-center min-h-[220px] lg:min-h-[250px] pb-6 lg:pb-8">
                  <h2 className="tfp-heading-display text-[2.125rem] lg:text-[2.625rem] tracking-[0.06rem] leading-[1.16] uppercase text-[#2d2d2d] m-0">
                    Hi, I am Malay Makwana
                  </h2>
                  <p className="tfp-subtitle text-[#C4900E] mt-3 mb-0">
                    Architecture &amp; Interior Photographer
                  </p>
                </div>

                <div className="md:pt-8 space-y-4 text-[0.95rem] lg:text-[1rem] font-normal leading-[1.95] text-[#3a3a3a]">
                  <p className="m-0">
                    Having studied architecture at SCET, Surat and completed a
                    Master of Architecture from Cornell University, I spent
                    three years in architectural practice before turning my
                    lifelong love for photography into my full-time craft.
                  </p>
                  <p className="m-0">
                    My passion for documenting buildings began early with
                    Lomography and later grew in Chicago, photographing landmark
                    structures across the city. Encouraged by my partner Ravi
                    Mistry, an educator and accomplished photographer, and
                    trusted by college friends with my earliest commissions,
                    each project led to another — culminating in{" "}
                    <strong className="font-medium text-[#2d2d2d]">
                      SAPT.CHITRA
                    </strong>
                    . Today I collaborate with architects, interior designers,
                    and hospitality brands across India, with features in
                    Architectural Digest, Dezeen, ArchDaily, Elle Decor, and
                    Domus Web.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Full-Width Dark-Overlay Quote Banner */}
        <section
          aria-label="Studio Philosophy"
          className="relative w-full min-h-[500px] md:min-h-[640px] flex items-end overflow-hidden bg-[#1a1817] pt-[160px] pb-[56px] md:pt-[240px] md:pb-[80px] px-[20px] sm:px-[40px]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={aboutMedia.quoteBgImage ?? "/images/slide-02.jpg"}
            alt="Architectural facade in morning light"
            className="absolute inset-0 w-full h-full object-cover"
            style={{
              objectPosition: aboutMedia.quoteBgObjectPosition ?? "50% 50%",
            }}
            loading="lazy"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.64)" }}
          />

          <div className="relative z-10 w-full max-w-[940px] mx-auto text-center text-white">
            <blockquote className="m-0">
              <p className="text-[1.125rem] sm:text-[1.3rem] lg:text-[1.45rem] font-medium leading-[1.65] tracking-[0.015rem] text-white m-0">
                &ldquo;Architecture is the language of design, and photography
                is the art of translating it. Every line, texture, and shadow
                carries a story worth preserving — transforming spaces into
                visuals that speak of clarity, warmth, and lasting
                detail.&rdquo;
              </p>
              <footer className="mt-5 text-[0.9375rem] lg:text-[1rem] font-normal tracking-[0.06rem] text-white/95">
                — Malay Makwana
              </footer>
            </blockquote>
          </div>
        </section>

        {/* 4. Featured On Editorial Grid */}
        <section className="bg-white py-[65px] md:py-[90px] px-[15px] sm:px-[30px] md:px-[40px] xl:px-[75px]">
          <div className="max-w-[1100px] mx-auto text-center">
            <p className="tfp-detail text-[#C4900E] tracking-[0.25rem] mb-10 md:mb-12 mt-0">
              Featured On
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-y-8 gap-x-6 items-center justify-items-center">
              {FEATURED_PUBLICATIONS.map((pub) => {
                const isExternal = pub.href.startsWith("http");
                return (
                  <a
                    key={pub.name}
                    href={pub.href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className="text-[1.05rem] md:text-[1.15rem] font-medium tracking-[0.14rem] leading-[1.35] uppercase text-[#2d2d2d] hover:text-[#C4900E] transition-colors duration-200"
                    style={{
                      fontFamily:
                        'var(--font-barlow-condensed), "Barlow Condensed", sans-serif',
                    }}
                  >
                    {pub.name}
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Three-Photo Staggered CTA Collage ("Let's Connect") */}
        <section className="bg-white pb-[70px] md:pb-[100px] pt-[10px] px-[15px] sm:px-[30px] md:px-[40px] xl:px-[75px]">
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-center">
            {/* Mobile flanking photos pair */}
            <div className="grid grid-cols-2 gap-4 md:hidden">
              <div className="aspect-[2/3] w-full overflow-hidden bg-[#EFEAD8]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={aboutMedia.ctaLeftImage ?? "/images/slide-09.jpg"}
                  alt="Architectural detail — SAPT.CHITRA"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="aspect-[2/3] w-full overflow-hidden bg-[#EFEAD8]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={aboutMedia.ctaRightImage ?? "/images/slide-08.jpg"}
                  alt="Analogue architectural study — SAPT.CHITRA"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Desktop Left Vertical Photo (staggered higher) */}
            <div className="hidden md:block md:col-span-3 md:self-start md:mt-10">
              <div className="aspect-[2/3] w-full overflow-hidden bg-[#EFEAD8]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={aboutMedia.ctaLeftImage ?? "/images/slide-09.jpg"}
                  alt="Architectural detail — SAPT.CHITRA"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Center Tall Hero CTA Card */}
            <div className="md:col-span-6 relative min-h-[460px] md:min-h-[600px] overflow-hidden bg-[#1a1817] flex items-center justify-center p-8 sm:p-12 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={aboutMedia.ctaCenterImage ?? "/images/slide-01.jpg"}
                alt="Architectural courtyard — SAPT.CHITRA"
                className="absolute inset-0 w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/55" />

              <div className="relative z-10 max-w-[440px] mx-auto text-white">
                <h2 className="tfp-heading-display text-[2.25rem] lg:text-[2.75rem] tracking-[0.06rem] uppercase text-white m-0">
                  Let&apos;s Connect
                </h2>
                <p className="text-[0.95rem] lg:text-[1rem] font-normal leading-[1.85] text-white/90 mt-4 mb-8">
                  I work with architects, designers, and brands to create
                  imagery that highlights the beauty of architecture and
                  interiors. If you&apos;re looking to showcase your project
                  with timeless visuals, I&apos;d love to collaborate.
                </p>
                <Link
                  href="/contact"
                  className="tfp-button-pill bg-white text-[#2d2d2d] hover:bg-[#E5B324] hover:text-[#1a1817]"
                >
                  Contact me
                </Link>
              </div>
            </div>

            {/* Desktop Right Vertical Photo (staggered lower) */}
            <div className="hidden md:block md:col-span-3 md:self-end md:mb-10">
              <div className="aspect-[2/3] w-full overflow-hidden bg-[#EFEAD8]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={aboutMedia.ctaRightImage ?? "/images/slide-08.jpg"}
                  alt="Analogue architectural study — SAPT.CHITRA"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
