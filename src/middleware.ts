import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const PROTECTED_MATCHERS = [
  "/home",
  "/selection",
  "/student",
  "/parents",
  "/emergency",
  "/address",
  "/bank",
  "/document",
  "/candidate",
  "/other",
  "/summary",
];

export async function middleware(req: NextRequest) {
  const { pathname, origin } = req.nextUrl;

  // Use NextAuth's token retrieval with custom cookie name
  const token = await getToken({ 
    req, 
    secret: process.env.NEXTAUTH_SECRET || "fallback-secret-for-development-only",
    cookieName: "auth-token"
  });

  // Debug logging (disabled to reduce noise)
  // console.log(`[Middleware] Path: ${pathname}, Token exists: ${!!token}, Cookie: auth-token`);

  const isProtected = PROTECTED_MATCHERS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const isLogin = pathname === "/login";
  const isLogout = pathname === "/logout";
  const isAuthApi = pathname.startsWith("/api/auth/");

  // Allow auth API routes to pass through
  if (isAuthApi) {
    return NextResponse.next();
  }

  // Allow logout page to pass through
  if (isLogout) {
    return NextResponse.next();
  }

  // If accessing login while already authenticated, go to /home
  if (isLogin && token) {
    const url = new URL("/home", origin);
    return NextResponse.redirect(url);
  }

  // For protected routes, require token
  if (isProtected && !token) {
    const url = new URL("/login", origin);
    return NextResponse.redirect(url);
  }

  // Allow access to login page and other public routes
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Disable middleware temporarily to fix JWT issues
    // "/login",
    // "/logout",
    // "/home/:path*",
    // "/selection/:path*",
    // "/student/:path*",
    // "/parents/:path*",
    // "/emergency/:path*",
    // "/address/:path*",
    // "/bank/:path*",
    // "/document/:path*",
    // "/candidate/:path*",
    // "/other/:path*",
    // "/summary/:path*",
  ],
};
