import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const COOKIE_SECRET =
  process.env.COOKIE_SECRET || "rmint-dev-secret-change-in-production-abc123";

async function hmacSign(value: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(COOKIE_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  // Convert to base64url (same as Node's digest("base64url"))
  const base64 = btoa(String.fromCharCode(...new Uint8Array(signature)));
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function verifySignedValue(signed: string): Promise<string | null> {
  const lastDot = signed.lastIndexOf(".");
  if (lastDot === -1) return null;

  const value = signed.substring(0, lastDot);
  const expectedSig = await hmacSign(value);

  if (signed !== `${value}.${expectedSig}`) return null;
  return value;
}

const publicPaths = [
  "/auth/login",
  "/auth/logout",
  "/onboarding",
  "/dev",
  "/auth/chef/login",
  "/auth/chef/logout",
  "/auth/investor/login",
  "/auth/investor/logout",
  "/auth/admin/login",
  "/auth/admin/logout",
  "/auth/godmode/login",
];

const protectedPaths: Record<string, string[]> = {
  chef: ["/chef"],
  investor: ["/investor"],
  admin: ["/admin"],
  godmode: ["/godmode"],
  compliance: ["/compliance"],
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  if (publicPaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  const hasAlchemySession = request.cookies.has("alchemy-account-state");
  const signedRole = request.cookies.get("rmint-platform-role")?.value;

  let role: string | null = null;
  if (signedRole) {
    role = await verifySignedValue(signedRole);
    if (!role && /^[a-zA-Z]+$/.test(signedRole)) {
      role = signedRole.toLowerCase();
    }
  }

  if (!hasAlchemySession || !role) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  for (const [roleType, paths] of Object.entries(protectedPaths)) {
    if (paths.some((path) => pathname.startsWith(path))) {
      if (role === "godmode") break;
      if (role !== roleType) {
        return NextResponse.redirect(new URL("/auth/login", request.url));
      }
      break;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/chef/:path*",
    "/investor/:path*",
    "/admin/:path*",
    "/godmode/:path*",
    "/compliance/:path*",
    "/auth/:path*",
    "/onboarding/:path*",
    "/dev/:path*",
  ],
};
