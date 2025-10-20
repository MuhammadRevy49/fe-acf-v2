import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { NextRequest } from "next/server";

interface VerifyRegistrationRequest {
  email: string;
}

interface VerifyRegistrationResponse {
  userInserted: boolean;
  tokensGenerated: boolean;
  apiReady: boolean;
  userData?: {
    id: string;
    email: string;
    name: string;
    createdAt: string;
  };
  error?: string;
}

export async function POST(request: NextRequest) {
  try {
    // Pastikan NEXTAUTH_SECRET sudah di-set
    if (!process.env.NEXTAUTH_SECRET) {
      return NextResponse.json(
        { error: "Server configuration error: NEXTAUTH_SECRET is missing." },
        { status: 500 }
      );
    }

    // Validasi token dari request
    const token = await getToken({ 
      req: request, 
      secret: process.env.NEXTAUTH_SECRET,
      cookieName: "auth-token"
    });

    if (!token) {
      return NextResponse.json(
        { 
          userInserted: false, 
          tokensGenerated: false, 
          apiReady: false,
          error: "No valid authentication token found" 
        }, 
        { status: 401 }
      );
    }

    // Cek apakah token masih valid (belum expired)
    const now = Math.floor(Date.now() / 1000);
    if (token.exp && typeof token.exp === 'number' && token.exp < now) {
      return NextResponse.json(
        { 
          userInserted: false, 
          tokensGenerated: false, 
          apiReady: false,
          error: "Authentication token expired" 
        }, 
        { status: 401 }
      );
    }

    // Parse request body
    const body: VerifyRegistrationRequest = await request.json();
    
    if (!body.email) {
      return NextResponse.json(
        { 
          userInserted: false, 
          tokensGenerated: false, 
          apiReady: false,
          error: "Email is required" 
        }, 
        { status: 400 }
      );
    }

    // Verifikasi bahwa email di request sama dengan email di token
    if (token.email !== body.email) {
      return NextResponse.json(
        { 
          userInserted: false, 
          tokensGenerated: false, 
          apiReady: false,
          error: "Email mismatch with authenticated user" 
        }, 
        { status: 403 }
      );
    }

    // TODO: Implementasi verifikasi ke database yang sebenarnya
    // Untuk sekarang, kita akan simulasi verifikasi berdasarkan token yang valid
    // Di implementasi nyata, ini harus:
    // 1. Cek apakah user ada di database
    // 2. Cek apakah user sudah memiliki access token yang valid
    // 3. Cek apakah user sudah siap untuk API calls
    
    // Simulasi verifikasi (ganti dengan implementasi database yang sebenarnya)
    const isUserInDatabase = !!token.id && !!token.email;
    const hasValidTokens = !!token.accessToken;
    const isApiReady = isUserInDatabase && hasValidTokens;

    const response: VerifyRegistrationResponse = {
      userInserted: isUserInDatabase,
      tokensGenerated: hasValidTokens,
      apiReady: isApiReady,
      userData: isUserInDatabase ? {
        id: token.id || '',
        email: token.email || '',
        name: token.name || '',
        createdAt: new Date().toISOString() // Simulasi, ganti dengan data dari DB
      } : undefined
    };

    return NextResponse.json(response);

  } catch (error) {
    return NextResponse.json(
      { 
        userInserted: false, 
        tokensGenerated: false, 
        apiReady: false,
        error: "Internal server error during verification" 
      }, 
      { status: 500 }
    );
  }
}
