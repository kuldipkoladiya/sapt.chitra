import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import {
  ALL_CATEGORY_ROUTES,
  HERO_SLIDES,
  PORTFOLIO_LINK_BLOCKS,
} from "@/lib/site-data";
import type {
  MediaAssetItem,
  SiteMediaConfig,
  StorageStatusInfo,
} from "@/lib/media-types";
import {
  deleteCloudinaryAsset,
  extractCloudinaryPublicId,
  isCloudinaryConfigured,
  listCloudinaryAssets,
  readConfigFromCloudinary,
  writeConfigToCloudinary,
} from "@/lib/cloudinary";
import { isKvConfigured, readConfigFromKv, writeConfigToKv } from "@/lib/kv-store";

export type { MediaAssetItem };

const DATA_DIR = path.join(process.cwd(), "data");
const MEDIA_FILE_PATH = path.join(DATA_DIR, "site-media.json");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const PUBLIC_IMAGES_DIR = path.join(process.cwd(), "public", "images");

let writeQueue: Promise<unknown> = Promise.resolve();

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export function getStorageStatus(): StorageStatusInfo {
  const isVercel = process.env.VERCEL === "1";
  const kvConfigured = isKvConfigured();
  const cloudinaryConfigured = isCloudinaryConfigured();

  const configBackend: StorageStatusInfo["configBackend"] = kvConfigured
    ? "upstash-kv"
    : cloudinaryConfigured
    ? "cloudinary-raw"
    : isVercel
    ? "ephemeral-readonly"
    : "local-fs";

  const imageBackend: StorageStatusInfo["imageBackend"] = cloudinaryConfigured
    ? "cloudinary"
    : isVercel
    ? "ephemeral-readonly"
    : "local-fs";

  return {
    configBackend,
    imageBackend,
    isVercel,
    cloudinaryConfigured,
    kvConfigured,
  };
}

export function getDefaultSiteMedia(): SiteMediaConfig {
  return {
    version: 1,
    updatedAt: new Date(0).toISOString(),
    brand: {
      logoImage: "/images/logo.png",
      faviconImage: "/images/favicon.png",
    },
    heroSlides: HERO_SLIDES.map((s) => ({
      ...s,
      titleLines: [...s.titleLines],
    })),
    sections: {
      about: {
        heroImage: "/images/about-banner.jpg",
        heroObjectPosition: "50% 50%",
        portraitImage: "/images/ishita-portrait.jpg",
        portraitObjectPosition: "50% 25%",
        quoteBgImage: "/images/slide-02.jpg",
        quoteBgObjectPosition: "50% 50%",
        ctaLeftImage: "/images/slide-09.jpg",
        ctaCenterImage: "/images/slide-01.jpg",
        ctaRightImage: "/images/slide-08.jpg",
      },
      contact: {
        heroImage: "/images/contact-banner.jpg",
        heroObjectPosition: "51% 65%",
      },
      portfolioOverview: {
        heroImage: "/images/portfolio-banner.jpg",
        heroObjectPosition: "50% 50%",
      },
    },
    portfolioLinkBlocks: PORTFOLIO_LINK_BLOCKS.map((b) => ({
      ...b,
      objectPosition: "50% 50%",
    })),
    categories: ALL_CATEGORY_ROUTES.map((cat) => ({
      ...cat,
      coverObjectPosition: cat.coverObjectPosition ?? "50% 50%",
      heroTitleLines: cat.heroTitleLines ? [...cat.heroTitleLines] : undefined,
      projects: cat.projects.map((p) => ({ ...p })),
    })),
  };
}

function isValidImagePath(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith("/images/") ||
    trimmed.startsWith("/api/uploads/") ||
    trimmed.startsWith("https://")
  );
}

function sanitizeObjectPosition(value: unknown, fallback = "50% 50%"): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (/^\d{1,3}%\s+\d{1,3}%$/.test(trimmed)) return trimmed;
  return fallback;
}

