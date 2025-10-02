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

      // Call external API to get academic years with timeout
      const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/academic_year`, {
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
            message: "Success (Fallback - no academic years)",
            data: []
          });
        }
        throw new Error(`API responded with status: ${response.status}`);
      }

      const data = await response.json();
      return NextResponse.json(data);
    } catch (apiError) {
      console.error('External API error:', apiError);
      
      // Return fallback data when external API fails
      const fallbackData = [
        { id: '12', academic_year: '2022/2023' },
        { id: '11', academic_year: '2023/2024' },
        { id: '10', academic_year: '2024/2025' },
        { id: '9', academic_year: '2025/2026' },
        { id: '8', academic_year: '2026/2027' },
        { id: '7', academic_year: '2027/2028' }
      ];
      
      return NextResponse.json({
        statusCode: 200,
        message: "Success get data (Fallback - external API unavailable)",
        data: fallbackData
      });
    }
  } catch (error) {
    console.error('Academic year get endpoint error:', error);
    return NextResponse.json({
      statusCode: 500,
      message: "Internal server error",
      data: null
    }, { status: 500 });
  }
}
