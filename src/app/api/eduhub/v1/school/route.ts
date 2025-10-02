import { NextRequest, NextResponse } from 'next/server';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_HOST;

export async function GET(request: NextRequest) {
  try {
    // Validate API URL
    if (!API_BASE_URL) {
      return NextResponse.json({
        statusCode: 500,
        message: "API Host not configured",
        data: null
      }, { status: 500 });
    }

    // Get JWT token from internal auth route first
    try {
      const internalAuthUrl = new URL('/api/eduhub/v1/auth', request.nextUrl).toString();
      const authResponse = await fetch(internalAuthUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          email: 'system@cnt.id',
          token: 'system-token'
        })
      });

      const authData = await authResponse.json();
      
      if (authData.statusCode !== 200) {
        throw new Error('Failed to get auth token');
      }

      const jwtToken = authData.data.token;

      // Call external API to get schools with valid token
      const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/school`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': jwtToken
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          return NextResponse.json({
            statusCode: 200,
            message: "Success (Fallback - no schools)",
            data: []
          });
        }
        throw new Error(`API responded with status: ${response.status}`);
      }

      const data = await response.json();
      return NextResponse.json(data);
    } catch (apiError) {
      console.error('External API error:', apiError);
      return NextResponse.json({
        statusCode: 500,
        message: "Failed to fetch schools from external API",
        data: null
      }, { status: 500 });
    }
  } catch (error) {
    console.error('School get endpoint error:', error);
    return NextResponse.json({
      statusCode: 500,
      message: "Internal server error",
      data: null
    }, { status: 500 });
  }
}