export function normalizeSiteMediaConfig(raw: unknown): SiteMediaConfig {
  const defaults = getDefaultSiteMedia();
  if (!raw || typeof raw !== "object") return defaults;

  const data = raw as Partial<SiteMediaConfig>;

  const brand = {
    logoImage: isValidImagePath(data.brand?.logoImage)
      ? data.brand.logoImage
      : defaults.brand.logoImage,
    faviconImage: isValidImagePath(data.brand?.faviconImage)
      ? data.brand.faviconImage
      : defaults.brand.faviconImage,
  };

  const heroSlides =
    Array.isArray(data.heroSlides) && data.heroSlides.length > 0
      ? data.heroSlides.map((slide, idx) => {
          const fallback = defaults.heroSlides[idx] ?? defaults.heroSlides[0];
          return {
            id:
              typeof slide?.id === "string" && slide.id.trim()
                ? slide.id.trim()
                : String(idx + 1).padStart(2, "0"),
            titleLines:
              Array.isArray(slide?.titleLines) && slide.titleLines.length > 0
                ? slide.titleLines.map((t) => String(t))
                : fallback.titleLines,
            subtitle:
              typeof slide?.subtitle === "string"
                ? slide.subtitle
                : fallback.subtitle,
            ctaHref:
              typeof slide?.ctaHref === "string" && slide.ctaHref.trim()
                ? slide.ctaHref.trim()
                : undefined,
            ctaLabel:
              typeof slide?.ctaLabel === "string" && slide.ctaLabel.trim()
                ? slide.ctaLabel.trim()
                : undefined,
            image: isValidImagePath(slide?.image)
              ? slide.image
              : fallback.image,
            objectPosition: sanitizeObjectPosition(
              slide?.objectPosition,
              fallback.objectPosition ?? "50% 50%"
            ),
            hasTint: Boolean(slide?.hasTint),
          };
        })
      : defaults.heroSlides;

  const sections = {
    about: {
      heroImage: isValidImagePath(data.sections?.about?.heroImage)
        ? data.sections.about.heroImage
        : defaults.sections.about.heroImage,
      heroObjectPosition: sanitizeObjectPosition(
        data.sections?.about?.heroObjectPosition,
        defaults.sections.about.heroObjectPosition
      ),
      portraitImage: isValidImagePath(data.sections?.about?.portraitImage)
        ? data.sections.about.portraitImage
        : defaults.sections.about.portraitImage,
      portraitObjectPosition: sanitizeObjectPosition(
        data.sections?.about?.portraitObjectPosition,
        defaults.sections.about.portraitObjectPosition ?? "50% 25%"
      ),
      quoteBgImage: isValidImagePath(data.sections?.about?.quoteBgImage)
        ? data.sections.about.quoteBgImage
        : defaults.sections.about.quoteBgImage,
      quoteBgObjectPosition: sanitizeObjectPosition(
        data.sections?.about?.quoteBgObjectPosition,
        defaults.sections.about.quoteBgObjectPosition ?? "50% 50%"
      ),
      ctaLeftImage: isValidImagePath(data.sections?.about?.ctaLeftImage)
        ? data.sections.about.ctaLeftImage
        : defaults.sections.about.ctaLeftImage,
      ctaCenterImage: isValidImagePath(data.sections?.about?.ctaCenterImage)
        ? data.sections.about.ctaCenterImage
        : defaults.sections.about.ctaCenterImage,
      ctaRightImage: isValidImagePath(data.sections?.about?.ctaRightImage)
        ? data.sections.about.ctaRightImage
        : defaults.sections.about.ctaRightImage,
    },
    contact: {
      heroImage: isValidImagePath(data.sections?.contact?.heroImage)
        ? data.sections.contact.heroImage
        : defaults.sections.contact.heroImage,
      heroObjectPosition: sanitizeObjectPosition(
        data.sections?.contact?.heroObjectPosition,
        defaults.sections.contact.heroObjectPosition
      ),
    },
    portfolioOverview: {
      heroImage: isValidImagePath(data.sections?.portfolioOverview?.heroImage)
        ? data.sections.portfolioOverview.heroImage
        : defaults.sections.portfolioOverview.heroImage,
      heroObjectPosition: sanitizeObjectPosition(
        data.sections?.portfolioOverview?.heroObjectPosition,
        defaults.sections.portfolioOverview.heroObjectPosition
      ),
    },
  };

  const portfolioLinkBlocks =
    Array.isArray(data.portfolioLinkBlocks) &&
    data.portfolioLinkBlocks.length > 0
      ? data.portfolioLinkBlocks.map((block, idx) => {
          const fallback =
            defaults.portfolioLinkBlocks[idx] ??
            defaults.portfolioLinkBlocks[0];
          return {
            title:
              typeof block?.title === "string" && block.title.trim()
                ? block.title
                : fallback.title,
            subtitle:
              typeof block?.subtitle === "string" && block.subtitle.trim()
                ? block.subtitle
                : undefined,
            href:
              typeof block?.href === "string" && block.href.trim()
                ? block.href.trim()
                : fallback.href,
            image: isValidImagePath(block?.image)
              ? block.image
              : fallback.image,
            objectPosition: sanitizeObjectPosition(
              block?.objectPosition,
              fallback.objectPosition ?? "50% 50%"
            ),
          };
        })
      : defaults.portfolioLinkBlocks;

  const incomingCategories = Array.isArray(data.categories)
    ? data.categories
    : [];

  const categories = defaults.categories.map((defaultCat) => {
    const match = incomingCategories.find(
      (c) => c?.slug?.toLowerCase() === defaultCat.slug.toLowerCase()
    );
    if (!match) return defaultCat;

    const projects = Array.isArray(match.projects)
      ? match.projects
          .filter((p) => p && isValidImagePath(p.image))
          .map((p) => ({
            title: typeof p.title === "string" ? p.title : "",
            location: typeof p.location === "string" ? p.location : "",
            architect: typeof p.architect === "string" ? p.architect : "",
            year: typeof p.year === "string" ? p.year : "",
            image: p.image,
            aspect:
              p.aspect === "portrait" || p.aspect === "wide"
                ? p.aspect
                : ("landscape" as const),
            width:
              typeof p.width === "number" && p.width > 0 ? p.width : undefined,
            height:
              typeof p.height === "number" && p.height > 0
                ? p.height
                : undefined,
          }))
      : defaultCat.projects;

    return {
      ...defaultCat,
      coverImage: isValidImagePath(match.coverImage)
        ? match.coverImage
        : defaultCat.coverImage,
      coverObjectPosition: sanitizeObjectPosition(
        match.coverObjectPosition,
        defaultCat.coverObjectPosition ?? "50% 50%"
      ),
      projects,
    };
  });

  return {
    version: 1,
    updatedAt:
      typeof data.updatedAt === "string"
        ? data.updatedAt
        : new Date().toISOString(),
    brand,
    heroSlides,
    sections,
    portfolioLinkBlocks,
    categories,
  };
}

