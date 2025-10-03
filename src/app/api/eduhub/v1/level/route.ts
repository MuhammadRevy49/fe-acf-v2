import { NextRequest, NextResponse } from 'next/server';

const API_CONFIG = {
  BASE_URL: 'https://api-acf-admission-v1.cinte.id',
  SYSTEM_CREDENTIALS: {
    email: 'system@cnt.id',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzaWQiOjEyLCJlbWFpbCI6InN5c3RlbUBjbnQuaWQiLCJpcCI6IjEyNy4wLjAuMSJ9.LhHqGxvhI6G8LwNpUQH-6kXcUZR_7S5tV7QyGpA_ZN5o'
  }
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const schoolId = searchParams.get('schoolId');

    if (!schoolId) {
      return NextResponse.json({
        success: false,
        error: 'School ID parameter is required'
      }, { status: 400 });
    }

    console.log('🔥 Level API route - Getting levels for school ID:', schoolId);

    // Get auth token first
    console.log('🔥 Getting auth token...');
    const authResponse = await fetch(`${API_CONFIG.BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': API_CONFIG.SYSTEM_CREDENTIALS.token
      },
      body: JSON.stringify({
        email: 'system@cnt.id',
        token: API_CONFIG.SYSTEM_CREDENTIALS.token
      })
    });

    console.log('🔥 Auth response status:', authResponse.status);

    if (!authResponse.ok) {
      console.log('❌ Auth failed:', authResponse.status);
      const authErrorText = await authResponse.text();
      console.log('❌ Auth error response:', authErrorText);
      return NextResponse.json({
        success: false,
        error: `Auth failed: ${authResponse.status}`,
        details: authErrorText,
        status: authResponse.status
      });
    }

    const authData = await authResponse.json();
    console.log('🔥 Auth response data:', authData);

    // Check for access_token in different possible locations
    let accessToken = null;
    
    if (authData.statusCode === 200) {
      // Try different possible locations for the access_token
      accessToken = authData.data?.access_token || 
                   authData.access_token || 
                   authData.data?.token || 
                   authData.token;
    }
    
    if (!accessToken) {
      console.log('❌ No access_token found in auth response');
      console.log('❌ Auth response structure:', JSON.stringify(authData, null, 2));
      return NextResponse.json({
        success: false,
        error: 'No access_token found in auth response',
        authData: authData,
        searchedFor: ['data.access_token', 'access_token', 'data.token', 'token']
      });
    }

    console.log('✅ Found access_token:', accessToken.substring(0, 30) + '...');

    // Now call the levels API with the fresh token
    console.log('🔥 Calling levels API with fresh token...');
    const levelsResponse = await fetch(`${API_CONFIG.BASE_URL}/api/eduhub/v1/level?school_id=${schoolId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      }
    });

    console.log('🔥 Levels API response status:', levelsResponse.status);

    if (!levelsResponse.ok) {
      console.log('❌ Levels API failed:', levelsResponse.status);
      const errorText = await levelsResponse.text();
      console.log('❌ Levels API error response:', errorText);
      return NextResponse.json({
        success: false,
        error: `Levels API error: ${levelsResponse.status}`,
        details: errorText
      });
    }

    const levelsData = await levelsResponse.json();
    console.log('✅ Levels API response:', levelsData);

    return NextResponse.json({
      success: true,
      data: levelsData.data || [],
      ...levelsData
    });

  } catch (error) {
    console.error('❌ Level API route error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
