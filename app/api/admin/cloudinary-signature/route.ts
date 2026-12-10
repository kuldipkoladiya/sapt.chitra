import { NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/admin-auth";
import { createDirectUploadSignature } from "@/lib/cloudinary";

export async function POST() {
  if (!(await isAuthenticatedRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const signed = createDirectUploadSignature();
  if (!signed) {
    return NextResponse.json({ configured: false });
  }

  return NextResponse.json({
    configured: true,
    ...signed,
  });
}
