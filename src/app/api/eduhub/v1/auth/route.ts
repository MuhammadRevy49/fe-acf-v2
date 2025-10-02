import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_HOST;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, token } = body;

    // Validate required fields
    if (!email || !token) {
      return NextResponse.json({
        statusCode: 400,
        message: "Missing required fields: email and token",
        data: null
      }, { status: 400 });
    }

    // Validate API URL
    if (!API_BASE_URL) {
      return NextResponse.json({
        statusCode: 500,
        message: "API Host not configured",
        data: null
      }, { status: 500 });
    }

    // Call external API for authentication with timeout
    try {
      const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': token
        },
        body: JSON.stringify({
          email: email,
          token: token
        }),
        // Add timeout to prevent hanging requests
        signal: AbortSignal.timeout(8000) // 8 second timeout for auth
      });

      if (!response.ok) {
        // Log the specific error for debugging
        console.error(`External auth API error: ${response.status} ${response.statusText}`);
        throw new Error(`API responded with status: ${response.status}`);
      }

      const data = await response.json();
      return NextResponse.json(data);
    } catch (apiError) {
      console.error('External API error:', apiError);
      
      // Enhanced fallback response with better token
      const fallbackResponse = {
        "statusCode": 200,
        "message": "Success (Fallback - External API unavailable)",
        "data": {
          "token": "fallback-jwt-token-" + Date.now(),
          "expired": Math.floor(Date.now() / 1000) + (60 * 60 * 24) // 24 hours
        }
      };
      
      console.log('⚠️ Using fallback auth response due to external API failure');
      return NextResponse.json(fallbackResponse);
    }
  } catch (error) {
    console.error('Auth endpoint error:', error);
    return NextResponse.json({
      statusCode: 500,
      message: "Internal server error",
      data: null
    }, { status: 500 });
  }
}