async function ensureLocalDirs(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

async function atomicWriteJson(
  filePath: string,
  data: SiteMediaConfig
): Promise<void> {
  await ensureLocalDirs();
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmpPath, filePath);
}

async function persistNormalizedConfig(
  normalized: SiteMediaConfig
): Promise<void> {
  const status = getStorageStatus();
  const serialized = JSON.stringify(normalized, null, 2);

  if (status.configBackend === "upstash-kv") {
    await writeConfigToKv(serialized);
    return;
  }

  if (status.configBackend === "cloudinary-raw") {
    await writeConfigToCloudinary(serialized);
    return;
  }

  if (status.configBackend === "ephemeral-readonly") {
    throw new Error(
      "Cloud storage is required on Vercel. Configure CLOUDINARY_* or UPSTASH_REDIS_REST_* / KV_REST_API_* environment variables."
    );
  }

  await enqueueWrite(() => atomicWriteJson(MEDIA_FILE_PATH, normalized));
}

export async function readSiteMediaUncached(): Promise<SiteMediaConfig> {
  const status = getStorageStatus();

  if (status.configBackend === "upstash-kv") {
    try {
      const remote = await readConfigFromKv();
      if (remote) return normalizeSiteMediaConfig(remote);
      const defaults = getDefaultSiteMedia();
      await writeConfigToKv(JSON.stringify(defaults, null, 2));
      return defaults;
    } catch (err) {
      console.error("KV read error, falling back to defaults:", err);
      return getDefaultSiteMedia();
    }
  }

  if (status.configBackend === "cloudinary-raw") {
    try {
      const remote = await readConfigFromCloudinary();
      if (remote) return normalizeSiteMediaConfig(remote);
      const defaults = getDefaultSiteMedia();
      await writeConfigToCloudinary(JSON.stringify(defaults, null, 2));
      return defaults;
    } catch (err) {
      console.error("Cloudinary config read error, falling back to defaults:", err);
      return getDefaultSiteMedia();
    }
  }

  if (status.configBackend === "ephemeral-readonly") {
    return getDefaultSiteMedia();
  }

  try {
    const content = await fs.readFile(MEDIA_FILE_PATH, "utf8");
    return normalizeSiteMediaConfig(JSON.parse(content));
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      const defaults = getDefaultSiteMedia();
      await enqueueWrite(() => atomicWriteJson(MEDIA_FILE_PATH, defaults));
      return defaults;
    }
    throw err;
  }
}

