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
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({
        success: false,
        error: 'Email parameter is required'
      }, { status: 400 });
    }

    console.log('🔥 Student API route - Getting student data for email:', email);

    // Get auth token first
    console.log('🔥 Getting auth token...');
    console.log('🔥 Auth API URL:', `${API_CONFIG.BASE_URL}/api/eduhub/v1/auth`);
    console.log('🔥 Auth request body:', JSON.stringify({
      email: email,
      token: API_CONFIG.SYSTEM_CREDENTIALS.token
    }));
    console.log('🔥 Auth request headers:', {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'access-token': API_CONFIG.SYSTEM_CREDENTIALS.token.substring(0, 30) + '...'
    });
    
    const authResponse = await fetch(`${API_CONFIG.BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': API_CONFIG.SYSTEM_CREDENTIALS.token
      },
      body: JSON.stringify({
        email: email,  // Use the email from the request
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
    console.log('🔥 Auth statusCode:', authData.statusCode);
    console.log('🔥 Auth data structure:', authData.data);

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
      console.log('❌ Looking for: data.access_token, access_token, data.token, or token');
      return NextResponse.json({
        success: false,
        error: 'No access_token found in auth response',
        authData: authData,
        searchedFor: ['data.access_token', 'access_token', 'data.token', 'token']
      });
    }

    console.log('✅ Found access_token:', accessToken.substring(0, 30) + '...');

    // Now call the student API with the fresh token
    console.log('🔥 Calling student API with fresh token...');
    const studentResponse = await fetch(`${API_CONFIG.BASE_URL}/api/eduhub/v1/user/student?email=${encodeURIComponent(email)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      }
    });

    console.log('🔥 Student API response status:', studentResponse.status);

    if (!studentResponse.ok) {
      console.log('❌ Student API failed:', studentResponse.status);
      const errorText = await studentResponse.text();
      console.log('❌ Student API error response:', errorText);
      return NextResponse.json({
        success: false,
        error: `Student API error: ${studentResponse.status}`,
        details: errorText
      });
    }

    const studentData = await studentResponse.json();
    console.log('✅ Student API response:', studentData);

    return NextResponse.json({
      success: true,
      students: studentData.data || [],
      ssoEmail: email,
      ...studentData
    });

  } catch (error) {
    console.error('❌ Student API route error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
