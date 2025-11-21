"use client";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, Suspense, useRef, useCallback } from "react";
import { getApiUrl, getOrFetchAccessToken, getSsoToken } from '@/utils/api-config';
import FlowBackButton from '@/components/FlowBackButton';

const updateStudentData = async (studentId: string, updatedData: Partial<StudentData>) => {
  try {
    const accessToken = await getOrFetchAccessToken();
    
    // Call update API
    const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form/${studentId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      },
      body: JSON.stringify(updatedData),
      mode: 'cors'
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Update API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();

    return {
      success: true,
      data: data
    };
  } catch (error: any) {
    console.error('Error updating student data:', error);
    return {
      success: false,
      error: error?.message || 'Unknown error'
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
  // New form data fields from /api/eduhub/v1/form
  registration_number?: string;
  fullname?: string;
  nik?: string;
  info_id?: number;
  info?: string;
  agree?: boolean;
  student_gender?: string;
  student_place_of_birth?: string;
  student_birth_date?: string;
  student_status?: string;
  create_date?: string;
  previous_school?: string;
  special_needs?: string;
  nisn?: string;
  daily_language?: string;
  top_awards?: string;
  rt?: number;
  rw?: number;
  province_id?: number;
  city_id?: number;
  district_id?: number;
  sub_district_id?: number;
  guardian_job_id?: number;
  guardian_education_id?: number;
  guardian_income_id?: number;
  guardian_relationship?: string;
  mother_job_id?: number;
  mother_education_id?: number;
  mother_income_id?: number;
  mother_status?: string;
  father_job_id?: number;
  father_education_id?: number;
  father_income_id?: number;
  father_status?: string;
  admission_fee?: number;
  payment_method_id?: number;
  payment_method?: string;
  payment_status?: string;
  selection_results?: string;
  medical_conditions?: string;
  allergy_details?: string;
  nkk?: string;
  date_received?: string;
  pickup_service?: string;
  state_acceptence_letter?: string;
  state_confirmation_letter?: string;
  scheme_id?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  emergency_relationship?: string;
  state_letter_of_consent?: string;
  scheme?: string;
  original_tuition?: string;
  discount?: string;
  nominal_tuition?: string;
  minimum_tuition?: string;
  initial_payment?: string;
  end_payment?: string;
  tuition_date?: string;
  tuition_status?: string;
}

// Component that uses useSearchParams
function SummaryPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Get student ID from URL params OR sessionStorage (for new registration flow)
  const urlStudentId = searchParams.get('id');
  const sessionStudentId = typeof window !== 'undefined' ? sessionStorage.getItem('admissionId') : null;
  const studentId = urlStudentId || sessionStudentId;
  
  const [studentData, setStudentData] = useState<StudentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [documentImages, setDocumentImages] = useState<Record<string, string>>({});
  
  const fetchControllerRef = useRef<AbortController | null>(null);
  const lastFetchTimeRef = useRef<number>(0);
  const isMountedRef = useRef(true);
  const hasInitialFetchRef = useRef(false); // Track jika initial fetch sudah dilakukan
  const DEBOUNCE_DELAY = 1000; // 1 detik untuk prevent spam API calls

  const handleDataUpdate = useCallback(async (updatedData: Partial<StudentData>) => {
    if (!studentData?.id) {
      console.error('No student ID found for updating');
      return;
    }
    const previousData = studentData;

    try {
      setSaving(true);
      
      // Optimistic update: Update UI dulu untuk better UX
      setStudentData(prev => prev ? { ...prev, ...updatedData } : null);
      
      // Save to API
      const result = await updateStudentData(studentData.id, updatedData);
      
      if (!result.success) {
        // Rollback jika gagal
        setStudentData(previousData);
        console.error('❌ Failed to update data:', result.error);
      }
    } catch (error) {
      console.error('❌ Error updating student data:', error);
      // Rollback to previous data
      setStudentData(previousData);
    } finally {
      setSaving(false);
    }
  }, [studentData]);

  // ✅ OPTIMIZED: Handle edit functionality - memoized dengan useCallback
  const handleEdit = useCallback((section: string) => {
    if (!studentData?.id) {
      console.error('No student ID found for editing');
      alert('No student ID found for editing. Please go back to selection page and select a student first.');
      return;
    }
    
    // Navigate to specific page based on section
    const sectionToPageMap: Record<string, string> = {
      'school': '/student',
      'student': '/student',
      'candidate': '/candidate',
      'address': '/address',
      'parents': '/parents',
      'document': '/document',
      'emergency': '/emergency',
      'registration': '/registration',
      'other': '/other',
    };
    
    const targetPage = sectionToPageMap[section] || '/student';
    
    // Store the complete student data in localStorage for edit pages to use
    const editData = {
      ...studentData,
      editMode: true,
      fromSummary: true,
      editSection: section,
      timestamp: Date.now()
    };
    
    try {
      localStorage.setItem('editStudentData', JSON.stringify(editData));
      localStorage.setItem('editStudentDataTimestamp', Date.now().toString());
      
      // Also save with the old key for backward compatibility
      localStorage.setItem('latestStudentData', JSON.stringify(studentData));
      localStorage.setItem('latestStudentDataTimestamp', Date.now().toString());
    } catch (error) {
      console.error('❌ Error saving to localStorage:', error);
    }
    
    // Pass minimal parameters via URL
    const params = new URLSearchParams({
      edit: 'true',
      section: section,
      id: studentData.id
    });
    
    router.push(`${targetPage}?${params.toString()}`);
  }, [studentData, router]);

  // Detect if this is edit mode or create mode
  useEffect(() => {
    const editMode = searchParams.get('edit');
    const isEdit = editMode === 'true';
    setIsEditMode(isEdit);
    
  }, [searchParams]);

  // ✅ OPTIMIZED: Memoized fetch function dengan debouncing dan race condition handling
  const fetchStudentData = useCallback(async (forceRefresh = false) => {

    
    if (!studentId) {
      console.error('❌ No studentId available');
      setError('No student ID provided. Please go back to selection page.');
      setLoading(false);
      return;
    }

    // Debouncing: prevent spam API calls
    const now = Date.now();
    if (!forceRefresh && (now - lastFetchTimeRef.current) < DEBOUNCE_DELAY) {
      return;
    }
    lastFetchTimeRef.current = now;

    if (fetchControllerRef.current) {
      fetchControllerRef.current.abort();
    }

    const controller = new AbortController();
    fetchControllerRef.current = controller;

    try {
      setLoading(true);
      setError(null);

      // ✅ FIXED: Selalu fetch dari API terlebih dahulu untuk mendapatkan data lengkap
      // localStorage hanya digunakan sebagai fallback jika API gagal
      
      // ✅ Fetch from API with token caching - PRIORITAS UTAMA
      const accessToken = await getOrFetchAccessToken();
      
      const apiUrl = `${getApiUrl()}/api/eduhub/v1/form?id=${encodeURIComponent(studentId)}`;      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': accessToken
        },
        mode: 'cors',
        signal: controller.signal // Handle race condition
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API Response Error:', { status: response.status, body: errorText });
        throw new Error(`API failed: ${response.status} - ${errorText}`);
      }

      const result = await response.json();

      if (result.statusCode === 200 && result.data) {
        if (isMountedRef.current) {
          
          setStudentData(result.data);
          setError(null);
          if (sessionStorage.getItem('registrationInProgress') === 'true') {
            sessionStorage.removeItem('registrationInProgress');
          }
        }

        fetchDocumentImages(studentId, accessToken).catch(err => 
          console.error('Error fetching document images:', err)
        );
      } else {
        throw new Error('Invalid API response format');
      }
    } catch (error: any) {
      // Ignore abort errors
      if (error.name === 'AbortError') {
        return;
      }

      console.error('❌ Error loading student data:', error);
      
      // ✅ FALLBACK: Gunakan localStorage jika API gagal DAN ini adalah new registration
      const isNewRegistration = sessionStorage.getItem('registrationInProgress') === 'true';
      if (isNewRegistration && isMountedRef.current) {
        const latestData = localStorage.getItem('latestStudentData');
        if (latestData) {
          try {
            const parsedData = JSON.parse(latestData);
            const combinedData = { ...parsedData, id: studentId };
            setStudentData(combinedData);
            setError('⚠️ Showing partial data from form. Some fields may be incomplete. Please refresh.');
            return; // Skip error setting jika fallback berhasil
          } catch (parseError) {
            console.error('❌ Failed to parse localStorage data:', parseError);
          }
        }
      }
      
      if (isMountedRef.current) {
        setError(`Failed to load student data: ${error?.message || 'Unknown error'}`);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
      fetchControllerRef.current = null;
    }
  }, [studentId]);

  // ✅ OPTIMIZED: Separate function untuk fetch document images
  const fetchDocumentImages = useCallback(async (studentId: string, accessToken: string) => {
    try {
      const documentResponse = await fetch(
        `${getApiUrl()}/api/eduhub/v1/document?id=${encodeURIComponent(studentId)}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'access-token': accessToken
          },
          mode: 'cors'
        }
      );

      if (!documentResponse.ok) return;

      const docData = await documentResponse.json();
      const documents = docData.data?.documents || {};
      
      const fieldNames = ['student_picture', 'birth_certificate', 'family_card', 'previous_school_report'];
      const imagePromises = fieldNames
        .filter(fieldName => {
          const doc = documents[fieldName];
          return doc && typeof doc === 'object' && doc.url;
        })
        .map(async (fieldName) => {
          try {
            const doc = documents[fieldName];
            const urlWithCacheBust = `${doc.url}${doc.url.includes('?') ? '&' : '?'}t=${Date.now()}`;
            const imgResponse = await fetch(urlWithCacheBust, {
              headers: { 'access-token': accessToken },
              cache: 'no-store',
            });
            
            if (imgResponse.ok) {
              const blob = await imgResponse.blob();
              const blobUrl = URL.createObjectURL(blob);
              return { fieldName, url: blobUrl };
            }
          } catch (error) {
            console.error(`Failed to fetch image for ${fieldName}:`, error);
          }
          return null;
        });

      const imageResults = await Promise.all(imagePromises);
      const imageMap: Record<string, string> = {};
      imageResults.forEach((result) => {
        if (result) {
          imageMap[result.fieldName] = result.url;
        }
      });
      
      if (isMountedRef.current) {
        setDocumentImages(imageMap);
      }
    } catch (error) {
      console.error('Error fetching document images:', error);
    }
  }, []);

  // Update URL with student ID if it came from sessionStorage
  useEffect(() => {
    if (studentId && !urlStudentId && sessionStudentId) {
      router.replace(`/summary?id=${studentId}`, { scroll: false });
    }
  }, [studentId, urlStudentId, sessionStudentId, router]);

  // ✅ FIXED: Initial data fetch - hanya dipanggil ketika studentId sudah tersedia
  useEffect(() => {
    // Pastikan studentId sudah ada sebelum fetch
    if (studentId && !hasInitialFetchRef.current) {
      hasInitialFetchRef.current = true;
      
      // ✅ FIXED: Jika ini adalah new registration, force refresh untuk memastikan data terbaru
      const isNewRegistration = sessionStorage.getItem('registrationInProgress') === 'true';
      if (isNewRegistration) {
      }
      
      fetchStudentData(isNewRegistration); // Force refresh jika new registration
    }
  }, [studentId, fetchStudentData]);

  useEffect(() => {
    // Jika studentId berubah DAN sudah pernah fetch sebelumnya, fetch ulang dengan data baru
    if (studentId && hasInitialFetchRef.current && studentData?.id !== studentId) {
      fetchStudentData(true); 
    }
  }, [studentId, studentData?.id, fetchStudentData]);

  // Force refresh when returning from edit mode
  useEffect(() => {
    const editParam = searchParams.get('edit');
    if (editParam === 'true' && studentId && hasInitialFetchRef.current) {
      console.log('🔄 Returning from edit mode, refreshing data from API...');
      fetchStudentData(true);
    }
  }, [searchParams, studentId, fetchStudentData]);
  const documentImageUrlsRef = useRef<string[]>([]);
  
  useEffect(() => {
    // Track all blob URLs yang di-create
    const newUrls = Object.values(documentImages).filter(url => url.startsWith('blob:'));
    documentImageUrlsRef.current = [...new Set([...documentImageUrlsRef.current, ...newUrls])];
  }, [documentImages]);
  
  useEffect(() => {
    return () => {
      // Cleanup all tracked blob URLs saat unmount
      documentImageUrlsRef.current.forEach(url => {
        URL.revokeObjectURL(url);
      });
    };
  }, []);

  // ✅ OPTIMIZED: Check localStorage untuk updated data dari edit pages
  useEffect(() => {
    const checkForUpdatedData = () => {
      try {
        const storedData = localStorage.getItem('editStudentData');
        if (storedData) {
          const parsedData = JSON.parse(storedData);
          if (parsedData.editMode && parsedData.fromSummary && parsedData.timestamp) {
            // Check if data is recent (within last 5 minutes)
            const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
            if (parsedData.timestamp > fiveMinutesAgo) {
              setStudentData(parsedData);
              localStorage.removeItem('editStudentData');
            }
          }
        }
      } catch (error) {
        console.error('❌ Error checking for updated data:', error);
      }
    };

    checkForUpdatedData();
  }, []); // Hanya check once on mount

  // ✅ REMOVED: Focus/visibility listener untuk avoid unnecessary API calls
  // User harus manual refresh dengan tombol Refresh jika ingin update data

  // ✅ OPTIMIZED: Cleanup - set mounted flag dan cancel fetch saat unmount
  useEffect(() => {
    isMountedRef.current = true;
    
    return () => {
      isMountedRef.current = false;
      if (fetchControllerRef.current) {
        fetchControllerRef.current.abort();
      }
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
                <FlowBackButton className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" />
        <div className="flex flex-col">
          <h1 className="text-base font-medium text-gray-800">Summary</h1>
          {isEditMode && (
            <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-md font-medium">
              Edit Mode
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {saving && (
            <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded flex items-center gap-1">
              <div className="animate-spin rounded-full h-3 w-3 border-b border-blue-600"></div>
              Saving...
            </span>
          )}
          <button 
            onClick={() => {
              // ✅ OPTIMIZED: Gunakan fetchStudentData dengan force refresh
              // (tidak perlu reload seluruh page)
              fetchStudentData(true);
            }}
            className="text-xs text-blue-600 hover:underline cursor-pointer"
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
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
                <p className={`mb-4 ${error.includes('⚠️') ? 'text-amber-600' : 'text-red-600'}`}>{error}</p>
                {!studentData && <p className="text-gray-500 text-sm">No student data available</p>}
                {error.includes('⚠️') && studentData && (
                  <button 
                    onClick={() => fetchStudentData(true)}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Retry Loading Full Data
                  </button>
                )}
              </div>
            ) : null}
            
            {studentData ? (
              <>
                {/* School Information */}
                <SummarySection 
                  title="School Information" 
                  actionLabel="Edit"
                  onEdit={() => handleEdit('school')}
                >
                  <SummaryRow label="School" value={typeof studentData.school === 'string' ? studentData.school : studentData.school?.school || "Not specified"} />
                  <SummaryRow label="Interested Grade Level" value={typeof studentData.level === 'string' ? studentData.level : studentData.level?.level || "Not specified"} />
                  <SummaryRow 
                    label="Academic Year" 
                    value={
                      typeof studentData.academic_year === 'string' 
                        ? studentData.academic_year 
                        : studentData.academic_year?.academic_year 
                        || (studentData.academic_year_id ? `ID: ${studentData.academic_year_id}` : "Not specified")
                    } 
                  />
                  <SummaryRow label="Registered By" value={studentData.fullname || studentData.student_name || "Not specified"} />
                </SummarySection>

                {/* Student Candidate */}
                <SummarySection 
                  title="Student Candidate" 
                  actionLabel="Edit"
                  onEdit={() => handleEdit('candidate')}
                >
                  <SummaryRow label="Full Name" value={studentData.student_name || studentData.fullname || "Not specified"} />
                  <SummaryRow label="Email" value={studentData.email || "Not specified"} />
                  <SummaryRow label="Phone" value={studentData.phone || studentData.whatsapp || "Not specified"} />
                  <SummaryRow label="Information Source" value={studentData.info || "Not specified"} />
                  <SummaryRow label="Message" value={studentData.message || "No message"} />
                </SummarySection>

                {/* Student Details */}
                <SummarySection 
                  title="Student Details" 
                  actionLabel="Edit"
                  onEdit={() => handleEdit('student')}
                >
                  <SummaryRow label="Student Name" value={studentData.student_name || "Not specified"} />
                  <SummaryRow label="Gender" value={studentData.student_gender || "Not specified"} />
                  <SummaryRow label="Place of Birth" value={studentData.student_place_of_birth || "Not specified"} />
                  <SummaryRow label="Birth Date" value={studentData.student_birth_date || "Not specified"} />
                  <SummaryRow label="Student Status" value={studentData.student_status || "Not specified"} />
                  <SummaryRow label="Previous School" value={studentData.previous_school || "Not specified"} />
                  <SummaryRow label="Daily Language" value={studentData.daily_language || "Not specified"} />
                  <SummaryRow label="Registration Number" value={studentData.registration_number || "Not specified"} />
                </SummarySection>

                {/* Address */}
                <SummarySection 
                  title="Address" 
                  actionLabel="Edit"
                  onEdit={() => handleEdit('address')}
                >
                  <SummaryRow label="Complete Address" value={studentData.address || "Not specified"} />
                  <SummaryRow label="RT / RW" value={`${studentData.rt || 'N/A'} / ${studentData.rw || 'N/A'}`} />
                  <SummaryRow label="Zip Code" value={studentData.zip_code || "Not specified"} />
                  <SummaryRow label="Province" value={studentData.province || "Not specified"} />
                  <SummaryRow label="City" value={studentData.city || "Not specified"} />
                  <SummaryRow label="District" value={studentData.district || "Not specified"} />
                  <SummaryRow label="Subdistrict" value={studentData.subdistrict || "Not specified"} />
                </SummarySection>

                {/* Parents Data */}
                <SummarySection 
                  title="Parents Data" 
                  actionLabel="Edit"
                  onEdit={() => handleEdit('parents')}
                >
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
                <SummarySection title="Registration Fee" actionLabel="View" onEdit={() => handleEdit('registration')}>
                  <SummaryRow 
                    label="Admission Fee" 
                    value={studentData.admission_fee 
                      ? `Rp${studentData.admission_fee.toLocaleString()}` 
                      : "Not specified"
                    } 
                  />
                  <SummaryRow label="Payment Method" value={studentData.payment_method || "Not specified"} />
                  <SummaryRow 
                    label="Payment Status" 
                    value={studentData.payment_status|| "Incomplete"} 
                    valueClass={studentData.payment_status === 'complete' ? "text-green-500" : "text-rose-500"} 
                  />
                </SummarySection>

            <SummarySection title="Selection Result" actionLabel="Edit">
              <SummaryRow label="Psychology Test" value={studentData?.psychology_test || "Not scheduled"} valueClass={studentData?.psychology_test === "complete" ? "text-emerald-600" : "text-gray-500"} />
              <SummaryRow label="Parent Interview" value={studentData?.parent_interview || "Not scheduled"} valueClass={studentData?.parent_interview === "complete" ? "text-emerald-600" : "text-gray-500"} />
              <SummaryRow label="Selection Results" value={studentData?.selection_results || "Pending"} valueClass={studentData?.selection_results === "accepted" ? "text-emerald-600" : studentData?.selection_results === "rejected" ? "text-red-600" : "text-amber-600"} />
              <SummaryRow label="Test Score" value={studentData?.test_score || "Not available"} />
              <SummaryRow label="Interview Notes" value={studentData?.interview_notes || "No notes"} />
            </SummarySection>

            <SummarySection 
              title="Document" 
              actionLabel="Edit"
              onEdit={() => handleEdit('document')}
            >
              <div className="grid grid-cols-3 gap-3 px-4 py-2 text-sm">
                <div className="col-span-1 text-gray-500">Student Picture :</div>
                <div className="col-span-2 flex items-center justify-end">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    {documentImages.student_picture ? (
                      <img
                        src={documentImages.student_picture}
                        alt="Student Picture"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 px-4 py-2 text-sm">
                <div className="col-span-1 text-gray-500">Birth Certificate :</div>
                <div className="col-span-2 flex items-center justify-end">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    {documentImages.birth_certificate ? (
                      <img
                        src={documentImages.birth_certificate}
                        alt="Birth Certificate"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-3 px-4 py-2 text-sm">
                <div className="col-span-1 text-gray-500">Family Card :</div>
                <div className="col-span-2 flex items-center justify-end">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    {documentImages.family_card ? (
                      <img
                        src={documentImages.family_card}
                        alt="Family Card"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 px-4 py-2 text-sm">
                <div className="col-span-1 text-gray-500">Previous School Report :</div>
                <div className="col-span-2 flex items-center justify-end">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    {documentImages.previous_school_report ? (
                      <img
                        src={documentImages.previous_school_report}
                        alt="Previous School Report"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </SummarySection>

            <SummarySection 
              title="Emergency Contact" 
              actionLabel="Edit"
              onEdit={() => handleEdit('emergency')}
            >
              <SummaryRow 
                label="Name" 
                value={studentData.emergency_contact || "Not specified"} 
              />
              <SummaryRow 
                label="Phone" 
                value={studentData.emergency_phone || "Not specified"} 
              />
              <SummaryRow 
                label="Relationship" 
                value={studentData.emergency_relationship || "Not specified"} 
              />
            </SummarySection>

            <SummarySection 
              title="Other Information" 
              actionLabel="Edit"
              onEdit={() => handleEdit('other')}
            >
              <SummaryRow 
                label="Medical Conditions" 
                value={studentData.medical_conditions || "None"} 
              />
              <SummaryRow 
                label="Allergy Details" 
                value={studentData.allergy_details || "None"} 
              />
            </SummarySection>

                {/* Footer actions - only show in create mode */}
                {!isEditMode && (
                  <div className="pt-2 flex items-center gap-3">
                    <FlowBackButton className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" />

                    <Link
                      href="/home"
                      className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200"
                    >
                      Save
                    </Link>

                    {/* Only show Next button if payment status is incomplete */}
                    {studentData?.payment_status !== 'complete' && (
                      <Link
                        href={`/registration?edit=true&section=registration&id=${studentData?.id || ''}`}
                        className="inline-flex px-6 h-9 items-center justify-center rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
                      >
                        Save & Next
                      </Link>
                    )}
                  </div>
                )}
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
  onEdit,
}: {
  title: string;
  actionLabel?: string;
  children: React.ReactNode;
  onEdit?: () => void;
}) {
  
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
        <h2 className="text-sm font-medium text-gray-900">{title}</h2>
        {actionLabel ? (
          <button 
            onClick={(event) => {
              
              
              onEdit?.();
            }}
            className="text-xs text-blue-600 hover:underline cursor-pointer"
            style={{ pointerEvents: 'auto', zIndex: 10 }}
          >
            {actionLabel}
          </button>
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