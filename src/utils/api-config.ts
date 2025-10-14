// Clean version without duplicates - will replace original

import { NextRequest } from 'next/server';

// Helper functions untuk environment variables - bisa di-export untuk digunakan di page lain
export const getApiUrl = () =>  process.env.NEXT_PUBLIC_API_HOST || 'https://api-acf-admission-v1.cinte.id';
export const getSsoToken = () => {
  console.log('🔥 getSsoToken() called');
  
  // Cek apakah ada access token yang tersimpan dari login sebelumnya
  const storedToken = getStoredAccessToken();
  console.log('🔥 storedToken:', storedToken ? storedToken.substring(0, 20) + '...' : 'null');
  
  if (storedToken) {
    console.log('🔑 Using stored access token as SSO token');
    return storedToken;
  }
  
  // Fallback ke environment variable atau default
  const envToken = process.env.NEXT_PUBLIC_SSO_TOKEN;
  console.log('🔥 envToken:', envToken);
  
  // Gunakan environment token jika ada, atau fallback ke default
  if (envToken) {
    console.log('🔑 Using SSO token from environment');
    return envToken;
  }
  
  console.log('⚠️ No SSO token found, using fallback');
  return 'sso-token';
};

// Helper function untuk mendapatkan access token yang tersimpan
export const getStoredAccessToken = () => {
  console.log('🔥 getStoredAccessToken() called');
  
  if (typeof window === 'undefined') {
    console.log('❌ Window is undefined (server-side)');
    return null;
  }
  
  // Cek berbagai localStorage keys untuk access token
  const tokenKeys = [
    'debug_home_access_token',
    'debug_user_login_access_token',
    'debug_student_access_token', 
    'debug_summary_access_token',
    'debug_access_token',
    'debug_test_access_token'
  ];
  
  console.log('🔥 Checking localStorage keys:', tokenKeys);
  
  for (const key of tokenKeys) {
    const token = localStorage.getItem(key);
    console.log(`🔥 Checking ${key}:`, token ? token.substring(0, 20) + '...' : 'null');
    
    if (token) {
      console.log(`🔑 Found stored access token from ${key}:`, token.substring(0, 20) + '...');
      return token;
    }
  }
  
  console.log('❌ No stored access token found');
  return null;
};

