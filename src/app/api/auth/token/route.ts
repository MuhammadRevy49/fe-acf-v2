import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  // Pastikan NEXTAUTH_SECRET ini udah di-set di environment variables.
  // Gak boleh ada fallback secret hardcoded di sini, bahaya pisan!
  // Kalo di dev, set di .env.local; kalo di production, set di config deployment.
  if (!process.env.NEXTAUTH_SECRET) {
    console.error("NEXTAUTH_SECRET is not set. This is a critical security vulnerability.");
    return NextResponse.json(
      { error: "Server configuration error: NEXTAUTH_SECRET is missing." },
      { status: 500 }
    );
  }

  // NextAuth's token retrieval dengan custom cookie name.
  // Cookie name "auth-token" sudah dikonfigurasi di lib/auth.ts
  const token = await getToken({ 
    req: request, 
    secret: process.env.NEXTAUTH_SECRET, // Hapus fallback, ini harus dari env!
    cookieName: "auth-token" // Sesuai dengan konfigurasi di lib/auth.ts
  });

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Penting: `getToken` mengembalikan DECODED JWT PAYLOAD (isi token), bukan raw string token-nya.
  // Kalau yang dibutuhkan adalah raw string token, logic-nya harus beda.
  // Kalau cuma butuh payload-nya, ini udah benar.
  return NextResponse.json({ 
    tokenPayload: token, // Ganti nama key biar lebih jelas kalau ini payload
    message: "Token payload retrieved successfully"
  });
}
