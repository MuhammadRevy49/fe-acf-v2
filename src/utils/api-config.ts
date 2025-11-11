// Clean version without duplicates - will replace original

import { NextRequest } from "next/server";

// Helper functions untuk environment variables - bisa di-export untuk digunakan di page lain
export const getApiUrl = () =>
  process.env.NEXT_PUBLIC_API_HOST || "https://api-acf-admission-v1.cinte.id";
export const getSsoToken = () => {
  // Cek apakah ada access token yang tersimpan dari login sebelumnya
  const storedToken = getStoredAccessToken();

  if (storedToken) {
    return storedToken;
  }

  // Fallback ke environment variable atau default
  const envToken = process.env.NEXT_PUBLIC_SSO_TOKEN;

  // Gunakan environment token jika ada, atau fallback ke default
  if (envToken) {
    return envToken;
  }

  return "sso-token";
};

// Helper function untuk mendapatkan access token yang tersimpan
export const getStoredAccessToken = () => {
  if (typeof window === "undefined") {
    return null;
  }

  // Cek berbagai localStorage keys untuk access token
  const tokenKeys = [
    "debug_home_access_token",
    "debug_user_login_access_token",
    "debug_student_access_token",
    "debug_summary_access_token",
    "debug_access_token",
    "debug_test_access_token",
  ];

  for (const key of tokenKeys) {
    const token = localStorage.getItem(key);

    if (token) {
      return token;
    }
  }

  return null;
};

// Helper function untuk mendapatkan valid access token
export const getValidAccessToken = async () => {
  // Cek apakah ada stored token
  const storedToken = getStoredAccessToken();
  if (storedToken) {
    return storedToken;
  }

  // Jika tidak ada stored token, coba dapatkan dari SSO
  try {
    // Get SSO session first
    const sessionResponse = await fetch("/api/auth/me");
    if (!sessionResponse.ok) {
      throw new Error("Failed to get SSO session");
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      throw new Error("No email found in SSO session");
    }

    // Get auth token using SSO email
    const authResponse = await fetch(`${getApiUrl()}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: "sso-token", // Use default SSO token for auth
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      throw new Error("No access token found");
    }

    // Store the new token
    storeAccessToken(accessToken, "valid_token");

    return accessToken;
  } catch (error) {
    console.error("❌ Failed to get valid access token:", error);
    throw error;
  }
};

// Helper function untuk menyimpan access token
export const storeAccessToken = (token: string, type: string = "general") => {
  if (typeof window === "undefined") return;

  const key = `debug_${type}_access_token`;
  localStorage.setItem(key, token);
  localStorage.setItem(`${key}_timestamp`, new Date().toISOString());
};

// User login function untuk user baru - create user dengan access token
export const loginUserNew = async (userData: {
  fullname: string;
  email: string;
  phone: string;
  id_google: string;
  picture_url: string;
}) => {
  try {
    const API_BASE_URL = getApiUrl();

    // Step 1: Get access token first

    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userData.email,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      const errorText = await authResponse.text();
      console.error(`❌ Auth failed: ${authResponse.status}`, errorText);
      throw new Error(`Auth failed: ${authResponse.status} - ${errorText}`);
    }

    const authData = await authResponse.json();

    const accessToken = authData.data?.token;

    if (!accessToken) {
      throw new Error("No access token found in auth response");
    }

    // Step 2: Create user dengan access token

    const userResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/user`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "access-token": accessToken,
      },
      body: JSON.stringify({
        fullname: userData.fullname,
        email: userData.email,
        phone: userData.phone,
        id_google: userData.id_google,
        picture_url: userData.picture_url,
      }),
      mode: "cors",
    });

    if (!userResponse.ok) {
      const errorText = await userResponse.text();

      // Parse error response to provide better error messages
      try {
        const errorData = JSON.parse(errorText);
        if (
          errorData.status === "invalidInput" &&
          errorData.errors?.email?.includes("The email has already been taken.")
        ) {
          // Silent handling for existing email - no error logs

          return {
            success: true,
            message: "User already exists",
            existingUser: true,
          };
        } else {
          // Only log errors for actual problems

          console.error(
            `❌ User API failed: ${userResponse.status}`,
            errorText
          );
          throw new Error(
            `User API failed: ${userResponse.status} - ${errorText}`
          );
        }
      } catch (parseError) {
        console.error(`❌ User API failed: ${userResponse.status}`, errorText);
        throw new Error(
          `User API failed: ${userResponse.status} - ${errorText}`
        );
      }
    }

    const userResult = await userResponse.json();

    if (!userResult.data || !userResult.data.email) {
      throw new Error("Invalid user response format");
    }

    const userEmail = userResult.data.email;

    // Store user data and access token in localStorage for debugging
    if (typeof window !== "undefined") {
      storeAccessToken(accessToken, "user_login");
      localStorage.setItem("debug_user_data", JSON.stringify(userResult.data));
      localStorage.setItem("debug_user_response", JSON.stringify(userResult));
      localStorage.setItem("debug_auth_response", JSON.stringify(authData));
    }

    return {
      success: true,
      user: userResult.data,
      accessToken: accessToken,
      message: userResult.message || "User created successfully",
      existingUser: false,
    };
  } catch (error) {
    console.error("❌ Failed to login user:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      user: null,
      accessToken: null,
    };
  }
};

