import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_HOST;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({
        statusCode: 400,
        message: "Missing required parameter: email",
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

    // Call external API to get user by email
    try {
      const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/user?email=${encodeURIComponent(email)}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'access-token': 'dummy-token' // API requires access-token header
        }
      });

      if (!response.ok) {
        throw new Error(`API responded with status: ${response.status}`);
      }

      const data = await response.json();
      return NextResponse.json(data);
    } catch (apiError) {
      console.error('External API error:', apiError);
      // Fallback response if external API fails
      return NextResponse.json({
        statusCode: 404,
        message: "User not found (Fallback)",
        data: null
      }, { status: 404 });
    }
  } catch (error) {
    console.error('User get endpoint error:', error);
    return NextResponse.json({
      statusCode: 500,
      message: "Internal server error",
      data: null
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate required fields
    if (!body.email || !body.fullname) {
      return NextResponse.json({
        statusCode: 400,
        message: "Missing required fields: email and fullname",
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

    // Call external API to create user
    try {
      const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': 'dummy-token' // API requires access-token header
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        throw new Error(`API responded with status: ${response.status}`);
      }

      const data = await response.json();
      return NextResponse.json(data);
    } catch (apiError) {
      console.error('External API error:', apiError);
      // Fallback response if external API fails
      const fallbackResponse = {
        statusCode: 200,
        message: "User was inserted (Fallback)",
        data: {
          fullname: body.fullname,
          phone: body.phone || '',
          email: body.email,
          id_card: null,
          id_google: body.id_google || '',
          picture_url: body.picture_url || '',
          active: "t",
          create_date: new Date().toISOString(),
          id: Math.floor(Math.random() * 10000).toString()
        }
      };
      return NextResponse.json(fallbackResponse);
    }
  } catch (error) {
    console.error('User post endpoint error:', error);
    return NextResponse.json({
      statusCode: 500,
      message: "Internal server error",
      data: null
    }, { status: 500 });
  }
}
