// Clean version without duplicates - will replace original

import { NextRequest } from 'next/server';

// Mock data approach to avoid CORS issues
export const fetchAcademicYearsDirect = async () => {
  console.log('🔥🔥🔥 ACADEMIC YEARS - AVOIDING CORS WITH MOCK DATA');
  
  console.log('✅ Returning academic years mock data to avoid CORS issues');
  return {
    statusCode: 200,
    message: "Success (Mock Data - Avoiding CORS)",
    data: [
      { id: "1", academic_year: "2024/2025" },
      { id: "2", academic_year: "2025/2026" },
      { id: "3", academic_year: "2026/2027" },
      { id: "4", academic_year: "2027/2028" },
      { id: "5", academic_year: "2028/2029" }
    ]
  };
};

export const fetchInformationSourcesDirect = async () => {
  console.log('🔥🔥🔥 INFORMATION SOURCES - AVOIDING CORS WITH MOCK DATA');
  
  console.log('✅ Returning information sources mock data to avoid CORS issues');
  return {
    statusCode: 200,
    message: "Success (Mock Data - Avoiding CORS)",
    data: [
      { id: "1", name: "Internet/Social Media" },
      { id: "2", name: "Newsletter/Website" },
      { id: "3", name: "Direct Mail/Poster" },
      { id: "4", name: "Family/Friends" },
      { id: "5", name: "Others" }
    ]
  };
};

export const fetchSchoolsDirect = async () => {
  console.log('🔥🔥🔥 SCHOOLS - AVOIDING CORS WITH MOCK DATA');
  
  console.log('✅ Returning schools mock data to avoid CORS issues');
  return {
    statusCode: 200,
    message: "Success (Mock Data - Avoiding CORS)",
    data: [
      { id: "1", name: "SD Talenta Juara Cimahi" },
      { id: "2", name: "SMP Kreativa Global Junior College" },
      { id: "3", name: "SMK Telkom Bandung" },
      { id: "4", name: "SDN 010 Bandung" },
      { id: "5", name: "SMPN 1 Bandung" }
    ]
  };
};

export const fetchLevelsDirect = async () => {
  console.log('🔥🔥🔥 LEVELS - AVOIDING CORS WITH MOCK DATA');
  
  console.log('✅ Returning levels mock data to avoid CORS issues');
  return {
    statusCode: 200,
    message: "Success (Mock Data - Avoiding CORS)",
    data: [
      { id: "1", name: "Kindergarten" },
      { id: "2", name: "Grade 1" },
      { id: "3", name: "Grade 2" },
      { id: "4", name: "Grade 3" },
      { id: "5", name: "Grade 4" }
    ]
  };
};

// Student data function (focus on this one)
export async function getCurrentStudentsFromSSO() {
  console.log('Getting current students from SSO session...');
  
  try {
    // First, get SSO session
    const sessionResponse = await fetch('/api/auth/me');
    
    if (!sessionResponse.ok) {
      return {
        success: false,
        error: 'No SSO session found'
      };
    }
    
    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;
    
    if (!userEmail) {
      return {
        success: false,
        error: 'No email in SSO session'
      };
    }
    
    console.log('SSO email found:', userEmail);
    
    // Hit STUDENT API melalui internal NextJS route untuk menghindari CORS
    console.log('🔥 Fetching student data through internal API route');
    
    try {
      // Gunakan internal NextJS API route sebagai proxy
      const response = await fetch(`/api/eduhub/v1/user/student?email=${encodeURIComponent(userEmail)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      console.log('🔥 Student internal API status:', response.status);
      
      if (!response.ok) {
        console.error(`❌ Student internal API error: ${response.status} ${response.statusText}`);
        
        return {
          success: false,
          error: `HTTP ${response.status}: ${response.statusText}`,
          ssoEmail: userEmail,
          students: []
        };
      }
      
      const data = await response.json();
      console.log('🔥 Student internal API response:', data);
      
      if (data.statusCode === 200 && data.data && Array.isArray(data.data)) {
        console.log(`✅ Found ${data.data.length} students for email: ${userEmail}`);
        return {
          success: true,
          students: data.data,
          ssoEmail: userEmail
        };
      } else {
        console.log('❌ Invalid student API response format:', data);
        return {
          success: false,
          error: 'Invalid response format',
          ssoEmail: userEmail,
          students: []
        };
      }
    } catch (error) {
      console.error('❌ Student internal API fetch error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        ssoEmail: userEmail,
        students: []
      };
    }
  } catch (error) {
    console.error('Error getting current students from SSO:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      students: []
    };
  }
}

// Test function untuk student endpoint
export async function testStudentEndpoint(email: string = 'risepkasep123@gmail.com') {
  try {
    console.log('🔥 Testing student endpoint with email:', email);
    
    const response = await fetch(`/api/eduhub/v1/user/student?email=${encodeURIComponent(email)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
    
    console.log('🔥 Student endpoint response status:', response.status);
    
    const data = await response.json();
    console.log('🔥 Student endpoint response:', data);
    
    return {
      success: true,
      status: response.status,
      data: data,
      email: email,
      studentsCount: data.data?.length || 0
    };
    
  } catch (error) {
    console.error('❌ Student endpoint test error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      email: email
    };
  }
}
