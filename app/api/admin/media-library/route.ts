import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/admin-auth";
import { deleteMediaAsset, listMediaAssets } from "@/lib/media-store";

export async function GET() {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const assets = await listMediaAssets();
    return NextResponse.json({ assets });
  } catch (error) {
    console.error("Failed to list media assets:", error);
    return NextResponse.json(
      { error: "Failed to load media library." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      filename?: unknown;
      publicId?: unknown;
    };
    const filename = typeof body.filename === "string" ? body.filename : "";
    const publicId = typeof body.publicId === "string" ? body.publicId : "";
    if (!filename && !publicId) {
      return NextResponse.json(
        { error: "Filename or publicId is required." },
        { status: 400 }
      );
    }

    const deleted = await deleteMediaAsset({
      filename: filename || undefined,
      publicId: publicId || undefined,
    });
    if (!deleted) {
      return NextResponse.json({ error: "File not found." }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Failed to delete asset:", error);
    return NextResponse.json(
      { error: "Failed to delete asset." },
      { status: 400 }
    );
  }
}
