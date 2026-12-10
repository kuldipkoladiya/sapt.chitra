import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HeroBanner } from "@/components/HeroBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { PortfolioGallery } from "@/components/PortfolioGallery";
import { ALL_CATEGORY_ROUTES } from "@/lib/site-data";
import { getSiteMedia } from "@/lib/media-store";
import type { PortfolioCategory } from "@/lib/media-types";

function findCategory(categories: PortfolioCategory[], slug: string) {
  return categories.find(
    (c) => c.slug.toLowerCase() === slug.toLowerCase()
  );
}

export function generateStaticParams() {
  return ALL_CATEGORY_ROUTES.map((category) => ({
    category: category.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const media = await getSiteMedia();
  const category = findCategory(media.categories, slug);
  if (!category) {
    return { title: "Portfolio - SAPT.CHITRA" };
  }
  const pageTitle = (category.heroTitleLines ?? [category.name]).join(" ");
  return {
    title: `${pageTitle} - SAPT.CHITRA`,
    description: category.description,
    openGraph: {
      siteName: "SAPT.CHITRA",
      title: `${pageTitle} - SAPT.CHITRA`,
      description: category.description,
      type: "website",
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;
  const media = await getSiteMedia();
  const category = findCategory(media.categories, slug);

  if (!category) {
    notFound();
  }

  const heroTitleLines = category.heroTitleLines ?? category.name.split(" ");

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <HeroBanner
        titleLines={heroTitleLines}
        image={category.coverImage}
        objectPosition={category.coverObjectPosition}
        alt={`${category.name} — SAPT.CHITRA`}
      />
      <main className="flex-1 bg-white">
        <PortfolioGallery category={category} />
      </main>
      <SiteFooter />
    </div>
  );
}
