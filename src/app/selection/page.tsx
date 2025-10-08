"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { getApiUrl, getSsoToken } from "@/utils/api-config";
import { useAutoTokenStorage } from "@/hooks/useAutoTokenStorage";

// Static fallback mapping jika API tidak tersedia
const FALLBACK_SCHOOL_NAMES: { [key: number]: string } = {
  1: "SMA Negeri 1",
  2: "SMA Negeri 2", 
  3: "SMA Negeri 3",
  4: "SMA Swasta",
  5: "SMA Internasional"
};

const FALLBACK_LEVEL_NAMES: { [key: number]: string } = {
  1: "Kelas 10",
  2: "Kelas 11", 
  3: "Kelas 12",
  4: "Tingkat 1",
  5: "Tingkat 2"
};

// Get names from API database - dengan fallback jika endpoint tidak tersedia
const getSchoolNameFromAPI = async (schoolId: number, accessToken: string): Promise<string> => {
  try {
    // Coba beberapa endpoint yang mungkin ada
    const endpoints = [
      `/api/eduhub/v1/school/${schoolId}`,
      `/api/eduhub/v1/schools/${schoolId}`,
      `/api/eduhub/v1/school?id=${schoolId}`,
      `/api/eduhub/v1/schools?id=${schoolId}`
    ];
    
    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${getApiUrl()}${endpoint}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'access-token': accessToken
          },
          mode: 'cors'
        });
        
        if (response.ok) {
          const data = await response.json();
          console.log('🔥 School API response:', data);
          return data.data?.name || data.name || `Sekolah ID: ${schoolId}`;
        }
      } catch (error) {
        console.log(`⚠️ Endpoint ${endpoint} failed:`, error);
        continue;
      }
    }
    
    console.log('⚠️ All school endpoints failed, using fallback');
  } catch (error) {
    console.log('⚠️ Error fetching school name:', error);
  }
  
  // Fallback ke static mapping atau ID
  return FALLBACK_SCHOOL_NAMES[schoolId] || `Sekolah ID: ${schoolId}`;
};

const getLevelNameFromAPI = async (levelId: number, accessToken: string): Promise<string> => {
  try {
    // Coba beberapa endpoint yang mungkin ada
    const endpoints = [
      `/api/eduhub/v1/level/${levelId}`,
      `/api/eduhub/v1/levels/${levelId}`,
      `/api/eduhub/v1/level?id=${levelId}`,
      `/api/eduhub/v1/levels?id=${levelId}`
    ];
    
    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${getApiUrl()}${endpoint}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'access-token': accessToken
          },
          mode: 'cors'
        });
        
        if (response.ok) {
          const data = await response.json();
          console.log('🔥 Level API response:', data);
          return data.data?.name || data.name || `Level ID: ${levelId}`;
        }
      } catch (error) {
        console.log(`⚠️ Endpoint ${endpoint} failed:`, error);
        continue;
      }
    }
    
    console.log('⚠️ All level endpoints failed, using fallback');
  } catch (error) {
    console.log('⚠️ Error fetching level name:', error);
  }
  
  // Fallback ke static mapping atau ID
  return FALLBACK_LEVEL_NAMES[levelId] || `Level ID: ${levelId}`;
};

interface Student {
  id: string;
  registration_number: string;
  id_admission: string;
  student_name: string;
  student_gender: string;
  student_place_of_birth: string;
  student_birth_date: string;
  student_status: string;
  daily_language: string;
  special_needs: string;
  top_awards: string;
  previous_school: string;
  school_id: number;
  school_name?: string; // Nama sekolah dari API
  level_id: number;
  level_name?: string; // Nama level dari API
  academic_year_id: string;
  information_source_id: string;
  message: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  rt: number;
  rw: number;
  zip_code: string;
  province_id: number;
  city_id: number;
  district_id: number;
  sub_district_id: number;
  guardian_name: string;
  guardian_phone: string;
  guardian_relationship: string;
  father_name: string;
  father_phone: string;
  father_occupation: string;
  mother_name: string;
  mother_phone: string;
  mother_occupation: string;
  emergency_name: string;
  emergency_phone: string;
  emergency_relationship: string;
  fee: number;
  created_at: string;
  updated_at: string;
}

interface StudentData {
  students: Student[];
  ssoEmail?: string;
}

