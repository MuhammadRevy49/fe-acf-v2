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
      
      // Add more detailed logging
      console.log('Auth response status:', authData.statusCode);
      console.log('Auth token received:', authData.data?.token ? 'Yes' : 'No');
      
      if (authData.statusCode !== 200 || !authData.data?.token) {
        throw new Error('Failed to get auth token');
      }

      const jwtToken = authData.data.token;

      // Call external API to get information sources with timeout
      const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/info`, {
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
            message: "Success (Fallback - no info)",
            data: []
          });
        }
        // For 504 timeout or other server errors, throw error to trigger fallback
        throw new Error(`API responded with status: ${response.status}`);
      }

      const data = await response.json();
      
      // Normalize response format to match other APIs
      if (data.status === 200) {
        return NextResponse.json({
          statusCode: data.status,
          message: data.message,
          data: data.data
        });
      }
      
      return NextResponse.json(data);
    } catch (apiError) {
      console.error('External API error:', apiError);
      
      // Return fallback data when external API fails
      const fallbackData = [
        { id: '18', info: 'Banner' },
        { id: '17', info: 'Brochure' },
        { id: '16', info: 'Facebook' },
        { id: '15', info: 'Friends' },
        { id: '14', info: 'Google' },
        { id: '13', info: 'Instagram' },
        { id: '12', info: 'Others' },
        { id: '11', info: 'Visit to School' },
        { id: '10', info: 'Website' }
      ];
      
      return NextResponse.json({
        statusCode: 200,
        message: "Success (Fallback data - external API unavailable)",
        data: fallbackData
      });
    }
  } catch (error) {
    console.error('Information source get endpoint error:', error);
    return NextResponse.json({
      statusCode: 500,
      message: "Internal server error",
      data: null
    }, { status: 500 });
  }
}