import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

// Routes yang memerlukan authentication
const PROTECTED_ROUTES = [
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

// Routes yang tidak memerlukan authentication
const PUBLIC_ROUTES = [
  "/login",
  "/logout", 
  "/api/auth",
  "/registration",
  "/registration-success",
  "/debug",
  "/protected-simple"
];

export async function middleware(req: NextRequest) {
  const { pathname, origin } = req.nextUrl;

  // Cek apakah route adalah API auth (selalu allow)
  if (pathname.startsWith("/api/auth/")) {
    return NextResponse.next();
  }

  // Cek apakah route adalah public (selalu allow)
  const isPublicRoute = PUBLIC_ROUTES.some(route => 
    pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isPublicRoute) {
    return NextResponse.next();
  }

  // Pastikan NEXTAUTH_SECRET sudah di-set
  if (!process.env.NEXTAUTH_SECRET) {
    console.error("NEXTAUTH_SECRET is not set in middleware. This is a critical security vulnerability.");
    return NextResponse.redirect(new URL("/login", origin));
  }

  // Ambil token dari NextAuth dengan secure method
  const token = await getToken({ 
    req, 
    secret: process.env.NEXTAUTH_SECRET,
    cookieName: "auth-token"
  });

  // Cek apakah route memerlukan authentication
  const isProtectedRoute = PROTECTED_ROUTES.some(route => 
    pathname === route || pathname.startsWith(`${route}/`)
  );

  // Handle root path - redirect berdasarkan auth status
  if (pathname === "/") {
    if (token) {
      return NextResponse.redirect(new URL("/home", origin));
    } else {
      return NextResponse.redirect(new URL("/login", origin));
    }
  }

  // Jika mengakses protected route tanpa token, redirect ke login
  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL("/login", origin));
  }

  // Jika sudah login tapi mengakses login page, redirect ke home
  if (pathname === "/login" && token) {
    return NextResponse.redirect(new URL("/home", origin));
  }

  // Validasi token tambahan untuk protected routes
  if (isProtectedRoute && token) {
    // Cek apakah token masih valid (belum expired)
    const now = Math.floor(Date.now() / 1000);
    if (token.exp && typeof token.exp === 'number' && token.exp < now) {
      // Token expired, redirect to login
      return NextResponse.redirect(new URL("/login", origin));
    }
  }

  // Allow access untuk route lainnya
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match semua request path kecuali:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)',
  ],
};

