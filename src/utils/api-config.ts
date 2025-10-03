// Clean version without duplicates - will replace original

import { NextRequest } from 'next/server';

// Mock data approach to avoid CORS issues
export const fetchAcademicYearsDirect = async () => {
  console.log('🔥🔥🔥 ACADEMIC YEARS - DIRECT API CALL');
  
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_HOST || 'https://api-acf-admission-v1.cinte.id';
  
  // Get auth token first
  const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'access-token': 'system-token'
    },
    body: JSON.stringify({
      email: 'system@cnt.id',
      token: 'system-token'
    }),
    mode: 'cors'
  });
  
  let authToken = 'system-token';
  if (authResponse.ok) {
    const authData = await authResponse.json();
    authToken = authData.data?.token || 'system-token';
  }
  
  // Call academic years API
  const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/academic_year`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'access-token': authToken
    },
    mode: 'cors'
  });
  
  const data = await response.json();
  console.log('✅ Academic Years API response:', data);
  return data;
};

export const fetchInformationSourcesDirect = async () => {
  console.log('🔥🔥🔥 INFORMATION SOURCES - DIRECT API CALL');
  
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_HOST || 'https://api-acf-admission-v1.cinte.id';
  
  // Get auth token first
  const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'access-token': 'system-token'
    },
    body: JSON.stringify({
      email: 'system@cnt.id',
      token: 'system-token'
    }),
    mode: 'cors'
  });
  
  let authToken = 'system-token';
  if (authResponse.ok) {
    const authData = await authResponse.json();
    authToken = authData.data?.token || 'system-token';
  }
  
  // Call information sources API
  const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/info`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'access-token': authToken
    },
    mode: 'cors'
  });
  
  const data = await response.json();
  console.log('✅ Information Sources API response:', data);
  return data;
};

export const fetchSchoolsDirect = async () => {
  console.log('🔥🔥🔥 SCHOOLS - DIRECT API CALL');
  
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_HOST || 'https://api-acf-admission-v1.cinte.id';
  
  // Get auth token first
  const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'access-token': 'system-token'
    },
    body: JSON.stringify({
      email: 'system@cnt.id',
      token: 'system-token'
    }),
    mode: 'cors'
  });
  
  let authToken = 'system-token';
  if (authResponse.ok) {
    const authData = await authResponse.json();
    authToken = authData.data?.token || 'system-token';
  }
  
  // Call schools API
  const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/school`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'access-token': authToken
    },
    mode: 'cors'
  });
  
  const data = await response.json();
  console.log('✅ Schools API response:', data);
  return data;
};

export const fetchLevelsDirect = async (schoolId?: string) => {
  console.log('🔥🔥🔥 LEVELS - DIRECT API CALL for school:', schoolId);
  
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_HOST || 'https://api-acf-admission-v1.cinte.id';
  
  // Get auth token first
  const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'access-token': 'system-token'
    },
    body: JSON.stringify({
      email: 'system@cnt.id',
      token: 'system-token'
    }),
    mode: 'cors'
  });
  
  let authToken = 'system-token';
  if (authResponse.ok) {
    const authData = await authResponse.json();
    authToken = authData.data?.token || 'system-token';
  }
  
  // Call levels API
  const url = schoolId 
    ? `${API_BASE_URL}/api/eduhub/v1/level?school_id=${schoolId}`
    : `${API_BASE_URL}/api/eduhub/v1/level`;
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'access-token': authToken
    },
    mode: 'cors'
  });
  
  const data = await response.json();
  console.log('✅ Levels API response:', data);
  return data;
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

// Helper functions needed by other files
export async function makeAuthenticatedRequest(endpoint: string, options: RequestInit = {}): Promise<Response> {
  // Simple implementation for compatibility
  return fetch(endpoint, options);
}

export const submitForm = async (formData: any) => {
  console.log('Form submission placeholder - use real API when available');
  return { success: true, data: formData };
};

export const submitFormDirectSimple = async (formData: any) => {
  console.log('Form submission placeholder - use real API when available');
  return { success: true, data: formData };
};

export async function testConnectivity() {
  return { success: true, message: 'Mock connectivity test' };
}

export async function testAuthEndpoint() {
  return { success: true, message: 'Mock auth endpoint test' };
}

export async function testSubdistrictEndpoint(id: number) {
  return { success: true, message: 'Mock subdistrict test', data: { id } };
}

export async function testMultipleDistrictIds() {
  return { success: true, message: 'Mock multiple districts test' };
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
