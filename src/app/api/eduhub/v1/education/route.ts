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
        }),
        // Add timeout for auth call
        signal: AbortSignal.timeout(8000) // 8 second timeout
      });

      const authData = await authResponse.json();
      
      if (authData.statusCode !== 200) {
        throw new Error('Failed to get auth token');
      }

      const jwtToken = authData.data.token;

      // Call external API to get educations with timeout
      const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/education`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': jwtToken
        },
        // Add timeout to prevent hanging requests
        signal: AbortSignal.timeout(10000) // 10 second timeout
      });

      if (!response.ok) {
        if (response.status === 404) {
          return NextResponse.json({
            statusCode: 200,
            message: "Success (Fallback - no education data)",
            data: []
          });
        }
        // For 504 timeout or other server errors, throw error to trigger fallback
        throw new Error(`API responded with status: ${response.status}`);
      }

      const data = await response.json();
      return NextResponse.json(data);
    } catch (apiError) {
      console.error('External API error:', apiError);
      
      // Return fallback data when external API fails
      const fallbackData = [
        { id: '1', education: 'SD/MI' },
        { id: '2', education: 'SMP/MTs' },
        { id: '3', education: 'SMA/SMK/MA' },
        { id: '4', education: 'D1/D2/D3' },
        { id: '5', education: 'S1/D4' },
        { id: '6', education: 'S2' },
        { id: '7', education: 'S3' },
        { id: '8', education: 'Lainnya' }
      ];
      
      return NextResponse.json({
        statusCode: 200,
        message: "Success get data (Fallback - external API unavailable)",
        data: fallbackData
      });
    }
  } catch (error) {
    console.error('Education get endpoint error:', error);
    return NextResponse.json({
      statusCode: 500,
      message: "Internal server error",
      data: null
    }, { status: 500 });
  }
}