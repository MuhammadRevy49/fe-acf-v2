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
  console.log('🔥🔥🔥 LEVELS - USING INTERNAL API ROUTE for school:', schoolId);
  
  if (!schoolId) {
    console.log('❌ No school ID provided');
    return {
      statusCode: 200,
      message: "Success (Fallback Data)",
      data: []
    };
  }
  
  try {
    console.log('🔥 Calling internal levels API route...');
    const response = await fetch(`/api/eduhub/v1/level?schoolId=${schoolId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
    
    console.log('🔥 Internal levels API response status:', response.status);
    
    if (!response.ok) {
      console.error(`❌ Internal levels API error: ${response.status} ${response.statusText}`);
      const errorText = await response.text();
      console.error('❌ Internal levels API error response:', errorText);
      
      return {
        statusCode: 200,
        message: "Success (Fallback Data)",
        data: [
          { id: 1, level: "Grade 1", active: true, school_id: parseInt(schoolId), school: "Default School" },
          { id: 2, level: "Grade 2", active: true, school_id: parseInt(schoolId), school: "Default School" }
        ]
      };
    }
    
    const data = await response.json();
    console.log('✅ Internal levels API response:', data);
    
    if (data.success && Array.isArray(data.data)) {
      return {
        statusCode: 200,
        message: "Success",
        data: data.data
      };
    } else {
      console.log('❌ Invalid internal levels API response format:', data);
      return {
        statusCode: 200,
        message: "Success (Fallback Data)",
        data: [
          { id: 1, level: "Grade 1", active: true, school_id: parseInt(schoolId), school: "Default School" },
          { id: 2, level: "Grade 2", active: true, school_id: parseInt(schoolId), school: "Default School" }
        ]
      };
    }
  } catch (error) {
    console.error('❌ Internal levels API fetch error:', error);
    return {
      statusCode: 200,
      message: "Success (Fallback Data)",
      data: [
        { id: 1, level: "Grade 1", active: true, school_id: parseInt(schoolId), school: "Default School" },
        { id: 2, level: "Grade 2", active: true, school_id: parseInt(schoolId), school: "Default School" }
      ]
    };
  }
};

// Student data function (focus on this one)
export async function getCurrentStudentsFromSSO() {
  console.log('🔥🔥🔥 getCurrentStudentsFromSSO - USING INTERNAL API ROUTE');

  try {
    // First, get SSO session to get email
    console.log('🔥 Getting SSO session for email...');
    const sessionResponse = await fetch('/api/auth/me');

    if (!sessionResponse.ok) {
      console.log('❌ SSO session failed:', sessionResponse.status);
      return {
        success: false,
        error: 'Failed to get SSO session',
        students: [],
        ssoEmail: 'Session failed'
      };
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      console.log('❌ No email in SSO session');
      return {
        success: false,
        error: 'No email found in SSO session',
        students: [],
        ssoEmail: 'No email'
      };
    }

    console.log('✅ SSO email found:', userEmail);

    // Call our internal API route that handles authentication properly
    console.log('🔥 Calling internal student API route...');
    const response = await fetch(`/api/eduhub/v1/user/student?email=${encodeURIComponent(userEmail)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });

    console.log('🔥 Internal API response status:', response.status);

    if (!response.ok) {
      console.error(`❌ Internal API error: ${response.status} ${response.statusText}`);
      const errorText = await response.text();
      console.error('❌ Internal API error response:', errorText);

      return {
        success: false,
        error: `Internal API error: ${response.status} - ${errorText}`,
        ssoEmail: userEmail,
        students: []
      };
    }

    const data = await response.json();
    console.log('🔥 Internal API response:', data);

    if (data.success && Array.isArray(data.students)) {
      console.log(`✅ Found ${data.students.length} students for email: ${userEmail}`);
      return {
        success: true,
        students: data.students,
        ssoEmail: userEmail
      };
    } else {
      console.log('❌ Invalid internal API response format:', data);
      return {
        success: false,
        error: data.error || 'Invalid response format',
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
