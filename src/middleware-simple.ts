import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Simple middleware untuk proteksi route tanpa hook
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Public routes yang tidak perlu authentication
  const publicRoutes = ['/login', '/login-simple', '/api/auth']
  
  // Check if current path is public
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))
  
  if (isPublicRoute) {
    return NextResponse.next()
  }
  
  // Check for auth token in cookies
  const authToken = request.cookies.get('auth-token')
  
  if (!authToken) {
    // Redirect to login if no auth token
    return NextResponse.redirect(new URL('/login-simple', request.url))
  }
  
  return NextResponse.next()
}

// Configure which routes to run middleware on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}

