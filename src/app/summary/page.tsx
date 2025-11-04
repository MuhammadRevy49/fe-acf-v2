"use client";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { getApiUrl, getSsoToken } from '@/utils/api-config';
// Direct API calls without internal routes

// Dummy data function removed - now using real API data
// Dummy data function removed - now using real API data
const createDummyStudentData = (studentId?: string): StudentData => ({
  id: studentId || 'dummy-123',
  student_name: 'Ahmad Rizki Septian',
  fullname: 'Ahmad Rizki Septian',
  email: 'ahmad.rizki@example.com',
  whatsapp: '081234567890',
  phone: '081234567890',
  school_id: 1,
  level_id: 1,
  academic_year_id: '2024-2025',
  information_source_id: '1',
  message: 'Saya tertarik untuk mendaftar di sekolah ini',
  
  // Student details
  student_gender: 'Male',
  student_place_of_birth: 'Bandung',
  student_birth_date: '2010-05-15',
  student_status: 'New Student',
  previous_school: 'SD Negeri 1 Bandung',
  daily_language: 'Indonesia',
  registration_number: 'REG-2024-001',
  nisn: '1234567890',
  special_needs: 'No',
  top_awards: 'Juara 1 Olimpiade Matematika',
  
  // Address fields
  address: 'Jl. Merdeka No. 123, RT 01 RW 05',
  rt: 1,
  rw: 5,
  zip_code: '40111',
  province: 'Jawa Barat',
  city: 'Bandung',
  district: 'Coblong',
  subdistrict: 'Dago',
  province_id: 32,
  city_id: 3201,
  district_id: 320101,
  sub_district_id: 3201011001,
  
  // Parent fields
  guardian_name: 'Budi Santoso',
  guardian_job: 'PNS',
  guardian_education: 'S1',
  guardian_income: 'Rp 5.000.000 - Rp 10.000.000',
  guardian_relationship: 'Father',
  father_name: 'Budi Santoso',
  father_job: 'PNS',
  father_education: 'S1',
  father_income: 'Rp 5.000.000 - Rp 10.000.000',
  father_status: 'Living',
  mother_name: 'Siti Aminah',
  mother_job: 'Ibu Rumah Tangga',
  mother_education: 'SMA',
  mother_income: 'Tidak Berpenghasilan',
  mother_status: 'Living',
  
  // School related data
  school: {
    school: 'Sekolah Juara Bandung',
    admission_fee: 2500000
  },
  level: {
    level: '7'
  },
  academic_year: {
    academic_year: '2024-2025'
  },
  information_source: {
    info: 'Media Sosial'
  },
  
  // Payment info
  admission_fee: 2500000,
  payment_method: 'Transfer Bank',
  payment_status: 'complete',
  
  // Selection results
  psychology_test: 'complete',
  parent_interview: 'complete',
  selection_results: 'accepted',
  test_score: '85',
  interview_notes: 'Siswa menunjukkan potensi yang baik',
  
  // Emergency contact
  emergency_contact: 'Siti Aminah',
  emergency_phone: '081234567891',
  emergency_relationship: 'Mother',
  
  // Additional fields
  agree: true,
  create_date: '2024-01-15',
  date_received: '2024-01-15',
  pickup_service: 'No',
  state_acceptence_letter: 'sent',
  state_confirmation_letter: 'sent',
  state_letter_of_consent: 'sent',
  medical_conditions: 'None',
  allergy_details: 'None',
  nkk: '1234567890123456'
});

