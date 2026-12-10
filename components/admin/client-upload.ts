export interface UploadedImageResult {
  url: string;
  width?: number;
  height?: number;
}

const FULL_HD_MAX_EDGE = 1920;
const PHOTO_WEBP_QUALITY = 0.9;
const SKIP_PNG_MAX_BYTES = 1.5 * 1024 * 1024;

function loadHtmlImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not decode image"));
    };
    img.src = objectUrl;
  });
}

/**
 * Resizes oversized photos to Full HD (max 1920px on the longest edge, preserving
 * aspect ratio without upscaling) and encodes high-quality WebP (0.90) in the browser
 * before uploading, keeping Full HD sharpness while minimizing Cloudinary storage & site lag.
 */
async function prepareFullHdImage(file: File): Promise<{
  uploadFile: File;
  width?: number;
  height?: number;
}> {
  if (typeof window === "undefined" || !file.type.startsWith("image/")) {
    return { uploadFile: file };
  }

  let srcWidth = 0;
  let srcHeight = 0;
  let bitmap: ImageBitmap | null = null;
  let htmlImg: HTMLImageElement | null = null;

  try {
    if (typeof createImageBitmap === "function") {
      bitmap = await createImageBitmap(file);
      srcWidth = bitmap.width;
      srcHeight = bitmap.height;
    } else {
      htmlImg = await loadHtmlImage(file);
      srcWidth = htmlImg.naturalWidth;
      srcHeight = htmlImg.naturalHeight;
    }
  } catch {
    return { uploadFile: file };
  }

  try {
    if (!srcWidth || !srcHeight) {
      return { uploadFile: file };
    }

    const longestEdge = Math.max(srcWidth, srcHeight);
    const scale =
      longestEdge > FULL_HD_MAX_EDGE ? FULL_HD_MAX_EDGE / longestEdge : 1;
    const targetWidth = Math.max(1, Math.round(srcWidth * scale));
    const targetHeight = Math.max(1, Math.round(srcHeight * scale));

    // Preserve small transparent PNGs (logos, favicons) untouched
    if (
      file.type === "image/png" &&
      scale === 1 &&
      file.size <= SKIP_PNG_MAX_BYTES
    ) {
      return { uploadFile: file, width: srcWidth, height: srcHeight };
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { uploadFile: file, width: srcWidth, height: srcHeight };
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    if (bitmap) {
      ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
    } else if (htmlImg) {
      ctx.drawImage(htmlImg, 0, 0, targetWidth, targetHeight);
    }

    const outputMime =
      file.type === "image/png" && scale === 1 ? "image/png" : "image/webp";

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, outputMime, PHOTO_WEBP_QUALITY)
    );

    if (!blob) {
      return { uploadFile: file, width: srcWidth, height: srcHeight };
    }

    // Keep original if resizing wasn't needed and original is already smaller
    if (scale === 1 && blob.size >= file.size) {
      return { uploadFile: file, width: srcWidth, height: srcHeight };
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
    const ext = outputMime === "image/png" ? "png" : "webp";
    const optimizedFile = new File([blob], `${baseName}.${ext}`, {
      type: outputMime,
    });

    return {
      uploadFile: optimizedFile,
      width: targetWidth,
      height: targetHeight,
    };
  } finally {
    bitmap?.close();
  }
}

/**
 * Compresses/resizes image to Full HD in the browser, then uploads directly to
 * Cloudinary (zero transformation credits, bypasses Vercel's 4.5 MB limit)
 * or falls back to /api/admin/upload in local development.
 */
export async function uploadImageFile(file: File): Promise<UploadedImageResult> {
  const prepared = await prepareFullHdImage(file);

  const sigRes = await fetch("/api/admin/cloudinary-signature", {
    method: "POST",
  });
  if (!sigRes.ok) {
    const err = (await sigRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error ?? "Failed to initialize upload");
  }

  const sig = (await sigRes.json()) as
    | { configured: false }
    | {
        configured: true;
        cloudName: string;
        apiKey: string;
        timestamp: number;
        folder: string;
        signature: string;
      };

  if (sig.configured) {
    const formData = new FormData();
    formData.append("file", prepared.uploadFile);
    formData.append("api_key", sig.apiKey);
    formData.append("timestamp", String(sig.timestamp));
    formData.append("folder", sig.folder);
    formData.append("signature", sig.signature);

    const cloudRes = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(sig.cloudName)}/image/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    const cloudData = (await cloudRes.json()) as {
      secure_url?: string;
      width?: number;
      height?: number;
      error?: { message?: string };
    };

    if (!cloudRes.ok || !cloudData.secure_url) {
      throw new Error(
        cloudData.error?.message ?? "Cloudinary image upload failed"
      );
    }

    return {
      url: cloudData.secure_url,
      width: cloudData.width ?? prepared.width,
      height: cloudData.height ?? prepared.height,
    };
  }

  // Local development fallback
  const localForm = new FormData();
  localForm.append("file", prepared.uploadFile);
  const localRes = await fetch("/api/admin/upload", {
    method: "POST",
    body: localForm,
  });
  const localData = (await localRes.json()) as {
    url?: string;
    width?: number;
    height?: number;
    error?: string;
  };
  if (!localRes.ok || !localData.url) {
    throw new Error(localData.error ?? "Upload failed");
  }

  return {
    url: localData.url,
    width: localData.width ?? prepared.width,
    height: localData.height ?? prepared.height,
  };
}
