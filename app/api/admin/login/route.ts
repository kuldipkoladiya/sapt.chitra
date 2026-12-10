import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  checkRateLimit,
  clearRateLimit,
  createAdminSessionToken,
  getSessionCookieOptions,
  isAdminConfigured,
  isAuthenticatedRequest,
  recordFailedAttempt,
  verifyAdminPassword,
} from "@/lib/admin-auth";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "local";
}

export async function GET() {
  const authenticated = await isAuthenticatedRequest();
  return NextResponse.json({
    authenticated,
    configured: isAdminConfigured(),
  });
}

export async function POST(request: NextRequest) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "ADMIN_PASSWORD environment variable is not configured on the server.",
      },
      { status: 503 }
    );
  }

  const clientIp = getClientIp(request);
  const limit = checkRateLimit(clientIp);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many failed login attempts. Try again in ${limit.retryAfterSeconds}s.`,
      },
      { status: 429 }
    );
  }

  let body: { password?: unknown };
  try {
    body = (await request.json()) as { password?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!verifyAdminPassword(password)) {
    recordFailedAttempt(clientIp);
    return NextResponse.json(
      { error: "Invalid administrator password." },
      { status: 401 }
    );
  }

  clearRateLimit(clientIp);
  const token = createAdminSessionToken();
  const response = NextResponse.json({ authenticated: true });
  response.cookies.set({
    ...getSessionCookieOptions(request.url),
    value: token,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
