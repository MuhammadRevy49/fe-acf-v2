import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Simple API untuk check authentication tanpa hook
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { authenticated: false, message: 'Not authenticated' },
        { status: 401 }
      );
    }
    
    return NextResponse.json({
      authenticated: true,
      user: session.user,
      accessToken: session.accessToken
    });
  } catch (error) {
    return NextResponse.json(
      { authenticated: false, message: 'Authentication check failed' },
      { status: 500 }
    );
  }
}

// Alternative: Check authentication via cookies
export async function POST(request: NextRequest) {
  try {
    const authToken = request.cookies.get('auth-token');
    
    if (!authToken) {
      return NextResponse.json(
        { authenticated: false, message: 'No auth token found' },
        { status: 401 }
      );
    }
    
    // You can add additional token validation here
    return NextResponse.json({
      authenticated: true,
      message: 'Token found'
    });
  } catch (error) {
    return NextResponse.json(
      { authenticated: false, message: 'Token validation failed' },
      { status: 500 }
    );
  }
}

