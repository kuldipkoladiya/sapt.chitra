import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAuthenticatedRequest } from "@/lib/admin-auth";
import {
  getStorageStatus,
  readSiteMediaUncached,
  resetSiteMedia,
  saveSiteMedia,
} from "@/lib/media-store";

function invalidateSiteMediaCache() {
  revalidateTag("site-media", { expire: 0 });
  revalidatePath("/", "layout");
}

export async function GET() {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const config = await readSiteMediaUncached();
    return NextResponse.json({ config, storage: getStorageStatus() });
  } catch (error) {
    console.error("Failed to read site media config:", error);
    return NextResponse.json(
      { error: "Failed to read site media configuration." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const payload = await request.json();
    const { config, deletedAssetsCount } = await saveSiteMedia(payload);
    invalidateSiteMediaCache();
    return NextResponse.json({
      config,
      deletedAssetsCount,
      storage: getStorageStatus(),
    });
  } catch (error) {
    console.error("Failed to save site media config:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Failed to save site media configuration.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { action?: string };
    if (body.action === "reset") {
      const { config, deletedAssetsCount } = await resetSiteMedia();
      invalidateSiteMediaCache();
      return NextResponse.json({
        config,
        deletedAssetsCount,
        storage: getStorageStatus(),
      });
    }
    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (error) {
    console.error("Failed to process media action:", error);
    const message =
      error instanceof Error ? error.message : "Failed to process request.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