// Use external API directly to get student data by ID
const getStudentDataDirect = async (studentId: string) => {
  try {
    console.log('🔥🔥🔥 EXTERNAL API CALL - Getting student data by ID:', studentId);
    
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
    console.log('🔑 SUMMARY ACCESS TOKEN:', accessToken);
    console.log('🔑 SUMMARY ACCESS TOKEN (first 20 chars):', accessToken.substring(0, 20) + '...');
    console.log('🔑 SUMMARY ACCESS TOKEN (last 20 chars):', '...' + accessToken.substring(accessToken.length - 20));
    console.log('🔑 SUMMARY ACCESS TOKEN (length):', accessToken.length);
    console.log('🔑 SUMMARY ACCESS TOKEN (full):', accessToken);
    
    // Store access token in localStorage for debugging
    if (typeof window !== 'undefined') {
      localStorage.setItem('debug_summary_access_token', accessToken);
      localStorage.setItem('debug_summary_access_token_timestamp', new Date().toISOString());
      console.log('🔑 SUMMARY ACCESS TOKEN stored in localStorage for debugging');
    }
    
    // Call external form API to get student data by ID
    console.log('🔥 Calling external form API directly with ID:', studentId);
    console.log('🔥 Access Token:', accessToken ? 'Present' : 'Missing');
    
    const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${encodeURIComponent(studentId)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken
      },
      mode: 'cors'
    });

    console.log('🔥 External API response status:', response.status);
    console.log('🔥 External API response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ External API error: ${response.status}`, errorText);
      console.error(`❌ External API Headers:`, {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'access-token': accessToken ? 'Present' : 'Missing'
      });
      
      // No fallback available - user endpoint requires matching email/token
      console.log('❌ Form endpoint failed, no fallback available');
      
      throw new Error(`External API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('🔥 External API response:', data);

    // Handle student API response format
    let formData = null;
    let isSuccess = false;

    console.log('🔥 Processing student API response');
    console.log('🔥 Response data structure:', {
      statusCode: data.statusCode,
      success: data.success,
      data: data.data,
      dataType: typeof data.data,
      isArray: Array.isArray(data.data)
    });

    // Handle student endpoint response formats
    if (data.success && Array.isArray(data.students)) {
      formData = data.students[0]; // Take first student
      isSuccess = true;
    } else if (data.statusCode === 200 && Array.isArray(data.data)) {
      formData = data.data[0]; // Take first student
      isSuccess = true;
    } else if (data.data && Array.isArray(data.data.students)) {
      formData = data.data.students[0]; // Take first student
      isSuccess = true;
    } else if (data.data && typeof data.data === 'object' && !Array.isArray(data.data)) {
      // Handle case where data.data is a single object (form data)
      formData = data.data;
      isSuccess = true;
    }

    if (isSuccess && formData) {
      console.log(`✅ Found student data: ${formData.registration_number || formData.id || formData.student_name || 'N/A'}`);
      console.log('🔥 Student data:', formData);
      
      // Ensure email from SSO session is used if not present in API response
      if (!formData.email && userEmail) {
        formData.email = userEmail;
        console.log('✅ Using SSO email for form data:', userEmail);
      }
      
      return {
        success: true,
        data: formData,
        ssoEmail: userEmail
      };
    } else {
      console.log('❌ Invalid student API response format:', data);
      return {
        success: false,
        error: data.error || data.message || 'Invalid response format'
      };
    }
  } catch (error: any) {
    console.error('Error getting student data:', error);
    return {
      success: false,
      error: error?.message || 'Unknown error'
    };
  }
};

// Function to update student data via API
const updateStudentData = async (studentId: string, updatedData: Partial<StudentData>) => {
  try {
    console.log('🔥🔥🔥 UPDATE API CALL - Updating student data:', studentId, updatedData);
    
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
    
    console.log('✅ Got user email from SSO for update:', userEmail);
    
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
    
    console.log('✅ Got access token for update');
    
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

    console.log('🔥 Update API response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Update API error: ${response.status}`, errorText);
      throw new Error(`Update API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('🔥 Update API response:', data);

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

  // Handle data updates from edit pages
  const handleDataUpdate = async (updatedData: Partial<StudentData>) => {
    if (!studentData?.id) {
      console.error('No student ID found for updating');
      return;
    }

    try {
      setSaving(true);
      console.log('🔥 Updating student data:', updatedData);
      
      // Update local state immediately for better UX
      setStudentData(prev => prev ? { ...prev, ...updatedData } : null);
      
      // Try to save to API
      const result = await updateStudentData(studentData.id, updatedData);
      
      if (result.success) {
        console.log('✅ Successfully updated student data via API');
        // Optionally show success message
      } else {
        console.log('⚠️ Failed to update via API, data saved locally only:', result.error);
        // Data is already updated locally, so user can continue
      }
    } catch (error) {
      console.error('❌ Error updating student data:', error);
      // Data is already updated locally, so user can continue
    } finally {
      setSaving(false);
    }
  };

  // Handle edit functionality - navigate to specific page based on section
  const handleEdit = (section: string) => {
    console.log('🔥 Edit button clicked for section:', section);
    console.log('🔥 Current studentData:', studentData);
    console.log('🔥 studentData.id:', studentData?.id);
    console.log('🔥 studentData.id type:', typeof studentData?.id);
    
    if (!studentData?.id) {
      console.error('No student ID found for editing');
      alert('No student ID found for editing. Please go back to selection page and select a student first.');
      return;
    }
    
    // No need to check for dummy ID since we're using real API data now
    
    // Navigate to specific page based on section
    let targetPage = '';
    switch (section) {
      case 'school':
        targetPage = '/student'; // School information goes to student page
        break;
      case 'student':
        targetPage = '/student'; // Student details goes to student page
        break;
      case 'candidate':
        targetPage = '/candidate'; // Student candidate goes to candidate page
        break;
      case 'address':
        targetPage = '/address'; // Address goes to address page
        break;
      case 'parents':
        targetPage = '/parents'; // Parents data goes to parents page
        break;
      case 'document':
        targetPage = '/document'; // Document goes to document page
        break;
      case 'emergency':
        targetPage = '/emergency'; // Emergency contact goes to emergency page
        break;
      default:
        targetPage = '/student'; // Default to student page
        break;
    }
    
    console.log('🔥 Navigating to page:', targetPage);
    console.log('🔥 Sending current student data:', studentData);
    
    // Store the complete student data in localStorage for edit pages to use
    const editData = {
      ...studentData,
      editMode: true,
      fromSummary: true,
      editSection: section,
      timestamp: Date.now()
    };
    
    localStorage.setItem('editStudentData', JSON.stringify(editData));
    localStorage.setItem('editStudentDataTimestamp', Date.now().toString());
    
    // Also save with the old key for backward compatibility
    localStorage.setItem('latestStudentData', JSON.stringify(studentData));
    localStorage.setItem('latestStudentDataTimestamp', Date.now().toString());
    
    // Pass minimal parameters via URL
    const params = new URLSearchParams();
    params.set('edit', 'true');
    params.set('section', section);
    params.set('id', studentData.id);
    
    router.push(`${targetPage}?${params.toString()}`);
  };

  // Detect if this is edit mode or create mode
  useEffect(() => {
    const editMode = searchParams.get('edit');
    const isEdit = editMode === 'true';
    setIsEditMode(isEdit);
    console.log('🔥 Summary page mode:', isEdit ? 'EDIT MODE' : 'CREATE MODE');
  }, [searchParams]);

  // Update URL with student ID if it came from sessionStorage
  useEffect(() => {
    if (studentId && !urlStudentId && sessionStudentId) {
      console.log('📍 Updating URL with student ID from sessionStorage:', studentId);
      router.replace(`/summary?id=${studentId}`, { scroll: false });
    }
  }, [studentId, urlStudentId, sessionStudentId, router]);

  useEffect(() => {
    const loadStudentData = async () => {
      try {
        setLoading(true);
        console.log('🔥🔥🔥 LOADING STUDENT DATA - Using API for summary, studentId:', studentId);
        
        if (!studentId) {
          console.error('No student ID provided');
          setError('No student ID provided. Please go back to selection page.');
          return;
        }
        
        // Check if this is a new registration (data in localStorage, not yet in DB)
        const isNewRegistration = sessionStorage.getItem('registrationInProgress') === 'true';
        console.log('📍 isNewRegistration:', isNewRegistration);
        console.log('📍 registrationInProgress value:', sessionStorage.getItem('registrationInProgress'));
        
        if (isNewRegistration) {
          console.log('📝 New registration detected - Loading data from localStorage');
          
          // Load data from localStorage
          const latestData = localStorage.getItem('latestStudentData');
          const documentData = localStorage.getItem('documentData');
          
          console.log('📦 latestData from localStorage:', latestData ? 'exists' : 'null');
          console.log('📦 documentData from localStorage:', documentData ? 'exists' : 'null');
          
          if (latestData) {
            const parsedData = JSON.parse(latestData);
            const parsedDocData = documentData ? JSON.parse(documentData) : {};
            
            // Combine all data from localStorage
            const combinedData = {
              ...parsedData,
              ...parsedDocData,
              id: studentId
            };
            
            console.log('✅ Loaded data from localStorage:', combinedData);
            setStudentData(combinedData);
            setError(null);
            setLoading(false);
            return; // Don't fetch from API for new registration
          } else {
            console.warn('⚠️ New registration but no localStorage data found');
          }
        }
        
        // For existing students, fetch from API
        console.log('🌐 Fetching existing student data from API');
        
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
        
        // Get student data using correct endpoint
        console.log('📡 Fetching student data with ID:', studentId);
        console.log('📡 API URL:', `${getApiUrl()}/api/eduhub/v1/form?id=${encodeURIComponent(studentId)}`);
        
        const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${encodeURIComponent(studentId)}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'access-token': accessToken
          },
          mode: 'cors'
        });
        
        console.log('📡 Response status:', response.status, response.statusText);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('❌ API error response:', errorText);
          throw new Error(`API failed: ${response.status} - ${errorText}`);
        }
        
        const result = await response.json();
        console.log('✅ Got student data from API:', result);
        
        if (result.statusCode === 200 && result.data) {
          setStudentData(result.data);
          setError(null);
          
          // Fetch document images with JWT token
          const fetchDocumentImages = async () => {
            try {
              const documentResponse = await fetch(`${getApiUrl()}/api/eduhub/v1/document?id=${encodeURIComponent(studentId)}`, {
                method: 'GET',
                headers: {
                  'Content-Type': 'application/json',
                  'Accept': 'application/json',
                  'access-token': accessToken
                },
                mode: 'cors'
              });

              if (documentResponse.ok) {
                const docData = await documentResponse.json();
                const documents = docData.data?.documents || {};
                
                // Fetch all document images
                const fieldNames = ['student_picture', 'birth_certificate', 'family_card', 'previous_school_report'];
                const imagePromises = fieldNames
                  .filter(fieldName => {
                    const doc = documents[fieldName];
                    return doc && typeof doc === 'object' && doc.url;
                  })
                  .map(async (fieldName) => {
                    try {
                      const doc = documents[fieldName];
                      const imgResponse = await fetch(doc.url, {
                        headers: { 'access-token': accessToken },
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
                setDocumentImages(imageMap);
              }
            } catch (error) {
              console.error('Error fetching document images:', error);
            }
          };
          
          fetchDocumentImages();
        } else {
          throw new Error('Invalid API response format');
        }
        
      } catch (error) {
        console.error('❌ Error loading student data:', error);
        setError(`Failed to load student data: ${error instanceof Error ? error.message : 'Unknown error'}`);
      } finally {
        setLoading(false);
      }
    };

    loadStudentData();
  }, [studentId, searchParams]); // Re-run when searchParams change (for force refresh)

  // Clear registration session after successful load (registration complete)
  useEffect(() => {
    if (studentData && sessionStorage.getItem('registrationInProgress') === 'true') {
      console.log('✅ Registration completed - clearing session storage');
      sessionStorage.removeItem('admissionId');
      sessionStorage.removeItem('registrationInProgress');
    }
  }, [studentData]);

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(documentImages).forEach(url => {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [documentImages]);

  // Listen for data updates from edit pages via localStorage
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'editStudentData' && e.newValue) {
        try {
          const updatedData = JSON.parse(e.newValue);
          console.log('🔥 Received updated data from edit page:', updatedData);
          
          // Update the current student data with the new data
          if (updatedData.editMode && updatedData.fromSummary) {
            setStudentData(updatedData);
            console.log('✅ Updated student data from edit page');
          }
        } catch (error) {
          console.error('❌ Error parsing updated data from localStorage:', error);
        }
      }
    };

    // Also check for existing updated data on component mount
    const checkForUpdatedData = () => {
      try {
        const storedData = localStorage.getItem('editStudentData');
        if (storedData) {
          const parsedData = JSON.parse(storedData);
          if (parsedData.editMode && parsedData.fromSummary && parsedData.timestamp) {
            // Check if this data is recent (within last 5 minutes)
            const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
            if (parsedData.timestamp > fiveMinutesAgo) {
              console.log('🔥 Found recent updated data from edit page:', parsedData);
              setStudentData(parsedData);
              // Clear the stored data to prevent re-applying
              localStorage.removeItem('editStudentData');
            }
          }
        }
      } catch (error) {
        console.error('❌ Error checking for updated data:', error);
      }
    };

    // Check for updated data on mount
    checkForUpdatedData();

    // Listen for storage events
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Refresh data when window gets focus (when returning from edit pages)
  useEffect(() => {
    const loadStudentData = async () => {
      try {
        setLoading(true);
        console.log('🔥 REFRESH - Using API for summary, studentId:', studentId);
        
        if (!studentId) {
          console.error('No student ID for refresh');
          setError('No student ID provided. Please go back to selection page.');
          return;
        }
        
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
        
        // Get student data using correct endpoint
        const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${encodeURIComponent(studentId)}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'access-token': accessToken
          },
          mode: 'cors'
        });
        
        if (!response.ok) {
          throw new Error(`API failed: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('✅ REFRESH - Got student data from API:', result);
        
        if (result.statusCode === 200 && result.data) {
          setStudentData(result.data);
          setError(null);
        } else {
          throw new Error('Invalid API response format');
        }
        
      } catch (error) {
        console.error('❌ REFRESH - Error loading student data:', error);
        setError(`Failed to refresh student data: ${error instanceof Error ? error.message : 'Unknown error'}`);
      } finally {
        setLoading(false);
      }
    };

    const handleFocus = () => {
      console.log('🔥 Window focused - refreshing student data');
      loadStudentData();
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('🔥 Page visible - refreshing student data');
        loadStudentData();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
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
              console.log('🔥 Manual refresh button clicked');
              window.location.reload();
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
                <p className="text-red-600 mb-4">{error}</p>
                <p className="text-gray-500 text-sm">No student data available</p>
              </div>
            ) : studentData ? (
              <>
                {/* School Information */}
                <SummarySection 
                  title="School Information" 
                  actionLabel="Edit"
                  onEdit={() => handleEdit('school')}
                >
                  <SummaryRow label="School" value={typeof studentData.school === 'string' ? studentData.school : studentData.school?.school || "Not specified"} />
                  <SummaryRow label="Interested Grade Level" value={typeof studentData.level === 'string' ? studentData.level : studentData.level?.level || "Not specified"} />
                  <SummaryRow label="Academic Year" value={typeof studentData.academic_year === 'string' ? studentData.academic_year : studentData.academic_year?.academic_year || "Not specified"} />
                  <SummaryRow label="Registered By" value={studentData.fullname || studentData.student_name || "Not specified"} />
                </SummarySection>

                {/* Student Candidate */}
                <SummarySection 
                  title="Student Candidate" 
                  actionLabel="Edit"
                  onEdit={() => handleEdit('candidate')}
                >
                  <SummaryRow label="Full Name" value={studentData.fullname || studentData.student_name || "Not specified"} />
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
                <SummarySection title="Registration Fee" actionLabel="View">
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
                    value={studentData.payment_status || "Incomplete"} 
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
              <SummaryRow label="Name:" value="Complete" valueClass="text-emerald-600" />
              <SummaryRow label="Phone:" value="Incomplete" valueClass="text-rose-500" />
              <SummaryRow label="Relationship:" value="On Progress" valueClass="text-amber-600" />
            </SummarySection>

                {/* Footer actions - only show in create mode */}
                {!isEditMode && (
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
  console.log('🔥 SummarySection render:', { title, actionLabel, onEdit: !!onEdit });
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
        <h2 className="text-sm font-medium text-gray-900">{title}</h2>
        {actionLabel ? (
          <button 
            onClick={(event) => {
              console.log('🔥 Edit button clicked in SummarySection');
              console.log('🔥 Button element:', event.target);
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
