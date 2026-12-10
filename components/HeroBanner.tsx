import { SiteHeader } from "@/components/SiteHeader";

interface HeroBannerProps {
  titleLines: string[];
  subtitle?: string;
  image: string;
  alt: string;
  objectPosition?: string;
}

export function HeroBanner({
  titleLines,
  subtitle,
  image,
  alt,
  objectPosition = "50% 50%",
}: HeroBannerProps) {
  return (
    <div className="w-full bg-white pb-[30px] md:pb-[40px]">
      <div className="relative w-full">
        <SiteHeader variant="overlay" />

        <section
          aria-label={titleLines.join(" ")}
          className="relative w-full h-[66vh] min-h-[600px] overflow-hidden bg-[#1a1817]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image}
            alt={alt}
            className="w-full h-full object-cover"
            style={{ objectPosition }}
            loading="eager"
          />
          <div className="absolute inset-0 bg-black/15" />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(to bottom, rgba(0,0,0,0.24) 0%, rgba(0,0,0,0.04) 42%, rgba(0,0,0,0.22) 100%)",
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
                {titleLines.map((word, idx) => (
                  <span key={`${word}-${idx}`} className="inline-block">
                    {word}
                    {idx < titleLines.length - 1 ? "\u00A0" : ""}
                  </span>
                ))}
              </h1>

              {subtitle && (
                <p className="tfp-subtitle text-white mt-[20px] mb-0">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
