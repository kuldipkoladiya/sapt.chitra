export interface HeroSlide {
  id: string;
  titleLines: string[];
  subtitle: string;
  ctaHref?: string;
  ctaLabel?: string;
  image: string;
  objectPosition?: string;
  hasTint?: boolean;
}

export interface PortfolioProjectItem {
  title: string;
  location: string;
  architect: string;
  year: string;
  image: string;
  aspect: "landscape" | "portrait" | "wide";
  width?: number;
  height?: number;
}

export interface PortfolioCategory {
  slug: string;
  name: string;
  heroTitleLines?: string[];
  href: string;
  subtitle: string;
  description: string;
  coverImage: string;
  coverObjectPosition?: string;
  projects: PortfolioProjectItem[];
}

export interface PortfolioLinkBlock {
  title: string;
  subtitle?: string;
  href: string;
  image: string;
  objectPosition?: string;
}

export interface PageSectionsMedia {
  about: {
    heroImage: string;
    heroObjectPosition: string;
    portraitImage: string;
    portraitObjectPosition?: string;
    quoteBgImage?: string;
    quoteBgObjectPosition?: string;
    ctaLeftImage?: string;
    ctaCenterImage?: string;
    ctaRightImage?: string;
  };
  contact: {
    heroImage: string;
    heroObjectPosition: string;
  };
  portfolioOverview: {
    heroImage: string;
    heroObjectPosition: string;
  };
}

export interface BrandMedia {
  logoImage: string;
  faviconImage: string;
}

export interface SiteMediaConfig {
  version: number;
  updatedAt: string;
  brand: BrandMedia;
  heroSlides: HeroSlide[];
  sections: PageSectionsMedia;
  portfolioLinkBlocks: PortfolioLinkBlock[];
  categories: PortfolioCategory[];
}

export interface MediaAssetItem {
  url: string;
  name: string;
  publicId?: string;
  source: "cloudinary" | "uploaded" | "builtin";
  size?: number;
  createdAt?: string;
}

export interface StorageStatusInfo {
  configBackend: "upstash-kv" | "cloudinary-raw" | "local-fs" | "ephemeral-readonly";
  imageBackend: "cloudinary" | "local-fs" | "ephemeral-readonly";
  isVercel: boolean;
  cloudinaryConfigured: boolean;
  kvConfigured: boolean;
}