// Helper function untuk mendapatkan valid access token
export const getValidAccessToken = async () => {
  console.log('🔥 Getting valid access token...');
  
  // Cek apakah ada stored token
  const storedToken = getStoredAccessToken();
  if (storedToken) {
    console.log('✅ Using stored access token');
    return storedToken;
  }
  
  // Jika tidak ada stored token, coba dapatkan dari SSO
  try {
    console.log('🔥 No stored token, getting from SSO...');
    
    // Get SSO session first
    const sessionResponse = await fetch('/api/auth/me');
    if (!sessionResponse.ok) {
      throw new Error('Failed to get SSO session');
    }
    
    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;
    
    if (!userEmail) {
      throw new Error('No email found in SSO session');
    }
    
    console.log('✅ Got user email from SSO:', userEmail);
    
    // Get auth token using SSO email
    const authResponse = await fetch(`${getApiUrl()}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: 'sso-token' // Use default SSO token for auth
      }),
      mode: 'cors'
    });
    
    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }
    
    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;
    
    if (!accessToken) {
      throw new Error('No access token found');
    }
    
    console.log('✅ Got new access token from SSO');
    
    // Store the new token
    storeAccessToken(accessToken, 'valid_token');
    
    return accessToken;
    
  } catch (error) {
    console.error('❌ Failed to get valid access token:', error);
    throw error;
  }
};

// Helper function untuk menyimpan access token
export const storeAccessToken = (token: string, type: string = 'general') => {
  if (typeof window === 'undefined') return;
  
  const key = `debug_${type}_access_token`;
  localStorage.setItem(key, token);
  localStorage.setItem(`${key}_timestamp`, new Date().toISOString());
  console.log(`🔑 Access token stored as ${key}`);
};

// User login function untuk user baru - create user dengan access token
export const loginUserNew = async (userData: {
  fullname: string;
  email: string;
  phone: string;
  id_google: string;
  picture_url: string;
}) => {
  console.log('🔥🔥🔥 USER LOGIN - Creating new user with access token');
  console.log('🔥 User data:', userData);
  
  try {
    const API_BASE_URL = getApiUrl();
    
    // Step 1: Get access token first
    console.log('🔥 Step 1: Getting access token...');
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userData.email,
        token: getSsoToken()
      }),
      mode: 'cors'
    });
    
    console.log('🔥 Auth API response status:', authResponse.status);
    
    if (!authResponse.ok) {
      const errorText = await authResponse.text();
      console.error(`❌ Auth failed: ${authResponse.status}`, errorText);
      throw new Error(`Auth failed: ${authResponse.status} - ${errorText}`);
    }
    
    const authData = await authResponse.json();
    console.log('✅ Auth response:', authData);
    
    const accessToken = authData.data?.token;
    
    if (!accessToken) {
      throw new Error('No access token found in auth response');
    }
    
    console.log('✅ Got access token:', accessToken.substring(0, 20) + '...');
    console.log('🔑 ACCESS TOKEN (FULL):', accessToken);
    console.log('🔑 ACCESS TOKEN (first 50 chars):', accessToken.substring(0, 50) + '...');
    console.log('🔑 ACCESS TOKEN (last 50 chars):', '...' + accessToken.substring(accessToken.length - 50));
    console.log('🔑 ACCESS TOKEN (length):', accessToken.length);
    
    // Step 2: Create user dengan access token
    console.log('🔥 Step 2: Creating user with access token...');
    const userResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      },
      body: JSON.stringify({
        fullname: userData.fullname,
        email: userData.email,
        phone: userData.phone,
        id_google: userData.id_google,
        picture_url: userData.picture_url
      }),
      mode: 'cors'
    });
    
    if (!userResponse.ok) {
      const errorText = await userResponse.text();
      
      // Parse error response to provide better error messages
      try {
        const errorData = JSON.parse(errorText);
        if (errorData.status === 'invalidInput' && errorData.errors?.email?.includes('The email has already been taken.')) {
          // Silent handling for existing email - no error logs
          console.log('✅ Returning user: Email already exists, continuing normally...');
          return {
            success: true,
            message: 'User already exists',
            existingUser: true
          };
        } else {
          // Only log errors for actual problems
          console.log('🔥 User API response status:', userResponse.status);
          console.error(`❌ User API failed: ${userResponse.status}`, errorText);
          throw new Error(`User API failed: ${userResponse.status} - ${errorText}`);
        }
      } catch (parseError) {
        console.log('🔥 User API response status:', userResponse.status);
        console.error(`❌ User API failed: ${userResponse.status}`, errorText);
        throw new Error(`User API failed: ${userResponse.status} - ${errorText}`);
      }
    }
    
    console.log('🔥 User API response status:', userResponse.status);
    
    const userResult = await userResponse.json();
    console.log('✅ User created successfully:', userResult);
    console.log('🎉 USER DATA SAVED TO DATABASE:', userResult.data);
    console.log('🎉 USER ID:', userResult.data?.id);
    console.log('🎉 USER EMAIL:', userResult.data?.email);
    console.log('🎉 USER FULLNAME:', userResult.data?.fullname);
    
    if (!userResult.data || !userResult.data.email) {
      throw new Error('Invalid user response format');
    }
    
    const userEmail = userResult.data.email;
    console.log('✅ Got user email from response:', userEmail);
    
    // Store user data and access token in localStorage for debugging
    if (typeof window !== 'undefined') {
      storeAccessToken(accessToken, 'user_login');
      localStorage.setItem('debug_user_data', JSON.stringify(userResult.data));
      localStorage.setItem('debug_user_response', JSON.stringify(userResult));
      localStorage.setItem('debug_auth_response', JSON.stringify(authData));
      console.log('🔑 USER DATA and ACCESS TOKEN stored in localStorage for debugging');
    }
    
    return {
      success: true,
      user: userResult.data,
      accessToken: accessToken,
      message: userResult.message || 'User created successfully',
      existingUser: false
    };
    
  } catch (error) {
    console.error('❌ Failed to login user:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      user: null,
      accessToken: null
    };
  }
};

// Direct API calls without fallback data
export const fetchAcademicYearsDirect = async () => {
  console.log('🔥🔥🔥 ACADEMIC YEARS - DIRECT API CALL WITH SSO');
  
  try {
    // Get SSO session first to get user email
    const sessionResponse = await fetch('/api/auth/me');
    if (!sessionResponse.ok) {
      throw new Error('Failed to get SSO session');
    }
    
    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;
    
    if (!userEmail) {
      throw new Error('No email found in SSO session');
    }
    
    console.log('✅ Got user email from SSO:', userEmail);
    
    // Get auth token using SSO email
    const authResponse = await fetch(`${getApiUrl()}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken()
      }),
      mode: 'cors'
    });
    
    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }
    
    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;
    
    if (!accessToken) {
      throw new Error('No access token found');
    }
    
    console.log('✅ Got access token via SSO');
    console.log('🔑 ACCESS TOKEN:', accessToken);
    console.log('🔑 ACCESS TOKEN (first 20 chars):', accessToken.substring(0, 20) + '...');
    console.log('🔑 ACCESS TOKEN (last 20 chars):', '...' + accessToken.substring(accessToken.length - 20));
    console.log('🔑 ACCESS TOKEN (length):', accessToken.length);
    
    // Store access token in localStorage for debugging
    if (typeof window !== 'undefined') {
      localStorage.setItem('debug_access_token', accessToken);
      localStorage.setItem('debug_access_token_timestamp', new Date().toISOString());
      console.log('🔑 ACCESS TOKEN stored in localStorage for debugging');
    }
    
    // Call academic years API
    const response = await fetch(`${getApiUrl()}/api/eduhub/v1/academic_year`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      },
      mode: 'cors'
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Academic Years API failed: ${response.status}`, errorText);
      throw new Error(`Academic Years API failed: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    console.log('✅ Academic Years API response:', data);
    return data;
    
  } catch (error) {
    console.error('❌ Failed to fetch academic years:', error);
    return {
      statusCode: 500,
      message: 'Failed to fetch academic years',
      data: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export const fetchInformationSourcesDirect = async () => {
  console.log('🔥🔥🔥 INFORMATION SOURCES - DIRECT API CALL WITH SSO');
  
  try {
    // Get SSO session first to get user email
    const sessionResponse = await fetch('/api/auth/me');
    if (!sessionResponse.ok) {
      throw new Error('Failed to get SSO session');
    }
    
    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;
    
    if (!userEmail) {
      throw new Error('No email found in SSO session');
    }
    
    console.log('✅ Got user email from SSO:', userEmail);
    
    const API_BASE_URL = getApiUrl();
    
    console.log('🔥 INFORMATION SOURCES - API_BASE_URL:', API_BASE_URL);
    
    // Get auth token using SSO email
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken()
      }),
      mode: 'cors'
    });
    
    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }
    
    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;
    
    if (!accessToken) {
      throw new Error('No access token found');
    }
    
    console.log('✅ Got access token via SSO');
    console.log('🔑 INFO ACCESS TOKEN:', accessToken);
    console.log('🔑 INFO ACCESS TOKEN (first 20 chars):', accessToken.substring(0, 20) + '...');
    console.log('🔑 INFO ACCESS TOKEN (last 20 chars):', '...' + accessToken.substring(accessToken.length - 20));
    console.log('🔑 INFO ACCESS TOKEN (length):', accessToken.length);
    
    // Call information sources API directly
    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/info`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      },
      mode: 'cors'
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Information Sources API failed: ${response.status}`, errorText);
      throw new Error(`Information Sources API failed: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    console.log('✅ Information Sources API response:', data);
    console.log('🔥 Information Sources API response structure:', {
      statusCode: data.statusCode,
      message: data.message,
      data: data.data,
      dataType: typeof data.data,
      dataIsArray: Array.isArray(data.data),
      dataLength: data.data?.length,
      success: data.success,
      hasInfo: data.data?.info,
      infoType: typeof data.data?.info,
      infoIsArray: Array.isArray(data.data?.info),
      infoLength: data.data?.info?.length
    });

    // Handle different response formats
    let informationSources = [];
    let isSuccess = false;

    // Format 1: { success: true, data: [...] }
    if (data.success && Array.isArray(data.data)) {
      informationSources = data.data;
      isSuccess = true;
      console.log('✅ Using Format 1: success + data array');
    }
    // Format 2: { statusCode: 200, data: [...] }
    else if (data.statusCode === 200 && Array.isArray(data.data)) {
      informationSources = data.data;
      isSuccess = true;
      console.log('✅ Using Format 2: statusCode + data array');
    }
    // Format 3: { data: { info: [...] } }
    else if (data.data && Array.isArray(data.data.info)) {
      informationSources = data.data.info;
      isSuccess = true;
      console.log('✅ Using Format 3: data.info array');
    }
    // Format 4: Direct array response
    else if (Array.isArray(data)) {
      informationSources = data;
      isSuccess = true;
      console.log('✅ Using Format 4: direct array');
    }
    // Format 5: { data: [...] } (without success field)
    else if (data.data && Array.isArray(data.data) && !data.success) {
      informationSources = data.data;
      isSuccess = true;
      console.log('✅ Using Format 5: data array without success');
    }
    // Format 6: Check if data exists but not in expected format
    else if (data.data) {
      console.log('⚠️ Data exists but not in expected format:', data.data);
      // Try to extract any array from the data
      if (typeof data.data === 'object') {
        const keys = Object.keys(data.data);
        console.log('🔍 Available keys in data:', keys);
        
        // Look for any array property
        for (const key of keys) {
          if (Array.isArray(data.data[key])) {
            informationSources = data.data[key];
            isSuccess = true;
            console.log(`✅ Using Format 6: data.${key} array`);
            break;
          }
        }
      }
    }

    if (isSuccess) {
      console.log(`✅ Found ${informationSources.length} information sources`);
      return {
        statusCode: 200,
        message: 'Success',
        data: informationSources
      };
    } else {
      console.log('❌ Invalid information sources API response format:', data);
      return {
        statusCode: 500,
        message: 'Invalid response format',
        data: [],
        error: data.error || data.message || 'Invalid response format'
      };
    }
    
  } catch (error) {
    console.error('❌ Failed to fetch information sources:', error);
    return {
      statusCode: 500,
      message: 'Failed to fetch information sources',
      data: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export const fetchSchoolsDirect = async () => {
  console.log('🔥🔥🔥 SCHOOLS - DIRECT API CALL WITH SSO');
  
  try {
    // Get SSO session first to get user email
    const sessionResponse = await fetch('/api/auth/me');
    if (!sessionResponse.ok) {
      throw new Error('Failed to get SSO session');
    }
    
    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;
    
    if (!userEmail) {
      throw new Error('No email found in SSO session');
    }
    
    console.log('✅ Got user email from SSO:', userEmail);
    
    const API_BASE_URL = getApiUrl();
    
    // Get auth token using SSO email
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken()
      }),
      mode: 'cors'
    });
    
    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }
    
    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;
    
    if (!accessToken) {
      throw new Error('No access token found');
    }
    
    console.log('✅ Got access token via SSO');
    
    // Call schools API
    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/school`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      },
      mode: 'cors'
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Schools API failed: ${response.status}`, errorText);
      throw new Error(`Schools API failed: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    console.log('✅ Schools API response:', data);
    return data;
    
  } catch (error) {
    console.error('❌ Failed to fetch schools:', error);
    return {
      statusCode: 500,
      message: 'Failed to fetch schools',
      data: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export const fetchLevelsDirect = async (schoolId?: string) => {
  console.log('🔥🔥🔥 LEVELS - DIRECT API CALL WITH SSO for school:', schoolId);
  
  if (!schoolId) {
    console.log('❌ No school ID provided');
    return {
      statusCode: 200,
      message: "Success (Fallback Data)",
      data: []
    };
  }
  
  try {
    // Get SSO session first to get user email
    const sessionResponse = await fetch('/api/auth/me');
    if (!sessionResponse.ok) {
      throw new Error('Failed to get SSO session');
    }
    
    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;
    
    if (!userEmail) {
      throw new Error('No email found in SSO session');
    }
    
    console.log('✅ Got user email from SSO:', userEmail);
    
    const API_BASE_URL = getApiUrl();
    
    console.log('🔥 LEVELS API - API_BASE_URL:', API_BASE_URL);
    
    // Get auth token using SSO email
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken()
      }),
      mode: 'cors'
    });
    
    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }
    
    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;
    
    if (!accessToken) {
      throw new Error('No access token found');
    }
    
    console.log('✅ Got access token via SSO');
    
    console.log('🔥 LEVELS API - Calling with schoolId:', schoolId);
    console.log('🔥 LEVELS API - URL:', `${API_BASE_URL}/api/eduhub/v1/level?school_id=${schoolId}`);
    
    // Call levels API directly with schoolId parameter
    // Try different parameter names that the API might expect
    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/level?school_id=${schoolId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      },
      mode: 'cors'
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Levels API failed: ${response.status}`, errorText);
      throw new Error(`Levels API failed: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    console.log('✅ Levels API response:', data);
    console.log('🔥 Levels API response structure:', {
      statusCode: data.statusCode,
      message: data.message,
      data: data.data,
      dataType: typeof data.data,
      dataIsArray: Array.isArray(data.data),
      dataLength: data.data?.length,
      success: data.success,
      hasLevels: data.data?.levels,
      levelsType: typeof data.data?.levels,
      levelsIsArray: Array.isArray(data.data?.levels),
      levelsLength: data.data?.levels?.length
    });

    // Handle different response formats
    let levels = [];
    let isSuccess = false;

    // Format 1: { success: true, data: [...] }
    if (data.success && Array.isArray(data.data)) {
      levels = data.data;
      isSuccess = true;
      console.log('✅ Using Format 1: success + data array');
    }
    // Format 2: { statusCode: 200, data: [...] }
    else if (data.statusCode === 200 && Array.isArray(data.data)) {
      levels = data.data;
      isSuccess = true;
      console.log('✅ Using Format 2: statusCode + data array');
    }
    // Format 3: { data: { levels: [...] } }
    else if (data.data && Array.isArray(data.data.levels)) {
      levels = data.data.levels;
      isSuccess = true;
      console.log('✅ Using Format 3: data.levels array');
    }
    // Format 4: Direct array response
    else if (Array.isArray(data)) {
      levels = data;
      isSuccess = true;
      console.log('✅ Using Format 4: direct array');
    }
    // Format 5: { data: [...] } (without success field)
    else if (data.data && Array.isArray(data.data) && !data.success) {
      levels = data.data;
      isSuccess = true;
      console.log('✅ Using Format 5: data array without success');
    }
    // Format 6: Check if data exists but not in expected format
    else if (data.data) {
      console.log('⚠️ Data exists but not in expected format:', data.data);
      // Try to extract any array from the data
      if (typeof data.data === 'object') {
        const keys = Object.keys(data.data);
        console.log('🔍 Available keys in data:', keys);
        
        // Look for any array property
        for (const key of keys) {
          if (Array.isArray(data.data[key])) {
            levels = data.data[key];
            isSuccess = true;
            console.log(`✅ Using Format 6: data.${key} array`);
            break;
          }
        }
      }
    }

    if (isSuccess) {
      console.log(`✅ Found ${levels.length} levels for school: ${schoolId}`);
      return {
        statusCode: 200,
        message: 'Success',
        data: levels
      };
    } else {
      console.log('❌ Invalid levels API response format:', data);
      return {
        statusCode: 500,
        message: 'Invalid response format',
        data: [],
        error: data.error || data.message || 'Invalid response format'
      };
    }
    
  } catch (error) {
    console.error('❌ Failed to fetch levels:', error);
    return {
      statusCode: 500,
      message: 'Failed to fetch levels',
      data: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

// Student data function (focus on this one)
export async function getCurrentStudentsFromSSO() {
  console.log('🔥🔥🔥 getCurrentStudentsFromSSO - DIRECT API CALL WITH SSO');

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

    const API_BASE_URL = getApiUrl();
    
    console.log('🔥 STUDENT API - API_BASE_URL:', API_BASE_URL);
    
    // Get auth token using SSO email
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken()
      }),
      mode: 'cors'
    });
    
    if (!authResponse.ok) {
      console.log('❌ Auth failed:', authResponse.status);
      return {
        success: false,
        error: `Auth failed: ${authResponse.status}`,
        students: [],
        ssoEmail: userEmail
      };
    }
    
    const authData = await authResponse.json();
    console.log('✅ Auth response:', authData);
    
    // Check if user is not registered
    if (authData.message === 'notRegistered') {
      console.log('ℹ️ User not registered, creating new user...');
      
      // Create new user
      const userData = {
        fullname: 'User', // Will be updated from SSO session
        email: userEmail,
        phone: '6285156203279',
        id_google: 'google_id',
        picture_url: 'default.jpg'
      };
      
      // Get SSO session to get user details
      try {
        const sessionResponse = await fetch('/api/auth/me');
        if (sessionResponse.ok) {
          const sessionData = await sessionResponse.json();
          if (sessionData.user) {
            userData.fullname = sessionData.user.name || sessionData.user.fullname || 'User';
            userData.id_google = sessionData.user.id || 'google_id';
            userData.picture_url = sessionData.user.image || 'default.jpg';
          }
        }
      } catch (error) {
        console.log('⚠️ Could not get SSO session details:', error);
      }
      
      console.log('🔥 Creating user with data:', userData);
      
      const createUserResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': authData.data.token
        },
        body: JSON.stringify(userData),
        mode: 'cors'
      });
      
      if (createUserResponse.ok) {
        const createUserData = await createUserResponse.json();
        console.log('✅ User created successfully:', createUserData);
        
        // Use the new token from user creation
        const newAccessToken = createUserData.data?.token || authData.data.token;
        
        // Store the new token
        if (typeof window !== 'undefined') {
          localStorage.setItem('debug_student_access_token', newAccessToken);
          localStorage.setItem('debug_student_access_token_timestamp', new Date().toISOString());
          console.log('🔑 New access token stored');
        }
        
        // Continue with student data fetch using new token
        const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/user/student?email=${encodeURIComponent(userEmail)}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'access-token': newAccessToken
          },
          mode: 'cors'
        });
        
        console.log('🔥 External API response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
          console.log('❌ External API error:', response.status, errorText);

          // If 404 "Email not found", return empty array (user exists but no student data)
          if (response.status === 404) {
      return {
              success: true,
              students: [],
        ssoEmail: userEmail,
              message: 'User created but no student data found'
            };
          }
          
          return {
            success: false,
            error: `External API error: ${response.status} - ${errorText}`,
            students: [],
            ssoEmail: userEmail
      };
    }

    const data = await response.json();
        console.log('🔥 External API response:', data);
        
        // Handle response format
        let students = [];
        let isSuccess = false;

    if (data.success && Array.isArray(data.students)) {
          students = data.students;
          isSuccess = true;
        } else if (data.statusCode === 200 && Array.isArray(data.data)) {
          students = data.data;
          isSuccess = true;
        } else if (data.data && Array.isArray(data.data.students)) {
          students = data.data.students;
          isSuccess = true;
        } else if (Array.isArray(data)) {
          students = data;
          isSuccess = true;
        }
        
        if (isSuccess) {
          console.log(`✅ Found ${students.length} students for email: ${userEmail}`);
      return {
        success: true,
            students: students,
            ssoEmail: userEmail
          };
        } else {
          console.log('ℹ️ No student data found for new user');
          return {
            success: true,
            students: [],
            ssoEmail: userEmail,
            message: 'User created but no student data found'
          };
        }
      } else {
        console.log('❌ Failed to create user:', createUserResponse.status);
        return {
          success: false,
          error: `Failed to create user: ${createUserResponse.status}`,
          students: [],
          ssoEmail: userEmail
        };
      }
    }
    
    // If user is already registered, continue with normal flow
    const accessToken = authData.data?.token || authData.token;
    
    if (!accessToken) {
      console.log('❌ No access token found');
      return {
        success: false,
        error: 'No access token found',
        students: [],
        ssoEmail: userEmail
      };
    }
    
    console.log('✅ Got access token via SSO');
    console.log('🔑 STUDENT ACCESS TOKEN:', accessToken);
    console.log('🔑 STUDENT ACCESS TOKEN (first 20 chars):', accessToken.substring(0, 20) + '...');
    console.log('🔑 STUDENT ACCESS TOKEN (last 20 chars):', '...' + accessToken.substring(accessToken.length - 20));
    console.log('🔑 STUDENT ACCESS TOKEN (length):', accessToken.length);
    console.log('🔑 STUDENT ACCESS TOKEN (full):', accessToken);
    
    // Store access token in localStorage for debugging
    if (typeof window !== 'undefined') {
      localStorage.setItem('debug_student_access_token', accessToken);
      localStorage.setItem('debug_student_access_token_timestamp', new Date().toISOString());
      console.log('🔑 STUDENT ACCESS TOKEN stored in localStorage for debugging');
    }

    // Call student API directly with email parameter
    console.log('🔥 Calling external student API directly...');
    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/user/student?email=${encodeURIComponent(userEmail)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      },
      mode: 'cors'
    });

    console.log('🔥 External API response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.log('❌ External API error:', response.status, errorText);
      return {
        success: false,
        error: `External API error: ${response.status} - ${errorText}`,
        students: [],
        ssoEmail: userEmail
      };
    }

    const data = await response.json();
    console.log('🔥 External API response:', data);
    console.log('🔥 External API response structure:', {
      statusCode: data.statusCode,
      message: data.message,
      data: data.data,
      success: data.success,
        students: data.students,
      dataType: typeof data.data,
      dataIsArray: Array.isArray(data.data),
      dataLength: data.data?.length
    });

    // Handle different response formats
    let students = [];
    let isSuccess = false;

    // Format 1: { success: true, students: [...] }
    if (data.success && Array.isArray(data.students)) {
      students = data.students;
      isSuccess = true;
    }
    // Format 2: { statusCode: 200, data: [...] }
    else if (data.statusCode === 200 && Array.isArray(data.data)) {
      students = data.data;
      isSuccess = true;
    }
    // Format 3: { data: { students: [...] } }
    else if (data.data && Array.isArray(data.data.students)) {
      students = data.data.students;
      isSuccess = true;
    }
    // Format 4: Direct array response
    else if (Array.isArray(data)) {
      students = data;
      isSuccess = true;
    }

    if (isSuccess) {
      console.log(`✅ Found ${students.length} students for email: ${userEmail}`);
      
      // Ensure email from SSO session is used for each student if not present
      const studentsWithEmail = students.map((student: any) => {
        if (!student.email && userEmail) {
          student.email = userEmail;
          console.log('✅ Using SSO email for student:', userEmail);
        }
        return student;
      });
      
      return {
        success: true,
        students: studentsWithEmail,
        ssoEmail: userEmail
      };
    } else {
      console.log('❌ Invalid external API response format:', data);
      
      // Check if it's a 404 "Email not found" - this means user exists but no student data
      if (data.statusCode === 404 && data.message === 'Email not found') {
        console.log('ℹ️ User exists but no student data found - returning empty array');
        return {
          success: true,
          students: [],
          ssoEmail: userEmail,
          message: 'User exists but no student data found'
        };
      }
      


      return {
        success: false,
        error: data.error || data.message || 'Invalid response format',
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

interface FormSubmissionData {
  fullname: string;
  email: string;
  phone: string;
  info_id: string | number;
  message?: string;
  agree: boolean | string;
  level_id: string | number;
  company_id: string | number;
  school_id?: string | number;
  grade_id?: string | number;
  academic_year_id?: string | number;
}

export const submitFormDirectSimple = async (formData: FormSubmissionData) => {
  console.log('🔥🔥🔥 FORM SUBMISSION - API CALL TO /api/eduhub/v1/form');
  console.log('🔥 Submitting form data:', formData);
  
  try {
    // Get SSO session first
    const sessionResponse = await fetch('/api/auth/me');
    if (!sessionResponse.ok) {
      throw new Error('Failed to get SSO session');
    }
    
    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;
    
    if (!userEmail) {
      throw new Error('No email found in SSO session');
    }
    
    // Get auth token
    const authResponse = await fetch(`${getApiUrl()}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken()
      }),
      mode: 'cors'
    });
    
    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }
    
    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;
    
    if (!accessToken) {
      throw new Error('No access token found');
    }
    
    // Prepare data according to API requirements
    const apiData: Record<string, string | number> = {
      fullname: formData.fullname,
      email: formData.email,
      phone: formData.phone,
      info_id: formData.info_id,
      message: formData.message || 'No message',
      agree: formData.agree ? 't' : 'f', // Convert boolean to 't'/'f'
      grade_id: formData.level_id, // Map level_id to grade_id
      school_id: formData.company_id || formData.school_id || 1
    };

    // Add academic_year_id if available
    if (formData.academic_year_id) {
      apiData.academic_year_id = formData.academic_year_id;
    }
    
    console.log('🔥 API request data:', apiData);
    console.log('🔥 API URL:', `${getApiUrl()}/api/eduhub/v1/form`);
    console.log('🔥 Request headers:', {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'access-token': accessToken ? 'Present' : 'Missing'
    });
    
    // Call create API
    const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      },
      body: JSON.stringify(apiData),
      mode: 'cors'
    });
    
    console.log('🔥 API response status:', response.status);
    console.log('🔥 API response headers:', Object.fromEntries(response.headers.entries()));
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ API error:', errorText);
      throw new Error(`API error: ${response.status} - ${errorText}`);
    }
    
    const result = await response.json();
    console.log('✅ API response:', result);
    console.log('🔥 Response structure:', {
      statusCode: result.statusCode,
      message: result.message,
      hasData: !!result.data,
      dataKeys: result.data ? Object.keys(result.data) : 'no data'
    });
    
    // Check for success in multiple possible formats
    const isSuccess = (
      result.statusCode === 200 || 
      result.status === 200 || 
      result.success === true ||
      (result.data && (result.data.registration_number || result.data.id_admission))
    );
    
    // Handle cases where data might be in different locations
    const responseData = result.data || result || {};
    
    if (isSuccess && (responseData.registration_number || responseData.id_admission)) {
      // Store form data in localStorage for debugging
      if (typeof window !== 'undefined') {
        const storedData = {
          formData: formData,
          apiData: apiData,
          response: result,
          timestamp: new Date().toISOString()
        };
        
        localStorage.setItem('student_form_data', JSON.stringify(storedData));
        console.log('✅ Form data stored in localStorage:', storedData);
      }
      
      return {
        success: true,
        data: responseData
      };
    } else {
      console.error('❌ Invalid API response format:', {
        statusCode: result.statusCode,
        message: result.message,
        data: result.data,
        fullResponse: result
      });
      
      // Try to provide more helpful error message
      let errorMessage = `Invalid API response format.`;
      if (result.statusCode) {
        errorMessage += ` Status: ${result.statusCode}`;
      }
      if (result.message) {
        errorMessage += ` Message: ${result.message}`;
      }
      if (result.data) {
        errorMessage += ` Data: ${JSON.stringify(result.data)}`;
      }
      
      throw new Error(errorMessage);
    }
    
  } catch (error) {
    console.error('❌ Failed to submit form:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

// Additional API functions for other endpoints
export const fetchProvincesDirect = async () => {
    console.log('🔥🔥🔥 PROVINCES - DIRECT API CALL WITH SSO');
    
  try {
    const sessionResponse = await fetch('/api/auth/me');
    if (!sessionResponse.ok) {
      throw new Error('Failed to get SSO session');
    }
    
    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;
    
    if (!userEmail) {
      throw new Error('No email found in SSO session');
    }
    
    const API_BASE_URL = getApiUrl();
    
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken()
      }),
      mode: 'cors'
    });
    
    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }
    
    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;
    
    if (!accessToken) {
      throw new Error('No access token found');
    }
    
    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/province`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      },
      mode: 'cors'
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Provinces API failed: ${response.status}`, errorText);
      throw new Error(`Provinces API failed: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    console.log('✅ Provinces API response:', data);
    return data;
    
  } catch (error) {
    console.error('❌ Failed to fetch provinces:', error);
    return {
      statusCode: 500,
      message: 'Failed to fetch provinces',
      data: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export const fetchCitiesDirect = async (provinceId: string) => {
    console.log('🔥🔥🔥 CITIES - DIRECT API CALL WITH SSO for province:', provinceId);
    
  try {
    const sessionResponse = await fetch('/api/auth/me');
    if (!sessionResponse.ok) {
      throw new Error('Failed to get SSO session');
    }
    
    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;
    
    if (!userEmail) {
      throw new Error('No email found in SSO session');
    }
    
    const API_BASE_URL = getApiUrl();
    
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken()
      }),
      mode: 'cors'
    });
    
    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }
    
    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;
    
    if (!accessToken) {
      throw new Error('No access token found');
    }
    
    // Try multiple possible parameter names for cities API
    const possibleUrls = [
      `${API_BASE_URL}/api/eduhub/v1/city?provinceId=${provinceId}`,
      `${API_BASE_URL}/api/eduhub/v1/city?province_id=${provinceId}`,
      `${API_BASE_URL}/api/eduhub/v1/city?province=${provinceId}`,
      `${API_BASE_URL}/api/eduhub/v1/cities?provinceId=${provinceId}`,
      `${API_BASE_URL}/api/eduhub/v1/cities?province_id=${provinceId}`,
      `${API_BASE_URL}/api/eduhub/v1/cities?province=${provinceId}`
    ];

    let response;
    let lastError;

    for (const url of possibleUrls) {
      try {
        console.log('🔥 Trying cities API URL:', url);
        response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'access-token': accessToken
          },
          mode: 'cors'
        });
        
        if (response.ok) {
          console.log('✅ Cities API success with URL:', url);
          break;
        } else {
          console.log('⚠️ Cities API failed with URL:', url, 'Status:', response.status);
          lastError = `Failed with URL: ${url}, Status: ${response.status}`;
        }
      } catch (error) {
        console.log('❌ Cities API error with URL:', url, error);
        lastError = error;
      }
    }

    if (!response || !response.ok) {
      console.error(`❌ All cities API URLs failed. Last error:`, lastError);
      throw new Error(`Cities API failed: ${lastError}`);
    }
    
    const data = await response.json();
    console.log('✅ Cities API response:', data);
    return data;
    
  } catch (error) {
    console.error('❌ Failed to fetch cities:', error);
    return {
      statusCode: 500,
      message: 'Failed to fetch cities',
      data: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export const fetchDistrictsDirect = async (cityId: string) => {
    console.log('🔥🔥🔥 DISTRICTS - DIRECT API CALL WITH SSO for city:', cityId);
    
  try {
    const sessionResponse = await fetch('/api/auth/me');
    if (!sessionResponse.ok) {
      throw new Error('Failed to get SSO session');
    }
    
    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;
    
    if (!userEmail) {
      throw new Error('No email found in SSO session');
    }
    
    const API_BASE_URL = getApiUrl();
    
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken()
      }),
      mode: 'cors'
    });
    
    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }
    
    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;
    
    if (!accessToken) {
      throw new Error('No access token found');
    }
    
    // Try multiple possible parameter names for districts API
    const possibleUrls = [
      `${API_BASE_URL}/api/eduhub/v1/district?cityId=${cityId}`,
      `${API_BASE_URL}/api/eduhub/v1/district?city_id=${cityId}`,
      `${API_BASE_URL}/api/eduhub/v1/district?city=${cityId}`,
      `${API_BASE_URL}/api/eduhub/v1/districts?cityId=${cityId}`,
      `${API_BASE_URL}/api/eduhub/v1/districts?city_id=${cityId}`,
      `${API_BASE_URL}/api/eduhub/v1/districts?city=${cityId}`
    ];

    let response;
    let lastError;

    for (const url of possibleUrls) {
      try {
        console.log('🔥 Trying districts API URL:', url);
        response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'access-token': accessToken
          },
          mode: 'cors'
        });
        
        if (response.ok) {
          console.log('✅ Districts API success with URL:', url);
          break;
        } else {
          console.log('⚠️ Districts API failed with URL:', url, 'Status:', response.status);
          lastError = `Failed with URL: ${url}, Status: ${response.status}`;
        }
      } catch (error) {
        console.log('❌ Districts API error with URL:', url, error);
        lastError = error;
      }
    }

    if (!response || !response.ok) {
      console.error(`❌ All districts API URLs failed. Last error:`, lastError);
      throw new Error(`Districts API failed: ${lastError}`);
    }
    
    const data = await response.json();
    console.log('✅ Districts API response:', data);
    return data;
    
  } catch (error) {
    console.error('❌ Failed to fetch districts:', error);
    return {
      statusCode: 500,
      message: 'Failed to fetch districts',
      data: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export const fetchSubdistrictsDirect = async (districtId: string) => {
    console.log('🔥🔥🔥 SUBDISTRICTS - DIRECT API CALL WITH SSO for district:', districtId);
    
  try {
    const sessionResponse = await fetch('/api/auth/me');
    if (!sessionResponse.ok) {
      throw new Error('Failed to get SSO session');
    }
    
    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;
    
    if (!userEmail) {
      throw new Error('No email found in SSO session');
    }
    
    const API_BASE_URL = getApiUrl();
    
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken()
      }),
      mode: 'cors'
    });
    
    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }
    
    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;
    
    if (!accessToken) {
      throw new Error('No access token found');
    }
    
    // Try different parameter names and endpoints that the API might expect
    let response;
    let lastError;
    
    // Try 1: sub_district with district_id parameter (correct endpoint)
    try {
      console.log('🔥 Trying sub_district with district_id parameter...');
      response = await fetch(`${API_BASE_URL}/api/eduhub/v1/sub_district?district_id=${districtId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': accessToken
        },
        mode: 'cors'
      });
      
      if (response.ok) {
        console.log('✅ Subdistricts API success with sub_district endpoint');
      } else {
        throw new Error(`Failed with sub_district: ${response.status}`);
      }
    } catch (error1) {
      console.log('⚠️ district_id parameter failed, trying districtId...');
      lastError = error1;
      
      // Try 2: sub_district with districtId parameter
      try {
        response = await fetch(`${API_BASE_URL}/api/eduhub/v1/sub_district?districtId=${districtId}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'access-token': accessToken
          },
          mode: 'cors'
        });
        
        if (response.ok) {
          console.log('✅ Subdistricts API success with sub_district and districtId parameter');
        } else {
          throw new Error(`Failed with sub_district districtId: ${response.status}`);
        }
      } catch (error2) {
        console.log('⚠️ districtId parameter failed, trying subdistrict endpoint...');
        lastError = error2;
        
        // Try 3: subdistricts (plural) with district_id parameter as fallback
        try {
          response = await fetch(`${API_BASE_URL}/api/eduhub/v1/subdistricts?district_id=${districtId}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'access-token': accessToken
            },
            mode: 'cors'
          });
          
          if (response.ok) {
            console.log('✅ Subdistricts API success with subdistricts fallback endpoint');
          } else {
            throw new Error(`Failed with subdistricts fallback: ${response.status}`);
          }
        } catch (error3) {
          console.log('⚠️ All subdistricts endpoints failed');
          lastError = error3;
          throw lastError;
        }
      }
    }
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Subdistricts API failed: ${response.status}`, errorText);
      throw new Error(`Subdistricts API failed: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    console.log('✅ Subdistricts API response:', data);
    return data;
    
  } catch (error) {
    console.error('❌ Failed to fetch subdistricts:', error);
    return {
      statusCode: 500,
      message: 'Failed to fetch subdistricts',
      data: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export const fetchJobsDirect = async () => {
    console.log('🔥🔥🔥 JOBS - DIRECT API CALL WITH SSO');
    
  try {
    const sessionResponse = await fetch('/api/auth/me');
    if (!sessionResponse.ok) {
      throw new Error('Failed to get SSO session');
    }
    
    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;
    
    if (!userEmail) {
      throw new Error('No email found in SSO session');
    }
    
    const API_BASE_URL = getApiUrl();
    
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken()
      }),
      mode: 'cors'
    });
    
    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }
    
    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;
    
    if (!accessToken) {
      throw new Error('No access token found');
    }
    
    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/job`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      },
      mode: 'cors'
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Jobs API failed: ${response.status}`, errorText);
      throw new Error(`Jobs API failed: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    console.log('✅ Jobs API response:', data);
    return data;
    
  } catch (error) {
    console.error('❌ Failed to fetch jobs:', error);
    return {
      statusCode: 500,
      message: 'Failed to fetch jobs',
      data: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export const fetchIncomesDirect = async () => {
    console.log('🔥🔥🔥 INCOMES - DIRECT API CALL WITH SSO');
    
  try {
    const sessionResponse = await fetch('/api/auth/me');
    if (!sessionResponse.ok) {
      throw new Error('Failed to get SSO session');
    }
    
    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;
    
    if (!userEmail) {
      throw new Error('No email found in SSO session');
    }
    
    const API_BASE_URL = getApiUrl();
    
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken()
      }),
      mode: 'cors'
    });
    
    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }
    
    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;
    
    if (!accessToken) {
      throw new Error('No access token found');
    }
    
    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/income`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      },
      mode: 'cors'
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Incomes API failed: ${response.status}`, errorText);
      throw new Error(`Incomes API failed: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    console.log('✅ Incomes API response:', data);
    return data;
    
  } catch (error) {
    console.error('❌ Failed to fetch incomes:', error);
    return {
      statusCode: 500,
      message: 'Failed to fetch incomes',
      data: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

export const fetchEducationsDirect = async () => {
    console.log('🔥🔥🔥 EDUCATIONS - DIRECT API CALL WITH SSO');
    
  try {
    const sessionResponse = await fetch('/api/auth/me');
    if (!sessionResponse.ok) {
      throw new Error('Failed to get SSO session');
    }
    
    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;
    
    if (!userEmail) {
      throw new Error('No email found in SSO session');
    }
    
    const API_BASE_URL = getApiUrl();
    
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken()
      }),
      mode: 'cors'
    });
    
    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }
    
    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;
    
    if (!accessToken) {
      throw new Error('No access token found');
    }
    
    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/education`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      },
      mode: 'cors'
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Educations API failed: ${response.status}`, errorText);
      throw new Error(`Educations API failed: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    console.log('✅ Educations API response:', data);
    return data;
    
  } catch (error) {
    console.error('❌ Failed to fetch educations:', error);
    return {
      statusCode: 500,
      message: 'Failed to fetch educations',
      data: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

// Edit form data using external API
interface UpdateFormData {
  [key: string]: string | number | boolean | null;
}

export const editFormDataDirect = async (formId: string, updateData: UpdateFormData) => {
  console.log('🔥🔥🔥 EDIT FORM DATA - DIRECT API CALL WITH SSO');
  console.log('🔥 Form ID:', formId);
  console.log('🔥 Update Data:', updateData);

  try {
    // Get SSO session first to get user email
    const sessionResponse = await fetch('/api/auth/me');
    if (!sessionResponse.ok) {
      throw new Error('Failed to get SSO session');
    }
    
    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;
    
    if (!userEmail) {
      throw new Error('No email found in SSO session');
    }
    
    console.log('✅ Got user email from SSO:', userEmail);

    const API_BASE_URL = getApiUrl();
    console.log('🔥 EDIT FORM - API_BASE_URL:', API_BASE_URL);

    // Get auth token using SSO email
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken()
      }),
      mode: 'cors'
    });
    
    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }
    
    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;
    
    if (!accessToken) {
      throw new Error('No access token found');
    }
    
    console.log('✅ Got access token via SSO');
    
    // Call edit form API
    console.log('🔥 Calling edit form API...');
    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/form`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      },
      body: JSON.stringify({
        id: formId,
        ...updateData
      }),
      mode: 'cors'
    });

    console.log('🔥 Edit form API response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Edit form API failed: ${response.status}`, errorText);
      throw new Error(`Edit form API failed: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('✅ Edit form API response:', data);

    if (data.statusCode === 200 || data.success) {
      console.log('✅ Form data updated successfully');
      return {
        statusCode: 200,
        message: 'Form updated successfully',
        data: data.data || data,
        success: true
      };
    } else {
      console.log('❌ Invalid edit form API response format:', data);
      return {
        statusCode: 500,
        message: 'Invalid response format',
        data: null,
        success: false,
        error: data.error || data.message || 'Invalid response format'
      };
    }
  } catch (error) {
    console.error('❌ Failed to edit form data:', error);
    return {
      statusCode: 500,
      message: 'Failed to edit form data',
      data: null,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};