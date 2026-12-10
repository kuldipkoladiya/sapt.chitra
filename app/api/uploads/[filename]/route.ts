import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { UPLOADS_DIR } from "@/lib/media-store";
import { extensionToMime } from "@/lib/image-dimensions";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;

  if (!filename || !/^[a-zA-Z0-9._-]+$/.test(filename)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const filePath = path.join(UPLOADS_DIR, filename);
  const resolved = path.resolve(filePath);
  const uploadsResolved = path.resolve(UPLOADS_DIR);

  if (!resolved.startsWith(uploadsResolved + path.sep)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  try {
    const buffer = await fs.readFile(resolved);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": extensionToMime(filename),
        "Content-Length": String(buffer.length),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("Not Found", { status: 404 });
  }
}
