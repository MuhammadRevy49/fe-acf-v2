"use client";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
// Direct API calls without internal routes
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api-acf-admission-v1.cinte.id';

// Use external API directly to get student data
const getStudentDataDirect = async () => {
  try {
    console.log('🔥🔥🔥 EXTERNAL API CALL - Getting student data via SSO');
    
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
    const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: userEmail,
        token: 'sso-token'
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
    
    // Call external student API directly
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
      console.error(`❌ External API error: ${response.status}`, errorText);
      throw new Error(`External API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('🔥 External API response:', data);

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
      return {
        success: true,
        students: students,
        ssoEmail: userEmail
      };
    } else {
      console.log('❌ Invalid external API response format:', data);
      return {
        success: false,
        error: data.error || data.message || 'Invalid response format',
        students: []
      };
    }
  } catch (error) {
    console.error('Error getting student data:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      students: []
    };
  }
};

interface StudentData {
  id: string;
  student_name: string;
  email: string;
  whatsapp: string;
  phone?: string;
  school_id: number;
  level_id: number;
  academic_year_id: string;
  information_source_id: string;
  message: string;
  psychology_test?: string;
  parent_interview?: string;
  acceptance_status?: string;
  test_score?: string;
  interview_notes?: string;
  // Address fields
  address?: string;
  rt_rw?: string;
  zip_code?: string;
  province?: string;
  city?: string;
  district?: string;
  subdistrict?: string;
  // Parent fields
  guardian_name?: string;
  guardian_job?: string;
  guardian_education?: string;
  guardian_income?: string;
  father_name?: string;
  father_job?: string;
  father_education?: string;
  father_income?: string;
  mother_name?: string;
  mother_job?: string;
  mother_education?: string;
  mother_income?: string;
  // Related data
  school?: {
    school: string;
    admission_fee: number;
  };
  level?: {
    level: string;
  };
  academic_year?: {
    academic_year: string;
  };
  information_source?: {
    info: string;
  };
}

// Component that uses useSearchParams
function SummaryPageContent() {
  const searchParams = useSearchParams();
  const studentId = searchParams.get('id');
  
  const [studentData, setStudentData] = useState<StudentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadStudentData = async () => {
      try {
        setLoading(true);
        console.log('🔥🔥🔥 DIRECT API CALL - Loading student data for summary, studentId:', studentId);
        
        const result = await getStudentDataDirect();
        if (result.success && result.students && Array.isArray(result.students)) {
          const foundStudent = studentId 
            ? result.students.find((s: StudentData) => s.id === studentId)
            : result.students[0]; // Use first student if no ID provided
          
          if (foundStudent) {
            console.log('✅ Found student data for summary via direct API:', foundStudent);
            console.log('📊 Student data structure:', JSON.stringify(foundStudent, null, 2));
            setStudentData(foundStudent);
          } else {
            setError('Student not found');
          }
        } else {
          console.log('❌ No student data available:', result);
          console.log('❌ Result structure:', {
            success: result.success,
            students: result.students,
            studentsType: typeof result.students,
            isArray: Array.isArray(result.students),
            error: result.error
          });
          setError(result.error || 'No student data available');
        }
      } catch (error) {
        console.error('Error loading student data via direct API:', error);
        setError('Failed to load student data');
      } finally {
        setLoading(false);
      }
    };

    loadStudentData();
  }, [studentId]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
                <Link href="/other" className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" aria-label="Back">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                    <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
        <h1 className="text-base font-medium text-gray-800">Summary</h1>
      </header>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 pt-16">
        <div className="hidden md:block bg-[#F4F6FA]" />

        {/* Center Column */}
        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6 space-y-4">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Loading student data...</span>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-red-600 mb-4">{error}</p>
                <p className="text-gray-500 text-sm">No student data available</p>
              </div>
            ) : studentData ? (
              <>
                {/* School Information */}
                <SummarySection title="School Information" actionLabel="Edit">
                  <SummaryRow label="School" value={studentData.school?.school || "Not specified"} />
                  <SummaryRow label="Interested Grade Level" value={studentData.level?.level || "Not specified"} />
                  <SummaryRow label="Academic Year" value={studentData.academic_year?.academic_year || "Not specified"} />
                  <SummaryRow label="Registered By" value={studentData.student_name || "Not specified"} />
                </SummarySection>

                {/* Student Candidate */}
                <SummarySection title="Student Candidate" actionLabel="Edit">
                  <SummaryRow label="Full Name" value={studentData.student_name || "Not specified"} />
                  <SummaryRow label="Email" value={studentData.email || "Not specified"} />
                  <SummaryRow label="WhatsApp" value={studentData.whatsapp || studentData.phone || "Not specified"} />
                  <SummaryRow label="Information Source" value={studentData.information_source?.info || "Not specified"} />
                  <SummaryRow label="Message" value={studentData.message || "No message"} />
                </SummarySection>

                {/* Address */}
                <SummarySection title="Address" actionLabel="Edit">
                  <SummaryRow label="Complete Address" value={studentData.address || "Not specified"} />
                  <SummaryRow label="RT / RW" value={studentData.rt_rw || "Not specified"} />
                  <SummaryRow label="Zip Code" value={studentData.zip_code || "Not specified"} />
                  <SummaryRow label="Province" value={studentData.province || "Not specified"} />
                  <SummaryRow label="City" value={studentData.city || "Not specified"} />
                  <SummaryRow label="District" value={studentData.district || "Not specified"} />
                  <SummaryRow label="Subdistrict" value={studentData.subdistrict || "Not specified"} />
                </SummarySection>

                {/* Parents Data */}
                <SummarySection title="Parents Data" actionLabel="Edit">
                  <SummaryRow label="Guardian Name" value={studentData.guardian_name || "Not specified"} />
                  <SummaryRow label="Guardian Job" value={studentData.guardian_job || "Not specified"} />
                  <SummaryRow label="Guardian Education" value={studentData.guardian_education || "Not specified"} />
                  <SummaryRow label="Guardian Income" value={studentData.guardian_income || "Not specified"} />
                  <SummaryRow label="Father Name" value={studentData.father_name || "Not specified"} />
                  <SummaryRow label="Father Job" value={studentData.father_job || "Not specified"} />
                  <SummaryRow label="Father Education" value={studentData.father_education || "Not specified"} />
                  <SummaryRow label="Father Income" value={studentData.father_income || "Not specified"} />
                  <SummaryRow label="Mother Name" value={studentData.mother_name || "Not specified"} />
                  <SummaryRow label="Mother Job" value={studentData.mother_job || "Not specified"} />
                  <SummaryRow label="Mother Education" value={studentData.mother_education || "Not specified"} />
                  <SummaryRow label="Mother Income" value={studentData.mother_income || "Not specified"} />
                </SummarySection>

                {/* Registration Fee */}
                <SummarySection title="Registration Fee" actionLabel="View">
                  <SummaryRow 
                    label="Admission Fee" 
                    value={studentData.school?.admission_fee 
                      ? `Rp${studentData.school.admission_fee.toLocaleString()}` 
                      : "Not specified"
                    } 
                  />
                  <SummaryRow label="Payment Method" value="-" />
                  <SummaryRow label="Payment Status" value="Incomplete" valueClass="text-rose-500" />
                </SummarySection>

            <SummarySection title="Selection Result" actionLabel="Edit">
              <SummaryRow label="Psychology Test" value={studentData?.psychology_test || "Not scheduled"} valueClass={studentData?.psychology_test === "Complete" ? "text-emerald-600" : "text-gray-500"} />
              <SummaryRow label="Parent Interview" value={studentData?.parent_interview || "Not scheduled"} valueClass={studentData?.parent_interview === "Complete" ? "text-emerald-600" : "text-gray-500"} />
              <SummaryRow label="Acceptance Status" value={studentData?.acceptance_status || "Pending"} valueClass={studentData?.acceptance_status === "Accepted" ? "text-emerald-600" : studentData?.acceptance_status === "Rejected" ? "text-red-600" : "text-amber-600"} />
              <SummaryRow label="Test Score" value={studentData?.test_score || "Not available"} />
              <SummaryRow label="Interview Notes" value={studentData?.interview_notes || "No notes"} />
            </SummarySection>

            <SummarySection title="Document" actionLabel="Edit">
              <div className="grid grid-cols-3 gap-3 px-4 py-2 text-sm">
                <div className="col-span-1 text-gray-500">Student Picture :</div>
                <div className="col-span-2 flex items-center justify-end">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    <Image
                      src="/acfff.webp"
                      alt="Student Picture"
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 px-4 py-2 text-sm">
                <div className="col-span-1 text-gray-500">Birth Certificate :</div>
                <div className="col-span-2 flex items-center justify-end">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    <Image
                      src="/acfff.webp"
                      alt="Birth Certificate"
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-3 px-4 py-2 text-sm">
                <div className="col-span-1 text-gray-500">Family Card :</div>
                <div className="col-span-2 flex items-center justify-end">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    <Image
                      src="/acfff.webp"
                      alt="Family Card"
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 px-4 py-2 text-sm">
                <div className="col-span-1 text-gray-500">Letter of Consent :</div>
                <div className="col-span-2 flex items-center justify-end">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    <Image
                      src="/acfff.webp"
                      alt="Letter of Consent"
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </SummarySection>

            <SummarySection title="Emergency Contact" actionLabel="Edit">
              <SummaryRow label="Name:" value="Complete" valueClass="text-emerald-600" />
              <SummaryRow label="Phone:" value="Incomplete" valueClass="text-rose-500" />
              <SummaryRow label="Relationship:" value="On Progress" valueClass="text-amber-600" />
            </SummarySection>

                {/* Footer actions */}
                <div className="pt-2 flex items-center gap-3">
                  <Link href="/student" className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" aria-label="Back">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                      <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>

                  <Link
                    href="/home"
                    className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200"
                  >
                    Save
                  </Link>

                  <Link
                    href="/registration"
                    className="inline-flex px-6 h-9 items-center justify-center rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
                  >
                    Next
                  </Link>
                </div>
              </>
            ) : null}
          </div>
        </section>

        <div className="hidden md:block bg-[#F4F6FA]" />
      </main>
    </div>
  );
}

function SummarySection({
  title,
  actionLabel,
  children,
}: {
  title: string;
  actionLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
        <h2 className="text-sm font-medium text-gray-900">{title}</h2>
        {actionLabel ? (
          <button className="text-xs text-blue-600 hover:underline">{actionLabel}</button>
        ) : null}
      </div>
      <div className="divide-y divide-gray-100">
        {children}
      </div>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="grid grid-cols-3 gap-3 px-4 py-2 text-sm">
      <div className="col-span-1 text-gray-500">{label}</div>
      <div className={`col-span-2 text-gray-900 ${valueClass ?? ""}`}>{value}</div>
    </div>
  );
}

// Main component with Suspense wrapper
export default function SummaryPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SummaryPageContent />
    </Suspense>
  );
}
