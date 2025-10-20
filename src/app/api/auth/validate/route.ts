import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    // Pastikan NEXTAUTH_SECRET sudah di-set
    if (!process.env.NEXTAUTH_SECRET) {
      console.error("NEXTAUTH_SECRET is not set. This is a critical security vulnerability.");
      return NextResponse.json(
        { error: "Server configuration error: NEXTAUTH_SECRET is missing." },
        { status: 500 }
      );
    }

    // Ambil token dari NextAuth dengan secure method
    const token = await getToken({ 
      req: request, 
      secret: process.env.NEXTAUTH_SECRET,
      cookieName: "auth-token"
    });

    if (!token) {
      return NextResponse.json(
        { 
          isValid: false, 
          error: "No valid token found",
          message: "Please login to access this resource"
        }, 
        { status: 401 }
      );
    }

    // Cek apakah token masih valid (belum expired)
    const now = Math.floor(Date.now() / 1000);
    if (token.exp && typeof token.exp === 'number' && token.exp < now) {
      return NextResponse.json(
        { 
          isValid: false, 
          error: "Token expired",
          message: "Your session has expired. Please login again."
        }, 
        { status: 401 }
      );
    }

    // Token valid, return user info
    return NextResponse.json({
      isValid: true,
      user: {
        id: token.id,
        email: token.email,
        name: token.name,
        image: token.picture
      },
      expiresAt: token.exp && typeof token.exp === 'number' ? new Date(token.exp * 1000).toISOString() : null
    });

  } catch (error) {
    console.error("Token validation error:", error);
    return NextResponse.json(
      { 
        isValid: false, 
        error: "Token validation failed",
        message: "Unable to validate token. Please login again."
      }, 
      { status: 500 }
    );
  }
}