export default function SelectionPage() {
  const router = useRouter();
  const [studentData, setStudentData] = useState<StudentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [schoolNames, setSchoolNames] = useState<{ [key: number]: string }>({});
  const [levelNames, setLevelNames] = useState<{ [key: number]: string }>({});
  
  // Auto store token after SSO login
  useAutoTokenStorage();

  // Handle student card click to navigate to summary page for editing
  const handleStudentClick = (studentId: string) => {
    console.log('🔥 Student card clicked, navigating to summary page for student ID:', studentId);
    router.push(`/summary?id=${studentId}`);
  };

  // Refresh function
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchStudentData();
    setRefreshing(false);
  };

  // Function to fetch school and level names
  const fetchSchoolAndLevelNames = async (students: Student[], accessToken: string) => {
    const uniqueSchoolIds = [...new Set(students.map(s => s.school_id))];
    const uniqueLevelIds = [...new Set(students.map(s => s.level_id))];
    
    console.log('🔥 Fetching names for school IDs:', uniqueSchoolIds);
    console.log('🔥 Fetching names for level IDs:', uniqueLevelIds);
    
    // Fetch school names
    const schoolPromises = uniqueSchoolIds.map(async (schoolId) => {
      const name = await getSchoolNameFromAPI(schoolId, accessToken);
      return { schoolId, name };
    });
    
    // Fetch level names
    const levelPromises = uniqueLevelIds.map(async (levelId) => {
      const name = await getLevelNameFromAPI(levelId, accessToken);
      return { levelId, name };
    });
    
    try {
      const [schoolResults, levelResults] = await Promise.all([
        Promise.all(schoolPromises),
        Promise.all(levelPromises)
      ]);
      
      // Update state with school names
      const newSchoolNames: { [key: number]: string } = {};
      schoolResults.forEach(({ schoolId, name }) => {
        newSchoolNames[schoolId] = name;
      });
      setSchoolNames(newSchoolNames);
      
      // Update state with level names
      const newLevelNames: { [key: number]: string } = {};
      levelResults.forEach(({ levelId, name }) => {
        newLevelNames[levelId] = name;
      });
      setLevelNames(newLevelNames);
      
      console.log('✅ School names loaded:', newSchoolNames);
      console.log('✅ Level names loaded:', newLevelNames);
    } catch (error) {
      console.error('❌ Error fetching school/level names:', error);
    }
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

      // Fetch student data from database using user/student endpoint with email parameter
      const apiUrl = `${getApiUrl()}/api/eduhub/v1/user/student?email=${encodeURIComponent(userEmail)}`;
      console.log('🔥 Selection page - API URL:', apiUrl);
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': accessToken
        },
        mode: 'cors'
      });

      console.log('🔥 Selection page - API response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Selection page - API error:', errorText);
        throw new Error(`API error: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      console.log('🔥 Selection page - API response:', result);
      console.log('🔥 Selection page - First student data structure:', result.data?.[0]);

      if (result.statusCode === 200 && result.data) {
        // Handle both single student and array of students
        let students = [];
        if (Array.isArray(result.data)) {
          students = result.data;
        } else if (result.data.id) {
          students = [result.data];
        }
        
        setStudentData({
          students: students as Student[],
          ssoEmail: userEmail
        });
        console.log('✅ Selection page - Student data loaded from user/student endpoint:', students);
        console.log('🔥 Selection page - Available fields in first student:', students[0] ? Object.keys(students[0]) : 'No students');
        
        // Log school and level names for first student
        if (students[0]) {
          const firstStudent = students[0] as Student;
          console.log('🔥 Selection page - First student school info:', {
            schoolId: firstStudent.school_id,
            levelId: firstStudent.level_id
          });
        }
        
        // Fetch school and level names from API
        await fetchSchoolAndLevelNames(students as Student[], accessToken);
      } else {
        console.log('ℹ️ Selection page - No student data found in response');
        setStudentData({
          students: [],
          ssoEmail: userEmail
        });
      }
    } catch (error) {
      console.error('❌ Selection page - Error fetching student data:', error);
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

  // Generate students data from API
  const students = studentData?.students.map(student => ({
    name: student.student_name || 'Unknown',
    school: `${schoolNames[student.school_id] || `Sekolah ID: ${student.school_id}`} | ${levelNames[student.level_id] || `Level ID: ${student.level_id}`}`,
    registrationNumber: student.registration_number || 'N/A',
    idAdmission: student.id_admission || 'N/A',
    fee: student.fee || 0,
    hasAvatar: false, // No avatar data in current structure
    email: student.email || studentData.ssoEmail || "",
    studentId: student.id
  })) || [];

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
                      className="w-full rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors shadow-sm hover:shadow-md active:bg-gray-100"
                    >
                      <div className="flex items-center gap-3 sm:gap-4 p-4 sm:p-5">
                        {/* Avatar or Logo */}
                        <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-full flex items-center justify-center flex-shrink-0">
                          {student.hasAvatar && (student as any).logo ? (
                            <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-blue-100 flex items-center justify-center">
                              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-blue-600 rounded-full flex items-center justify-center">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 24 24"
                                  fill="currentColor"
                                  className="h-4 w-4 sm:h-5 sm:w-5 text-white"
                                >
                                  <path fillRule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.814 3.753 10.707 8.966 12.354a.75.75 0 00.568 0C17.997 20.457 21.75 15.564 21.75 9.75a12.74 12.74 0 00-.635-4.235.75.75 0 00-.722-.515 11.209 11.209 0 01-7.877-3.08z" clipRule="evenodd" />
                                </svg>
                              </div>
                            </div>
                          ) : (
                            <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-full border-2 border-gray-300 flex items-center justify-center text-gray-400">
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
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm sm:text-[15px] font-medium text-gray-800 truncate">
                            {student.name}
                          </p>
                          <p className="text-xs text-gray-500 truncate mt-1.5 leading-relaxed">
                            {student.school}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-green-600 font-medium">
                              Reg: {student.registrationNumber}
                            </span>
                            <span className="text-xs text-blue-600 font-medium">
                              ID: {student.idAdmission}
                            </span>
                          </div>
                          {student.fee > 0 && (
                            <p className="text-xs text-orange-600 font-medium mt-1">
                              Fee: Rp{student.fee.toLocaleString()}
                            </p>
                          )}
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
                    <p className="text-gray-500 mb-4">You haven't registered any students yet.</p>
                    <p className="text-sm text-gray-400">Click "New Student" below to get started.</p>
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