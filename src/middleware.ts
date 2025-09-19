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


  const isProtected = PROTECTED_MATCHERS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const isLogin = pathname === "/login";
  const isLogout = pathname === "/logout";
  const isAuthApi = pathname.startsWith("/api/auth/");
  const isRoot = pathname === "/";

  // Allow auth API routes to pass through
  if (isAuthApi) {
    return NextResponse.next();
  }

  // Allow logout page to pass through
  if (isLogout) {
    return NextResponse.next();
  }

  // Handle root path - redirect to home if authenticated, login if not
  if (isRoot) {
    if (token) {
      const url = new URL("/home", origin);
      return NextResponse.redirect(url);
    } else {
      const url = new URL("/login", origin);
      return NextResponse.redirect(url);
    }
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

    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
