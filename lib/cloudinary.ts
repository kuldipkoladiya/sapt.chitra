import crypto from "node:crypto";
import type { MediaAssetItem } from "@/lib/media-types";

const CONFIG_PUBLIC_ID = "saptchitra/config/site-media.json";
const UPLOAD_FOLDER = "saptchitra";

export interface CloudinaryEnv {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

export function getCloudinaryEnv(): CloudinaryEnv | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

export function isCloudinaryConfigured(): boolean {
  return getCloudinaryEnv() !== null;
}

function getBasicAuthHeader(env: CloudinaryEnv): string {
  return `Basic ${Buffer.from(`${env.apiKey}:${env.apiSecret}`).toString("base64")}`;
}

export function signCloudinaryParams(
  params: Record<string, string | number>,
  apiSecret: string
): string {
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== "")
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto
    .createHash("sha1")
    .update(`${sorted}${apiSecret}`)
    .digest("hex");
}

export function createDirectUploadSignature(): {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
} | null {
  const env = getCloudinaryEnv();
  if (!env) return null;

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signCloudinaryParams(
    { folder: UPLOAD_FOLDER, timestamp },
    env.apiSecret
  );

  return {
    cloudName: env.cloudName,
    apiKey: env.apiKey,
    timestamp,
    folder: UPLOAD_FOLDER,
    signature,
  };
}

/**
 * Extracts the Cloudinary public_id (e.g. "saptchitra/my-photo") from a res.cloudinary.com URL.
 */
export function extractCloudinaryPublicId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.endsWith("cloudinary.com")) return null;
    const marker = "/image/upload/";
    const idx = parsed.pathname.indexOf(marker);
    if (idx === -1) return null;

    const segments = parsed.pathname
      .slice(idx + marker.length)
      .split("/")
      .filter(Boolean);

    // Drop optional transformation segments and version segment (v123456)
    let startIdx = 0;
    while (startIdx < segments.length) {
      const seg = segments[startIdx];
      if (seg === UPLOAD_FOLDER) break;
      if (/^v\d+$/.test(seg) || seg.includes(",") || /^(w|h|c|f|q)_/.test(seg)) {
        startIdx += 1;
        continue;
      }
      break;
    }

    const publicSegments = segments.slice(startIdx);
    if (publicSegments.length === 0) return null;
    const joined = decodeURIComponent(publicSegments.join("/"));
    if (!joined.startsWith(`${UPLOAD_FOLDER}/`)) return null;

    // Strip file extension
    return joined.replace(/\.[^/.]+$/, "");
  } catch {
    return null;
  }
}

export async function listCloudinaryAssets(): Promise<MediaAssetItem[]> {
  const env = getCloudinaryEnv();
  if (!env) return [];

  const url = `https://api.cloudinary.com/v1_1/${encodeURIComponent(env.cloudName)}/resources/image/upload?prefix=${encodeURIComponent(`${UPLOAD_FOLDER}/`)}&max_results=200`;
  const res = await fetch(url, {
    headers: { Authorization: getBasicAuthHeader(env) },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Cloudinary list failed (${res.status})`);
  }

  const data = (await res.json()) as {
    resources?: Array<{
      public_id: string;
      secure_url: string;
      bytes?: number;
      created_at?: string;
      format?: string;
    }>;
  };

  return (data.resources ?? []).map((item) => ({
    url: item.secure_url,
    name: item.public_id.replace(`${UPLOAD_FOLDER}/`, ""),
    publicId: item.public_id,
    source: "cloudinary" as const,
    size: item.bytes,
    createdAt: item.created_at,
  }));
}

export async function deleteCloudinaryAsset(
  publicId: string
): Promise<boolean> {
  const env = getCloudinaryEnv();
  if (!env) return false;
  if (!publicId.startsWith(`${UPLOAD_FOLDER}/`)) {
    throw new Error("Invalid Cloudinary publicId");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signCloudinaryParams(
    { invalidate: "true", public_id: publicId, timestamp },
    env.apiSecret
  );

  const form = new URLSearchParams({
    public_id: publicId,
    invalidate: "true",
    timestamp: String(timestamp),
    api_key: env.apiKey,
    signature,
  });

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(env.cloudName)}/image/destroy`,
    {
      method: "POST",
      body: form,
      cache: "no-store",
    }
  );

  if (!res.ok) return false;
  const data = (await res.json()) as { result?: string };
  return data.result === "ok" || data.result === "not found";
}

/**
 * Fallback config storage inside Cloudinary raw resource when Redis/KV is not configured.
 */
export async function readConfigFromCloudinary(): Promise<unknown | null> {
  const env = getCloudinaryEnv();
  if (!env) return null;

  const metaUrl = `https://api.cloudinary.com/v1_1/${encodeURIComponent(env.cloudName)}/resources/raw/upload/${CONFIG_PUBLIC_ID}`;
  const metaRes = await fetch(metaUrl, {
    headers: { Authorization: getBasicAuthHeader(env) },
    cache: "no-store",
  });

  if (metaRes.status === 404) return null;
  if (!metaRes.ok) {
    throw new Error(`Cloudinary config metadata failed (${metaRes.status})`);
  }

  const meta = (await metaRes.json()) as {
    secure_url?: string;
    version?: number;
  };
  if (!meta.secure_url) return null;

  const fileUrl = `${meta.secure_url}?v=${meta.version ?? Date.now()}`;
  const fileRes = await fetch(fileUrl, { cache: "no-store" });
  if (!fileRes.ok) {
    throw new Error(`Cloudinary config download failed (${fileRes.status})`);
  }
  return fileRes.json();
}

export async function writeConfigToCloudinary(
  jsonText: string
): Promise<void> {
  const env = getCloudinaryEnv();
  if (!env) {
    throw new Error("Cloudinary is not configured.");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signCloudinaryParams(
    {
      invalidate: "true",
      overwrite: "true",
      public_id: CONFIG_PUBLIC_ID,
      timestamp,
    },
    env.apiSecret
  );

  const formData = new FormData();
  formData.append(
    "file",
    new Blob([jsonText], { type: "application/json" }),
    "site-media.json"
  );
  formData.append("public_id", CONFIG_PUBLIC_ID);
  formData.append("overwrite", "true");
  formData.append("invalidate", "true");
  formData.append("timestamp", String(timestamp));
  formData.append("api_key", env.apiKey);
  formData.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(env.cloudName)}/raw/upload`,
    {
      method: "POST",
      body: formData,
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Cloudinary config upload failed: ${errText}`);
  }
}
