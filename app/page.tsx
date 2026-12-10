import { SiteHeader } from "@/components/SiteHeader";
import { HeroSlider } from "@/components/HeroSlider";
import { SiteFooter } from "@/components/SiteFooter";
import { getSiteMedia } from "@/lib/media-store";

export default async function HomePage() {
  const media = await getSiteMedia();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <div className="relative w-full">
        <SiteHeader variant="overlay" />
        <HeroSlider slides={media.heroSlides} />
      </div>

      {/* Exact Pixieset Theme 4 block-spacer--size_lg */}
      <main className="bg-white">
        <div className="h-[30px] sm:h-[60px] lg:h-[120px] w-full bg-white" />
      </main>

      <SiteFooter />
    </div>
  );
}
