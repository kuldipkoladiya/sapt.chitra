import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/admin-auth";
import { UPLOADS_DIR } from "@/lib/media-store";
import {
  detectImageMime,
  extractImageDimensions,
  mimeToExtension,
} from "@/lib/image-dimensions";

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

function sanitizeBaseName(rawName: string): string {
  const withoutExt = rawName.replace(/\.[^.]+$/, "");
  const clean = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return clean || "photo";
}

export async function POST(request: NextRequest) {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (process.env.VERCEL === "1") {
    return NextResponse.json(
      {
        error:
          "Cloudinary environment variables are required for image uploads on Vercel.",
      },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart form data." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Missing image file field." },
      { status: 400 }
    );
  }

  if (file.size === 0) {
    return NextResponse.json({ error: "File is empty." }, { status: 400 });
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Image exceeds maximum 15 MB upload limit." },
      { status: 413 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const mime = detectImageMime(buffer);
  if (!mime) {
    return NextResponse.json(
      {
        error:
          "Unsupported image format. Please upload JPEG, PNG, WebP, or AVIF.",
      },
      { status: 400 }
    );
  }

  const ext = mimeToExtension(mime);
  const safeBase = sanitizeBaseName(file.name);
  const uniqueId = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
  const filename = `${safeBase}-${uniqueId}.${ext}`;

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const destination = path.join(UPLOADS_DIR, filename);
  await fs.writeFile(destination, buffer);

  const dimensions = extractImageDimensions(buffer, mime);

  return NextResponse.json({
    url: `/api/uploads/${filename}`,
    filename,
    size: buffer.length,
    mime,
    width: dimensions.width,
    height: dimensions.height,
  });
}
