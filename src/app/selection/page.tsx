"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { getApiUrl, getSsoToken } from "@/utils/api-config";
import { useAutoTokenStorage } from "@/hooks/useAutoTokenStorage";

// Interface untuk response API yang baru
interface ApiStudentResponse {
  id: string;
  school_id?: number;
  school?: string;
  level_id?: number;
  level?: string;
  student_name?: string;
  name?: string; // Alternative field name
  student_picture?: string | null; // URL from API
  [key: string]: any; // Allow additional fields
}


interface StudentData {
  students: ApiStudentResponse[];
  ssoEmail?: string;
}

export default function SelectionPage() {
  const router = useRouter();
  const [studentData, setStudentData] = useState<StudentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  
  // Auto store token after SSO login
  useAutoTokenStorage();

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.relative')) {
        // Close all dropdowns
        const dropdowns = document.querySelectorAll('.hidden');
        dropdowns.forEach(dropdown => {
          if (dropdown.classList.contains('absolute')) {
            dropdown.classList.add('hidden');
          }
        });
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  // Handle student card click to navigate to summary page for editing
  const handleStudentClick = (studentId: string) => {
    console.log('🔥 Student card clicked, navigating to summary page for student ID:', studentId);
    router.push(`/summary?id=${studentId}`);
  };

  // Edit functionality moved to summary page

  // Refresh function
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchStudentData();
    setRefreshing(false);
  };


  // Fetch student data function
    const fetchStudentData = async () => {
      try {
        setLoading(true);
        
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

      console.log('🔥 Selection page - Fetching student data from user/student endpoint with email:', userEmail);

      // Try to use cached token first
      let accessToken = localStorage.getItem('app_access_token');
      const tokenTimestamp = localStorage.getItem('app_access_token_timestamp');
      
      // Check if token is still valid (within 1 hour)
      let tokenValid = false;
      if (accessToken && tokenTimestamp) {
        const now = new Date();
        const storedTime = new Date(tokenTimestamp);
        const EXPIRATION_THRESHOLD_MS = 60 * 60 * 1000; // 1 hour
        tokenValid = (now.getTime() - storedTime.getTime()) < EXPIRATION_THRESHOLD_MS;
      }
      
      // Only fetch new token if cached token is invalid or missing
      if (!tokenValid) {
        console.log('🔥 Selection page - Getting new auth token...');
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
        accessToken = authData.data?.token || authData.token;
        
        if (!accessToken) {
          throw new Error('No access token found');
        }
        
        // Cache the new token
        localStorage.setItem('app_access_token', accessToken);
        localStorage.setItem('app_access_token_timestamp', new Date().toISOString());
      } else {
        console.log('✅ Selection page - Using cached auth token');
      }

      // Fetch student data from database using user/student endpoint with email parameter
      const apiUrl = `${getApiUrl()}/api/eduhub/v1/user/student?email=${encodeURIComponent(userEmail)}`;
      console.log('🔥 Selection page - API URL:', apiUrl);
      
      if (!accessToken) {
        throw new Error('No access token available');
      }
      
      const response = await fetch(apiUrl, {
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
        
        // Handle 404 "Email not found" silently - this is normal for users without students
        if (response.status === 404) {
          // Silent handling for no students found - no logs needed
          setStudentData({
            students: [],
            ssoEmail: userEmail
          });
          return;
        }
        
        // Only log errors for actual problems (not 404)
        console.log('🔥 Selection page - API response status:', response.status);
        console.error('❌ Selection page - API error:', errorText);
        throw new Error(`API error: ${response.status} - ${errorText}`);
      }
      
      console.log('🔥 Selection page - API response status:', response.status);

      const result = await response.json();
      console.log('🔥 Selection page - API response:', result);
      console.log('🔥 Selection page - First student data structure:', result.data?.[0]);
      console.log('🔥 Selection page - Full data array:', result.data);

      if (result.statusCode === 200 && result.data) {
        // Handle both single student and array of students
        let students = [];
        if (Array.isArray(result.data)) {
          students = result.data;
        } else if (result.data.id) {
          students = [result.data];
        }
        
        setStudentData({
          students: students as ApiStudentResponse[],
          ssoEmail: userEmail
        });
        console.log('✅ Selection page - Student data loaded from user/student endpoint:', students);
        console.log('🔥 Selection page - Available fields in first student:', students[0] ? Object.keys(students[0]) : 'No students');
        
        // Fetch all student pictures with JWT token in header
        if (Array.isArray(students) && students.length > 0 && accessToken) {
          const imagePromises = students
            .filter((student: any) => student.student_picture)
            .map(async (student: any) => {
              try {
                const imgResponse = await fetch(student.student_picture, {
                  headers: {
                    'access-token': accessToken as string,
                  },
                });
                
                if (imgResponse.ok) {
                  const blob = await imgResponse.blob();
                  const blobUrl = URL.createObjectURL(blob);
                  return { id: student.id, url: blobUrl };
                }
              } catch (error) {
                console.error(`Failed to fetch image for student ${student.id}:`, error);
              }
              return null;
            });

          const imageResults = await Promise.all(imagePromises);
          const imageMap: Record<string, string> = {};
          imageResults.forEach((result) => {
            if (result) {
              imageMap[result.id] = result.url;
            }
          });
          setImageUrls(imageMap);
        }
        
        // Debug each student individually
        students.forEach((student: any, index: number) => {
          console.log(`🔥 Student ${index}:`, {
            id: student.id,
            student_name: student.student_name,
            school: student.school,
            level: student.level,
            school_id: student.school_id,
            level_id: student.level_id
          });
        });
        
        // Log school and level names for first student
        if (students[0]) {
          const firstStudent = students[0] as ApiStudentResponse;
          console.log('🔥 Selection page - First student school info:', {
            schoolId: firstStudent.school_id,
            schoolName: firstStudent.school,
            levelId: firstStudent.level_id,
            levelName: firstStudent.level
          });
        }
        } else {
        console.log('ℹ️ Selection page - No student data found in response');
          setStudentData({
          students: [],
          ssoEmail: userEmail
          });
        }
      } catch (error) {
        // Silent error handling - don't log errors to avoid console noise
        setStudentData({
          students: [],
          ssoEmail: 'Error'
        });
      } finally {
        setLoading(false);
      }
    };

  // Fetch student data on component mount
  useEffect(() => {
    fetchStudentData();
  }, []);

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(imageUrls).forEach(url => {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [imageUrls]);

  // Generate students data from API
  const students = studentData?.students.map(student => {
    console.log('🔥 Mapping student data:', student);
    console.log('🔥 Student name:', student.student_name);
    console.log('🔥 School:', student.school);
    console.log('🔥 Level:', student.level);
    console.log('🔥 Student picture URL:', student.student_picture);
    
    // Handle different possible data structures
    const studentName = student.student_name || student.name || 'Unknown Student';
    const schoolName = student.school || `School ID: ${student.school_id || 'N/A'}`;
    const levelName = student.level || `Level ID: ${student.level_id || 'N/A'}`;
    
    // Use blob URL from imageUrls state if available, otherwise use null
    const avatarUrl = imageUrls[student.id] || null;
    
    return {
      name: studentName,
      school: `${schoolName} | ${levelName}`,
      registrationNumber: 'N/A', // Not available in new API response
      idAdmission: 'N/A', // Not available in new API response
      fee: 0, // Not available in new API response
      hasAvatar: !!avatarUrl,
      avatar: avatarUrl || '', // This is blob URL from fetch
      email: studentData.ssoEmail || "",
      studentId: student.id
    };
  }) || [];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-4 sm:px-5 py-3 sm:py-4 border-b border-gray-200 bg-white">
                <Link href="/home" className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" aria-label="Back">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                    <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
        <h1 className="text-sm sm:text-base font-medium text-gray-800">Selection Student</h1>
        
        {/* Refresh Button */}
        <button
          onClick={handleRefresh}
          disabled={refreshing || loading}
          className={`ml-auto inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200 ${
            refreshing || loading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          aria-label="Refresh"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            className={`h-5 w-5 text-gray-700 ${refreshing ? 'animate-spin' : ''}`}
          >
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M21 3v5h-5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3 21v-5h5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </header>

      {/* Content area with 3 columns */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 pt-14 sm:pt-16">
        {/* Left panel */}
        <div className="hidden md:block bg-[#F4F6FA]" />

        {/* Center column */}
        <section className="flex flex-col items-center">
          <div className="w-full max-w-[560px] px-6 sm:px-8 md:px-6 mt-6 sm:mt-8 md:mt-10">
            {/* Student Info Card */}
            {studentData && (
              <div>

              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading student data...</p>
              </div>
            )}

            {/* Student cards */}
            {!loading && (
              <div className="space-y-3 sm:space-y-4">
                {students.length > 0 ? (
                  students.map((student, index) => (
                    <div 
                      key={index}
                      onClick={() => handleStudentClick(student.studentId)}
                      className="w-full rounded-lg border border-gray-200 hover:bg-gray-50 hover:border-blue-300 transition-all duration-200 shadow-sm hover:shadow-lg cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 sm:gap-4 p-4 sm:p-5">
                        {/* Avatar - Display from Odoo URL */}
                        <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {student.hasAvatar && student.avatar ? (
                            <img
                              src={student.avatar}
                              alt={student.name}
                              className="h-12 w-12 sm:h-14 sm:w-14 rounded-full object-cover"
                              onError={(e) => {
                                // Fallback to default avatar if image fails to load
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                const fallback = target.nextElementSibling as HTMLElement;
                                if (fallback) fallback.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div 
                            className={`h-12 w-12 sm:h-14 sm:w-14 rounded-full border-2 border-gray-300 flex items-center justify-center text-gray-400 ${student.hasAvatar && student.avatar ? 'hidden' : 'flex'}`}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              className="h-6 w-6 sm:h-8 sm:w-8"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                              />
                            </svg>
                          </div>
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm sm:text-[15px] font-medium text-gray-800 truncate">
                            {student.name}
                          </p>
                          <p className="text-xs text-gray-500 truncate mt-1.5 leading-relaxed">
                            {student.school}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-blue-600 font-medium">
                              Student ID: {student.studentId}
                            </span>
                          </div>
                        </div>

                        {/* Click indicator */}
                        <div className="flex items-center justify-center flex-shrink-0">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M9 5l7 7-7 7"
                            />
                          </svg>
                        </div>

                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <div className="h-16 w-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-4">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="h-8 w-8 text-gray-400"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Students Found</h3>
                    <p className="text-gray-500 mb-4">You haven&apos;t registered any students yet.</p>
                    <p className="text-sm text-gray-400">Click &quot;New Student&quot; below to get started.</p>
                  </div>
                )}
              </div>
            )}

            {/* New Student button */}
            <div className="flex justify-center mt-8 sm:mt-10">
              <Link
                href="/student"
                className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-4 sm:px-6 py-3 text-sm sm:text-[15px] font-medium text-gray-800 hover:bg-gray-50 active:bg-gray-100 transition-colors w-full sm:w-auto"
              >
                New Student
              </Link>
            </div>
          </div>
        </section>

        {/* Right panel */}
        <div className="hidden md:block bg-[#F4F6FA]" />
      </main>
    </div>
  );
}