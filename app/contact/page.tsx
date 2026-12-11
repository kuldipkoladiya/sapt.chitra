import type { Metadata } from "next";
import { HeroBanner } from "@/components/HeroBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactForm } from "@/components/ContactForm";
import { getSiteMedia } from "@/lib/media-store";
import { SOCIAL_LINKS } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Contact - SAPT.CHITRA",
  description: "Contact Ishita Sitwala of SAPT.CHITRA",
  openGraph: {
    siteName: "SAPT.CHITRA",
    title: "Contact - SAPT.CHITRA",
    description: "Contact Ishita Sitwala of SAPT.CHITRA",
    type: "website",
  },
};

export default async function ContactPage() {
  const media = await getSiteMedia();
  const contactMedia = media.sections.contact;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <HeroBanner
        titleLines={["Get", "in", "Touch"]}
        subtitle="Always excited to talk!"
        image={contactMedia.heroImage}
        alt="Get in Touch — SAPT.CHITRA"
        objectPosition={contactMedia.heroObjectPosition}
      />

      {/* Main Content Blocks matching Pixieset Theme 4 */}
      <main className="flex-1 bg-white">
        {/* 1. Single Text Block */}
        <section className="py-[30px] sm:py-[40px] px-[15px] sm:px-[30px] md:px-[40px] xl:px-[60px]">
          <div className="max-w-[1200px] mx-auto">
            <div className="w-full md:w-10/12 lg:w-8/12 mx-auto">
              <h2
                className="text-[1.75rem] lg:text-[2rem] font-medium tracking-[0.031rem] leading-[1.2] lg:leading-[1.28] text-[#2d2d2d] mb-4"
                style={{
                  fontFamily:
                    'var(--font-barlow-condensed), "Barlow Condensed", sans-serif',
                }}
              >
                Would love to hear from you !
              </h2>
              <p className="text-[0.9357rem] lg:text-[1rem] font-normal leading-[2] text-[#3a3a3a] m-0">
                Irrespective of whether you have a project to document or just
                want to talk about architecture and architecture photography in
                general or simply to say Hello, do give a shout out on{" "}
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#a65561] hover:opacity-80 transition-opacity"
                >
                  Instagram
                </a>{" "}
                or email on{" "}
                <a
                  href="mailto:ishi@saptchitra.com"
                  className="text-[#a65561] hover:opacity-80 transition-opacity"
                >
                  ishi@saptchitra.com
                </a>
              </p>
            </div>
          </div>
        </section>

        {/* 2. Contact Form Style 3 (Full-width #FCF6F5 band with centered white card) */}
        <section className="py-[30px] sm:py-[40px] px-[15px] sm:px-[30px] md:px-[40px] xl:px-[60px]">
          <div className="relative bg-[#FCF6F5] py-[70px] px-[15px]">
            <div className="max-w-[1200px] mx-auto">
              <div className="w-full md:w-8/12 mx-auto">
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
