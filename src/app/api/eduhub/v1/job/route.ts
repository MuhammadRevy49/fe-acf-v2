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

      // Call external API to get jobs with timeout
      const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/job`, {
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
            message: "Success (Fallback - no job data)",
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
        { id: '1', job: 'PNS' },
        { id: '2', job: 'TNI/Polri' },
        { id: '3', job: 'Karyawan Swasta' },
        { id: '4', job: 'Wiraswasta' },
        { id: '5', job: 'Petani' },
        { id: '6', job: 'Buruh' },
        { id: '7', job: 'Pensiunan' },
        { id: '8', job: 'Ibu Rumah Tangga' },
        { id: '9', job: 'Tidak Bekerja' },
        { id: '10', job: 'Lainnya' }
      ];
      
      return NextResponse.json({
        statusCode: 200,
        message: "Success get data (Fallback - external API unavailable)",
        data: fallbackData
      });
    }
  } catch (error) {
    console.error('Job get endpoint error:', error);
    return NextResponse.json({
      statusCode: 500,
      message: "Internal server error",
      data: null
    }, { status: 500 });
  }
}