// Direct API calls without fallback data
export const fetchAcademicYearsDirect = async () => {
  try {
    // Get SSO session first to get user email
    const sessionResponse = await fetch("/api/auth/me");
    if (!sessionResponse.ok) {
      throw new Error("Failed to get SSO session");
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      throw new Error("No email found in SSO session");
    }

    // Get auth token using SSO email
    const authResponse = await fetch(`${getApiUrl()}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      throw new Error("No access token found");
    }

    // Store access token in localStorage for debugging
    if (typeof window !== "undefined") {
      localStorage.setItem("debug_access_token", accessToken);
      localStorage.setItem(
        "debug_access_token_timestamp",
        new Date().toISOString()
      );
    }

    // Call academic years API
    const response = await fetch(`${getApiUrl()}/api/eduhub/v1/academic_year`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "access-token": accessToken,
      },
      mode: "cors",
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        `❌ Academic Years API failed: ${response.status}`,
        errorText
      );
      throw new Error(
        `Academic Years API failed: ${response.status} - ${errorText}`
      );
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("❌ Failed to fetch academic years:", error);
    return {
      statusCode: 500,
      message: "Failed to fetch academic years",
      data: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

export const fetchInformationSourcesDirect = async () => {
  try {
    // Get SSO session first to get user email
    const sessionResponse = await fetch("/api/auth/me");
    if (!sessionResponse.ok) {
      throw new Error("Failed to get SSO session");
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      throw new Error("No email found in SSO session");
    }

    const API_BASE_URL = getApiUrl();

    // Get auth token using SSO email
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      throw new Error("No access token found");
    }

    // Call information sources API directly
    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/info`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "access-token": accessToken,
      },
      mode: "cors",
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        `❌ Information Sources API failed: ${response.status}`,
        errorText
      );
      throw new Error(
        `Information Sources API failed: ${response.status} - ${errorText}`
      );
    }

    const data = await response.json();

    // Handle different response formats
    let informationSources = [];
    let isSuccess = false;

    // Format 1: { success: true, data: [...] }
    if (data.success && Array.isArray(data.data)) {
      informationSources = data.data;
      isSuccess = true;
    }
    // Format 2: { statusCode: 200, data: [...] }
    else if (data.statusCode === 200 && Array.isArray(data.data)) {
      informationSources = data.data;
      isSuccess = true;
    }
    // Format 3: { data: { info: [...] } }
    else if (data.data && Array.isArray(data.data.info)) {
      informationSources = data.data.info;
      isSuccess = true;
    }
    // Format 4: Direct array response
    else if (Array.isArray(data)) {
      informationSources = data;
      isSuccess = true;
    }
    // Format 5: { data: [...] } (without success field)
    else if (data.data && Array.isArray(data.data) && !data.success) {
      informationSources = data.data;
      isSuccess = true;
    }
    // Format 6: Check if data exists but not in expected format
    else if (data.data) {
      // Try to extract any array from the data
      if (typeof data.data === "object") {
        const keys = Object.keys(data.data);

        // Look for any array property
        for (const key of keys) {
          if (Array.isArray(data.data[key])) {
            informationSources = data.data[key];
            isSuccess = true;

            break;
          }
        }
      }
    }

    if (isSuccess) {
      return {
        statusCode: 200,
        message: "Success",
        data: informationSources,
      };
    } else {
      return {
        statusCode: 500,
        message: "Invalid response format",
        data: [],
        error: data.error || data.message || "Invalid response format",
      };
    }
  } catch (error) {
    console.error("❌ Failed to fetch information sources:", error);
    return {
      statusCode: 500,
      message: "Failed to fetch information sources",
      data: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

export const fetchSchoolsDirect = async () => {
  try {
    // Get SSO session first to get user email
    const sessionResponse = await fetch("/api/auth/me");
    if (!sessionResponse.ok) {
      throw new Error("Failed to get SSO session");
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      throw new Error("No email found in SSO session");
    }

    const API_BASE_URL = getApiUrl();

    // Get auth token using SSO email
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      throw new Error("No access token found");
    }

    // Call schools API
    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/school`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "access-token": accessToken,
      },
      mode: "cors",
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Schools API failed: ${response.status}`, errorText);
      throw new Error(`Schools API failed: ${response.status} - ${errorText}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("❌ Failed to fetch schools:", error);
    return {
      statusCode: 500,
      message: "Failed to fetch schools",
      data: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

export const fetchLevelsDirect = async (schoolId?: string) => {
  if (!schoolId) {
    return {
      statusCode: 200,
      message: "Success (Fallback Data)",
      data: [],
    };
  }

  try {
    // Get SSO session first to get user email
    const sessionResponse = await fetch("/api/auth/me");
    if (!sessionResponse.ok) {
      throw new Error("Failed to get SSO session");
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      throw new Error("No email found in SSO session");
    }

    const API_BASE_URL = getApiUrl();

    // Get auth token using SSO email
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      throw new Error("No access token found");
    }

    // Call levels API directly with schoolId parameter
    // Try different parameter names that the API might expect
    const response = await fetch(
      `${API_BASE_URL}/api/eduhub/v1/level?school_id=${schoolId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "access-token": accessToken,
        },
        mode: "cors",
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Levels API failed: ${response.status}`, errorText);
      throw new Error(`Levels API failed: ${response.status} - ${errorText}`);
    }

    const data = await response.json();

    // Handle different response formats
    let levels = [];
    let isSuccess = false;

    // Format 1: { success: true, data: [...] }
    if (data.success && Array.isArray(data.data)) {
      levels = data.data;
      isSuccess = true;
    }
    // Format 2: { statusCode: 200, data: [...] }
    else if (data.statusCode === 200 && Array.isArray(data.data)) {
      levels = data.data;
      isSuccess = true;
    }
    // Format 3: { data: { levels: [...] } }
    else if (data.data && Array.isArray(data.data.levels)) {
      levels = data.data.levels;
      isSuccess = true;
    }
    // Format 4: Direct array response
    else if (Array.isArray(data)) {
      levels = data;
      isSuccess = true;
    }
    // Format 5: { data: [...] } (without success field)
    else if (data.data && Array.isArray(data.data) && !data.success) {
      levels = data.data;
      isSuccess = true;
    }
    // Format 6: Check if data exists but not in expected format
    else if (data.data) {
      // Try to extract any array from the data
      if (typeof data.data === "object") {
        const keys = Object.keys(data.data);

        // Look for any array property
        for (const key of keys) {
          if (Array.isArray(data.data[key])) {
            levels = data.data[key];
            isSuccess = true;

            break;
          }
        }
      }
    }

    if (isSuccess) {
      return {
        statusCode: 200,
        message: "Success",
        data: levels,
      };
    } else {
      return {
        statusCode: 500,
        message: "Invalid response format",
        data: [],
        error: data.error || data.message || "Invalid response format",
      };
    }
  } catch (error) {
    console.error("❌ Failed to fetch levels:", error);
    return {
      statusCode: 500,
      message: "Failed to fetch levels",
      data: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

// Student data function (focus on this one)
export async function getCurrentStudentsFromSSO() {
  try {
    // First, get SSO session to get email

    const sessionResponse = await fetch("/api/auth/me");

    if (!sessionResponse.ok) {
      return {
        success: false,
        error: "Failed to get SSO session",
        students: [],
        ssoEmail: "Session failed",
      };
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      return {
        success: false,
        error: "No email found in SSO session",
        students: [],
        ssoEmail: "No email",
      };
    }

    const API_BASE_URL = getApiUrl();

    // Get auth token using SSO email
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      return {
        success: false,
        error: `Auth failed: ${authResponse.status}`,
        students: [],
        ssoEmail: userEmail,
      };
    }

    const authData = await authResponse.json();

    // Check if user is not registered
    if (authData.message === "notRegistered") {
      // Create new user
      const userData = {
        fullname: "User", // Will be updated from SSO session
        email: userEmail,
        phone: "6285156203279",
        id_google: "google_id",
        picture_url: "default.jpg",
      };

      // Get SSO session to get user details
      try {
        const sessionResponse = await fetch("/api/auth/me");
        if (sessionResponse.ok) {
          const sessionData = await sessionResponse.json();
          if (sessionData.user) {
            userData.fullname =
              sessionData.user.name || sessionData.user.fullname || "User";
            userData.id_google = sessionData.user.id || "google_id";
            userData.picture_url = sessionData.user.image || "default.jpg";
          }
        }
      } catch (error) {}

      const createUserResponse = await fetch(
        `${API_BASE_URL}/api/eduhub/v1/user`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "access-token": authData.data.token,
          },
          body: JSON.stringify(userData),
          mode: "cors",
        }
      );

      if (createUserResponse.ok) {
        const createUserData = await createUserResponse.json();

        // Use the new token from user creation
        const newAccessToken =
          createUserData.data?.token || authData.data.token;

        // Store the new token
        if (typeof window !== "undefined") {
          localStorage.setItem("debug_student_access_token", newAccessToken);
          localStorage.setItem(
            "debug_student_access_token_timestamp",
            new Date().toISOString()
          );
        }

        // Continue with student data fetch using new token
        const response = await fetch(
          `${API_BASE_URL}/api/eduhub/v1/user/student?email=${encodeURIComponent(
            userEmail
          )}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              "access-token": newAccessToken,
            },
            mode: "cors",
          }
        );

        if (!response.ok) {
          const errorText = await response.text();

          // If 404 "Email not found", return empty array (user exists but no student data)
          if (response.status === 404) {
            return {
              success: true,
              students: [],
              ssoEmail: userEmail,
              message: "User created but no student data found",
            };
          }

          return {
            success: false,
            error: `External API error: ${response.status} - ${errorText}`,
            students: [],
            ssoEmail: userEmail,
          };
        }

        const data = await response.json();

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
          return {
            success: true,
            students: students,
            ssoEmail: userEmail,
          };
        } else {
          return {
            success: true,
            students: [],
            ssoEmail: userEmail,
            message: "User created but no student data found",
          };
        }
      } else {
        return {
          success: false,
          error: `Failed to create user: ${createUserResponse.status}`,
          students: [],
          ssoEmail: userEmail,
        };
      }
    }

    // If user is already registered, continue with normal flow
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      return {
        success: false,
        error: "No access token found",
        students: [],
        ssoEmail: userEmail,
      };
    }

    // Store access token in localStorage for debugging
    if (typeof window !== "undefined") {
      localStorage.setItem("debug_student_access_token", accessToken);
      localStorage.setItem(
        "debug_student_access_token_timestamp",
        new Date().toISOString()
      );
    }

    // Call student API directly with email parameter

    const response = await fetch(
      `${API_BASE_URL}/api/eduhub/v1/user/student?email=${encodeURIComponent(
        userEmail
      )}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "access-token": accessToken,
        },
        mode: "cors",
      }
    );

    if (!response.ok) {
      const errorText = await response.text();

      return {
        success: false,
        error: `External API error: ${response.status} - ${errorText}`,
        students: [],
        ssoEmail: userEmail,
      };
    }

    const data = await response.json();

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
      // Ensure email from SSO session is used for each student if not present
      const studentsWithEmail = students.map((student: any) => {
        if (!student.email && userEmail) {
          student.email = userEmail;
        }
        return student;
      });

      return {
        success: true,
        students: studentsWithEmail,
        ssoEmail: userEmail,
      };
    } else {
      // Check if it's a 404 "Email not found" - this means user exists but no student data
      if (data.statusCode === 404 && data.message === "Email not found") {
        return {
          success: true,
          students: [],
          ssoEmail: userEmail,
          message: "User exists but no student data found",
        };
      }

      return {
        success: false,
        error: data.error || data.message || "Invalid response format",
        ssoEmail: userEmail,
        students: [],
      };
    }
  } catch (error) {
    console.error("Error getting current students from SSO:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      students: [],
    };
  }
}

// Helper functions needed by other files
export async function makeAuthenticatedRequest(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  // Simple implementation for compatibility
  return fetch(endpoint, options);
}

export const submitForm = async (formData: any) => {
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
  try {
    // Get SSO session first
    const sessionResponse = await fetch("/api/auth/me");
    if (!sessionResponse.ok) {
      throw new Error("Failed to get SSO session");
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      throw new Error("No email found in SSO session");
    }

    // Get auth token
    const authResponse = await fetch(`${getApiUrl()}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      throw new Error("No access token found");
    }

    // Prepare data according to API requirements
    const apiData: Record<string, string | number> = {
      fullname: formData.fullname,
      email: formData.email,
      phone: formData.phone,
      info_id: formData.info_id,
      message: formData.message || "No message",
      agree: formData.agree ? "t" : "f", // Convert boolean to 't'/'f'
      grade_id: formData.level_id, // Map level_id to grade_id
      school_id: formData.company_id || formData.school_id || 1,
    };

    // Add academic_year_id if available
    if (formData.academic_year_id) {
      apiData.academic_year_id = formData.academic_year_id;
    }

    // Call create API
    const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "access-token": accessToken,
      },
      body: JSON.stringify(apiData),
      mode: "cors",
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ API error:", errorText);
      throw new Error(`API error: ${response.status} - ${errorText}`);
    }

    const result = await response.json();

    // Check for success in multiple possible formats
    const isSuccess =
      result.statusCode === 200 ||
      result.status === 200 ||
      result.success === true ||
      (result.data &&
        (result.data.registration_number || result.data.id_admission));

    // Handle cases where data might be in different locations
    const responseData = result.data || result || {};

    if (
      isSuccess &&
      (responseData.registration_number || responseData.id_admission)
    ) {
      // Store form data in localStorage for debugging
      if (typeof window !== "undefined") {
        const storedData = {
          formData: formData,
          apiData: apiData,
          response: result,
          timestamp: new Date().toISOString(),
        };

        localStorage.setItem("student_form_data", JSON.stringify(storedData));
      }

      return {
        success: true,
        data: responseData,
      };
    } else {
      console.error("❌ Invalid API response format:", {
        statusCode: result.statusCode,
        message: result.message,
        data: result.data,
        fullResponse: result,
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
    console.error("❌ Failed to submit form:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

// Additional API functions for other endpoints
export const fetchProvincesDirect = async () => {
  try {
    const sessionResponse = await fetch("/api/auth/me");
    if (!sessionResponse.ok) {
      throw new Error("Failed to get SSO session");
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      throw new Error("No email found in SSO session");
    }

    const API_BASE_URL = getApiUrl();

    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      throw new Error("No access token found");
    }

    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/province`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "access-token": accessToken,
      },
      mode: "cors",
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Provinces API failed: ${response.status}`, errorText);
      throw new Error(
        `Provinces API failed: ${response.status} - ${errorText}`
      );
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("❌ Failed to fetch provinces:", error);
    return {
      statusCode: 500,
      message: "Failed to fetch provinces",
      data: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

export const fetchCitiesDirect = async (provinceId: string) => {
  try {
    const sessionResponse = await fetch("/api/auth/me");
    if (!sessionResponse.ok) {
      throw new Error("Failed to get SSO session");
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      throw new Error("No email found in SSO session");
    }

    const API_BASE_URL = getApiUrl();

    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      throw new Error("No access token found");
    }

    // Try multiple possible parameter names for cities API
    const possibleUrls = [
      `${API_BASE_URL}/api/eduhub/v1/city?provinceId=${provinceId}`,
      `${API_BASE_URL}/api/eduhub/v1/city?province_id=${provinceId}`,
      `${API_BASE_URL}/api/eduhub/v1/city?province=${provinceId}`,
      `${API_BASE_URL}/api/eduhub/v1/cities?provinceId=${provinceId}`,
      `${API_BASE_URL}/api/eduhub/v1/cities?province_id=${provinceId}`,
      `${API_BASE_URL}/api/eduhub/v1/cities?province=${provinceId}`,
    ];

    let response;
    let lastError;

    for (const url of possibleUrls) {
      try {
        response = await fetch(url, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "access-token": accessToken,
          },
          mode: "cors",
        });

        if (response.ok) {
          break;
        } else {
          lastError = `Failed with URL: ${url}, Status: ${response.status}`;
        }
      } catch (error) {
        lastError = error;
      }
    }

    if (!response || !response.ok) {
      console.error(`❌ All cities API URLs failed. Last error:`, lastError);
      throw new Error(`Cities API failed: ${lastError}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("❌ Failed to fetch cities:", error);
    return {
      statusCode: 500,
      message: "Failed to fetch cities",
      data: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

export const fetchDistrictsDirect = async (cityId: string) => {
  try {
    const sessionResponse = await fetch("/api/auth/me");
    if (!sessionResponse.ok) {
      throw new Error("Failed to get SSO session");
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      throw new Error("No email found in SSO session");
    }

    const API_BASE_URL = getApiUrl();

    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      throw new Error("No access token found");
    }

    // Try multiple possible parameter names for districts API
    const possibleUrls = [
      `${API_BASE_URL}/api/eduhub/v1/district?cityId=${cityId}`,
      `${API_BASE_URL}/api/eduhub/v1/district?city_id=${cityId}`,
      `${API_BASE_URL}/api/eduhub/v1/district?city=${cityId}`,
      `${API_BASE_URL}/api/eduhub/v1/districts?cityId=${cityId}`,
      `${API_BASE_URL}/api/eduhub/v1/districts?city_id=${cityId}`,
      `${API_BASE_URL}/api/eduhub/v1/districts?city=${cityId}`,
    ];

    let response;
    let lastError;

    for (const url of possibleUrls) {
      try {
        response = await fetch(url, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "access-token": accessToken,
          },
          mode: "cors",
        });

        if (response.ok) {
          break;
        } else {
          lastError = `Failed with URL: ${url}, Status: ${response.status}`;
        }
      } catch (error) {
        lastError = error;
      }
    }

    if (!response || !response.ok) {
      console.error(`❌ All districts API URLs failed. Last error:`, lastError);
      throw new Error(`Districts API failed: ${lastError}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("❌ Failed to fetch districts:", error);
    return {
      statusCode: 500,
      message: "Failed to fetch districts",
      data: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

export const fetchSubdistrictsDirect = async (districtId: string) => {
  try {
    const sessionResponse = await fetch("/api/auth/me");
    if (!sessionResponse.ok) {
      throw new Error("Failed to get SSO session");
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      throw new Error("No email found in SSO session");
    }

    const API_BASE_URL = getApiUrl();

    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      throw new Error("No access token found");
    }

    // Try different parameter names and endpoints that the API might expect
    let response;
    let lastError;

    // Try 1: sub_district with district_id parameter (correct endpoint)
    try {
      response = await fetch(
        `${API_BASE_URL}/api/eduhub/v1/sub_district?district_id=${districtId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "access-token": accessToken,
          },
          mode: "cors",
        }
      );

      if (response.ok) {
      } else {
        throw new Error(`Failed with sub_district: ${response.status}`);
      }
    } catch (error1) {
      lastError = error1;

      // Try 2: sub_district with districtId parameter
      try {
        response = await fetch(
          `${API_BASE_URL}/api/eduhub/v1/sub_district?districtId=${districtId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              "access-token": accessToken,
            },
            mode: "cors",
          }
        );

        if (response.ok) {
        } else {
          throw new Error(
            `Failed with sub_district districtId: ${response.status}`
          );
        }
      } catch (error2) {
        lastError = error2;

        // Try 3: subdistricts (plural) with district_id parameter as fallback
        try {
          response = await fetch(
            `${API_BASE_URL}/api/eduhub/v1/subdistricts?district_id=${districtId}`,
            {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "access-token": accessToken,
              },
              mode: "cors",
            }
          );

          if (response.ok) {
          } else {
            throw new Error(
              `Failed with subdistricts fallback: ${response.status}`
            );
          }
        } catch (error3) {
          lastError = error3;
          throw lastError;
        }
      }
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        `❌ Subdistricts API failed: ${response.status}`,
        errorText
      );
      throw new Error(
        `Subdistricts API failed: ${response.status} - ${errorText}`
      );
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("❌ Failed to fetch subdistricts:", error);
    return {
      statusCode: 500,
      message: "Failed to fetch subdistricts",
      data: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

export const fetchJobsDirect = async () => {
  try {
    const sessionResponse = await fetch("/api/auth/me");
    if (!sessionResponse.ok) {
      throw new Error("Failed to get SSO session");
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      throw new Error("No email found in SSO session");
    }

    const API_BASE_URL = getApiUrl();

    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      throw new Error("No access token found");
    }

    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/job`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "access-token": accessToken,
      },
      mode: "cors",
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Jobs API failed: ${response.status}`, errorText);
      throw new Error(`Jobs API failed: ${response.status} - ${errorText}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("❌ Failed to fetch jobs:", error);
    return {
      statusCode: 500,
      message: "Failed to fetch jobs",
      data: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

export const fetchIncomesDirect = async () => {
  try {
    const sessionResponse = await fetch("/api/auth/me");
    if (!sessionResponse.ok) {
      throw new Error("Failed to get SSO session");
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      throw new Error("No email found in SSO session");
    }

    const API_BASE_URL = getApiUrl();

    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      throw new Error("No access token found");
    }

    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/income`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "access-token": accessToken,
      },
      mode: "cors",
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Incomes API failed: ${response.status}`, errorText);
      throw new Error(`Incomes API failed: ${response.status} - ${errorText}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("❌ Failed to fetch incomes:", error);
    return {
      statusCode: 500,
      message: "Failed to fetch incomes",
      data: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

export const fetchEducationsDirect = async () => {
  try {
    const sessionResponse = await fetch("/api/auth/me");
    if (!sessionResponse.ok) {
      throw new Error("Failed to get SSO session");
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      throw new Error("No email found in SSO session");
    }

    const API_BASE_URL = getApiUrl();

    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      throw new Error("No access token found");
    }

    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/education`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "access-token": accessToken,
      },
      mode: "cors",
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Educations API failed: ${response.status}`, errorText);
      throw new Error(
        `Educations API failed: ${response.status} - ${errorText}`
      );
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("❌ Failed to fetch educations:", error);
    return {
      statusCode: 500,
      message: "Failed to fetch educations",
      data: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

// Edit form data using external API
interface UpdateFormData {
  [key: string]: string | number | boolean | null;
}

export const editFormDataDirect = async (
  formId: string,
  updateData: UpdateFormData
) => {
  try {
    // Get SSO session first to get user email
    const sessionResponse = await fetch("/api/auth/me");
    if (!sessionResponse.ok) {
      throw new Error("Failed to get SSO session");
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      throw new Error("No email found in SSO session");
    }

    const API_BASE_URL = getApiUrl();

    // Get auth token using SSO email
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      throw new Error("No access token found");
    }

    // Call edit form API

    const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/form`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "access-token": accessToken,
      },
      body: JSON.stringify({
        id: formId,
        ...updateData,
      }),
      mode: "cors",
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Edit form API failed: ${response.status}`, errorText);
      throw new Error(
        `Edit form API failed: ${response.status} - ${errorText}`
      );
    }

    const data = await response.json();

    if (data.statusCode === 200 || data.success) {
      return {
        statusCode: 200,
        message: "Form updated successfully",
        data: data.data || data,
        success: true,
      };
    } else {
      return {
        statusCode: 500,
        message: "Invalid response format",
        data: null,
        success: false,
        error: data.error || data.message || "Invalid response format",
      };
    }
  } catch (error) {
    console.error("❌ Failed to edit form data:", error);
    return {
      statusCode: 500,
      message: "Failed to edit form data",
      data: null,
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};
