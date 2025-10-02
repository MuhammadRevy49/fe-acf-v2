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

    // Get city_id from query params
    const { searchParams } = new URL(request.url);
    const cityId = searchParams.get('city_id');

    if (!cityId) {
      return NextResponse.json({
        statusCode: 400,
        message: "city_id parameter is required",
        data: null
      }, { status: 400 });
    }

    // Get JWT token first
    try {
      const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': 'dummy-token'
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

      // Call external API to get districts by city_id
      const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/district?city_id=${cityId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': jwtToken
        }
      });

      if (!response.ok) {
        throw new Error(`API responded with status: ${response.status}`);
      }

      const data = await response.json();
      return NextResponse.json(data);
    } catch (apiError) {
      console.error('External API error:', apiError);
      return NextResponse.json({
        statusCode: 500,
        message: "Failed to fetch districts from external API",
        data: null
      }, { status: 500 });
    }
  } catch (error) {
    console.error('District get endpoint error:', error);
    return NextResponse.json({
      statusCode: 500,
      message: "Internal server error",
      data: null
    }, { status: 500 });
  }
}