export async function getSiteMedia(): Promise<SiteMediaConfig> {
  "use cache";
  cacheTag("site-media");
  cacheLife("max");
  return readSiteMediaUncached();
}

export function collectReferencedImageUrls(
  config: SiteMediaConfig
): Set<string> {
  const urls = new Set<string>();
  urls.add(config.brand.logoImage);
  urls.add(config.brand.faviconImage);
  for (const slide of config.heroSlides) {
    urls.add(slide.image);
  }
  urls.add(config.sections.about.heroImage);
  urls.add(config.sections.about.portraitImage);
  if (config.sections.about.quoteBgImage) {
    urls.add(config.sections.about.quoteBgImage);
  }
  if (config.sections.about.ctaLeftImage) {
    urls.add(config.sections.about.ctaLeftImage);
  }
  if (config.sections.about.ctaCenterImage) {
    urls.add(config.sections.about.ctaCenterImage);
  }
  if (config.sections.about.ctaRightImage) {
    urls.add(config.sections.about.ctaRightImage);
  }
  urls.add(config.sections.contact.heroImage);
  urls.add(config.sections.portfolioOverview.heroImage);
  for (const block of config.portfolioLinkBlocks) {
    urls.add(block.image);
  }
  for (const cat of config.categories) {
    urls.add(cat.coverImage);
    for (const proj of cat.projects) {
      urls.add(proj.image);
    }
  }
  return urls;
}

async function cleanupUnreferencedAssets(
  previousConfig: SiteMediaConfig,
  nextConfig: SiteMediaConfig
): Promise<number> {
  const prevUrls = collectReferencedImageUrls(previousConfig);
  const nextUrls = collectReferencedImageUrls(nextConfig);
  let deletedCount = 0;

  for (const url of prevUrls) {
    if (nextUrls.has(url)) continue;

    const publicId = extractCloudinaryPublicId(url);
    if (publicId) {
      try {
        const ok = await deleteCloudinaryAsset(publicId);
        if (ok) deletedCount += 1;
      } catch (err) {
        console.error(`Failed deleting Cloudinary asset ${publicId}:`, err);
      }
      continue;
    }

    if (url.startsWith("/api/uploads/")) {
      const filename = url.slice("/api/uploads/".length);
      try {
        const ok = await deleteMediaAsset({ filename });
        if (ok) deletedCount += 1;
      } catch (err) {
        console.error(`Failed deleting local upload ${filename}:`, err);
      }
    }
  }

  return deletedCount;
}

