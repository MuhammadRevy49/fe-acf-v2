"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { getCurrentStudentsFromSSO } from "@/utils/api-config";
import { useAutoTokenStorage } from "@/hooks/useAutoTokenStorage";

interface Student {
  id: string;
  school_id: number;
  school: string;
  level_id: number;
  level: string;
  student_name: string;
  base64_student_picture: string;
}

interface StudentData {
  students: Student[];
  ssoEmail?: string;
}

export default function SelectionPage() {
  const router = useRouter();
  const [studentData, setStudentData] = useState<StudentData | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Auto store token after SSO login
  useAutoTokenStorage();

  // Handle student card click to navigate to summary page for editing
  const handleStudentClick = (studentId: string) => {
    console.log('🔥 Student card clicked, navigating to summary page for student ID:', studentId);
    router.push(`/summary?id=${studentId}`);
  };

  // Fetch student data on component mount
  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        setLoading(true);
        
        // Get student data from API using SSO email
        console.log('🔥 Selection page - Using API to get student data...');
        const result = await getCurrentStudentsFromSSO();
        
        console.log('🔥 Selection page - Full result:', result);
        console.log('🔥 Selection page - Result structure:', {
          success: result.success,
          students: result.students,
          studentsType: typeof result.students,
          isArray: Array.isArray(result.students),
          error: result.error
        });
        
        if (result.success && result.students && Array.isArray(result.students)) {
          setStudentData({
            students: result.students as Student[]
          });
          console.log('✅ Selection page - Student data loaded from SSO:', result.students);
        } else {
          // Tidak ada error, hanya set data kosong
          console.log('ℹ️ Selection page - No student data found, setting empty data');
          setStudentData({
            students: []
          });
        }
      } catch (error) {
        // Tidak ada error, hanya set data kosong
        console.log('ℹ️ Selection page - Error occurred, setting empty data:', error);
        setStudentData({
          students: []
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, []);

  // Generate students data from API
  const students = studentData?.students.map(student => ({
    name: student.student_name,
    school: `${student.school} | ${student.level}`,
    hasAvatar: !!student.base64_student_picture,
    email: studentData.ssoEmail || "",
    studentId: student.id
  })) || [
    {
      name: "Loading...",
      school: "Loading...",
      hasAvatar: false,
      email: "",
      studentId: ""
    }
  ];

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
                          {student.email && (
                            <p className="text-xs text-blue-600 truncate mt-1">
                              {student.email}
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