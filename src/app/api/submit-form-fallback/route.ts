import { NextRequest, NextResponse } from 'next/server';

const API_CONFIG = {
  BASE_URL: 'https://api-acf-admission-v1.cinte.id',
  SYSTEM_CREDENTIALS: {
    email: 'system@cnt.id',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzaWQiOjEyLCJlbWFpbCI6InN5c3RlbUBjbnQuaWQiLCJpcCI6IjEyNy4wLjAuMSJ9.LhHqGxvhI6G8LwNpUQH-6kXcUZR_7S5tV7QyGpA_ZN5o'
  }
};

export async function POST(request: NextRequest) {
  try {
    const formData = await request.json();
    
    // Get auth token first
    const authResponse = await fetch(`${API_CONFIG.BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': API_CONFIG.SYSTEM_CREDENTIALS.token
      },
      body: JSON.stringify({
        email: formData.email,  // Use email from SSO session
        token: API_CONFIG.SYSTEM_CREDENTIALS.token
      })
    });

    if (!authResponse.ok) {
      return NextResponse.json({
        success: false,
        error: `Auth failed: ${authResponse.status}`,
        status: authResponse.status
      });
    }

    const authData = await authResponse.json();
    console.log('Auth response for form fallback:', authData);

    if (authData.statusCode !== 200 || !authData.data?.access_token) {
      return NextResponse.json({
        success: false,
        error: 'Invalid auth response',
        authData
      });
    }

    const accessToken = authData.data.access_token;
    console.log('Got token for form submission:', accessToken.substring(0, 20) + '...');

    // Submit form with the token
    const formResponse = await fetch(`${API_CONFIG.BASE_URL}/api/eduhub/v1/form`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      },
      body: JSON.stringify(formData)
    });

    console.log('Form submission response status:', formResponse.status);

    if (!formResponse.ok) {
      const errorText = await formResponse.text();
      return NextResponse.json({
        success: false,
        error: `Server error: ${formResponse.status} - ${errorText}`,
        status: formResponse.status
      });
    }

    const responseData = await formResponse.json();
    console.log('Form submission success:', responseData);

    return NextResponse.json({
      success: true,
      data: responseData.data,
      message: responseData.message,
      method: 'fallback-proxy'
    });

  } catch (error) {
    console.error('Error in form submission fallback:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      method: 'fallback-proxy'
    });
  }
}