export async function saveSiteMedia(
  nextConfig: unknown
): Promise<{ config: SiteMediaConfig; deletedAssetsCount: number }> {
  const previous = await readSiteMediaUncached();
  const normalized = normalizeSiteMediaConfig(nextConfig);
  normalized.updatedAt = new Date().toISOString();
  await persistNormalizedConfig(normalized);
  const deletedAssetsCount = await cleanupUnreferencedAssets(
    previous,
    normalized
  );
  return { config: normalized, deletedAssetsCount };
}

export async function resetSiteMedia(): Promise<{
  config: SiteMediaConfig;
  deletedAssetsCount: number;
}> {
  const previous = await readSiteMediaUncached();
  const defaults = getDefaultSiteMedia();
  defaults.updatedAt = new Date().toISOString();
  await persistNormalizedConfig(defaults);
  const deletedAssetsCount = await cleanupUnreferencedAssets(previous, defaults);
  return { config: defaults, deletedAssetsCount };
}

export async function listMediaAssets(): Promise<MediaAssetItem[]> {
  const assets: MediaAssetItem[] = [];
  const status = getStorageStatus();

  if (status.cloudinaryConfigured) {
    try {
      const cloudAssets = await listCloudinaryAssets();
      assets.push(...cloudAssets);
    } catch (err) {
      console.error("Failed to list Cloudinary assets:", err);
    }
  } else if (!status.isVercel) {
    try {
      await ensureLocalDirs();
      const uploadedFiles = await fs.readdir(UPLOADS_DIR, {
        withFileTypes: true,
      });
      const uploadedStats = await Promise.all(
        uploadedFiles
          .filter(
            (entry) =>
              entry.isFile() && /\.(jpg|jpeg|png|webp|avif)$/i.test(entry.name)
          )
          .map(async (entry) => {
            const stat = await fs.stat(path.join(UPLOADS_DIR, entry.name));
            return {
              url: `/api/uploads/${entry.name}`,
              name: entry.name,
              source: "uploaded" as const,
              size: stat.size,
              createdAt: stat.mtime.toISOString(),
            };
          })
      );
      uploadedStats.sort((a, b) =>
        (b.createdAt ?? "").localeCompare(a.createdAt ?? "")
      );
      assets.push(...uploadedStats);
    } catch {
      // ignore missing local uploads dir
    }
  }

  try {
    const publicFiles = await fs.readdir(PUBLIC_IMAGES_DIR, {
      withFileTypes: true,
    });
    const builtin = publicFiles
      .filter(
        (entry) =>
          entry.isFile() &&
          /\.(jpg|jpeg|png|webp|avif)$/i.test(entry.name) &&
          !entry.name.startsWith(".")
      )
      .map((entry) => ({
        url: `/images/${entry.name}`,
        name: entry.name,
        source: "builtin" as const,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
    assets.push(...builtin);
  } catch {
    // ignore missing public/images
  }

  return assets;
}

export async function deleteMediaAsset(params: {
  filename?: string;
  publicId?: string;
}): Promise<boolean> {
  if (params.publicId) {
    return deleteCloudinaryAsset(params.publicId);
  }

  const filename = params.filename ?? "";
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
    throw new Error("Invalid filename");
  }
  const fullPath = path.join(UPLOADS_DIR, filename);
  const resolved = path.resolve(fullPath);
  const uploadsResolved = path.resolve(UPLOADS_DIR);
  if (!resolved.startsWith(uploadsResolved + path.sep)) {
    throw new Error("Invalid path");
  }
  try {
    await fs.unlink(resolved);
    return true;
  } catch (err) {
    if ((err as NodeJS.ErrnoException)?.code === "ENOENT") return false;
    throw err;
  }
}
