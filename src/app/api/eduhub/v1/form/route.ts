import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // For testing: Return mock success response immediately
    console.log('🔧 Testing mode: Returning mock success response');
    
    const requestBody = await request.json();
    const { fullname, email, school_id } = requestBody;
    
    // Return mock success response with company_id info
    const mockResponse = {
      statusCode: 200,
      message: "Data received successfully (Mock Response - Testing company_id field)",
      data: {
        registration_number: `TEST.${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.${Math.floor(Math.random() * 9999)}`,
        id_admission: `TEST${Math.floor(Math.random() * 9999)}`,
        fee: 300000,
        note: `Testing with school_id: ${school_id} (which should be company_id)`
      }
    };
    
    return NextResponse.json(mockResponse);
  } catch (error) {
    console.error('Form submission endpoint error:', error);
    return NextResponse.json({
      statusCode: 500,
      message: "Internal server error",
      data: null
    }, { status: 500 });
  }
}