"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import Link from 'next/link';
import { useSession } from "next-auth/react";
import { 
  fetchSchoolsDirect, 
  fetchLevelsDirect, 
  fetchAcademicYearsDirect, 
  fetchInformationSourcesDirect,
  submitFormDirectSimple,
  getCurrentStudentsFromSSO 
} from '@/utils/api-config';

interface School {
  id: string;
  school: string;
  admission_fee: number;
  company_id: number;
}

interface Level {
  id: number;
  level: string;
  active: boolean;
  school_id: number;
  school: string;
}

interface AcademicYear {
  id: string;
  academic_year: string;
}

interface InformationSource {
  id: string;
  info: string;
}

interface FormData {
  registeredBy: string;
  email: string;
  whatsapp: string;
  schoolId: string;
  levelId: string;
  academicYearId: string;
  informationSourceId: string;
  message: string;
}

// Component that uses useSearchParams
function StudentPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const studentId = searchParams.get('id');
  const { data: session, status } = useSession();

  // Form states
  const [isAgreed, setIsAgreed] = useState(false);
  const [showError, setShowError] = useState(false);
  const [ssoUser, setSsoUser] = useState<{email: string, fullname: string} | null>(null);
  const [existingStudent, setExistingStudent] = useState<any>(null);
  const [formData, setFormData] = useState<FormData>({
    registeredBy: '',
    email: '',
    whatsapp: '',
    schoolId: '',
    levelId: '',
    academicYearId: '',
    informationSourceId: '',
    message: ''
  });

  // Dropdown data states
  const [schools, setSchools] = useState<School[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [informationSources, setInformationSources] = useState<InformationSource[]>([]);

  // Loading states
  const [loading, setLoading] = useState({
    schools: false,
    levels: false,
    academicYears: false,
    informationSources: false,
    submitting: false
  });

  // Load existing student data if studentId is provided
  useEffect(() => {
    const loadExistingStudent = async () => {
      if (studentId) {
        console.log('🔥 Loading existing student data for ID:', studentId);
        try {
          const result = await getCurrentStudentsFromSSO();
          if (result.success && result.students) {
            const foundStudent = result.students.find((s: any) => s.id === studentId);
            if (foundStudent) {
              setExistingStudent(foundStudent);
              console.log('✅ Found existing student:', foundStudent);
              console.log('🔥 Student data structure:', {
                id: foundStudent.id,
                student_name: foundStudent.student_name,
                school_id: foundStudent.school_id,
                level_id: foundStudent.level_id,
                email: foundStudent.email,
                whatsapp: foundStudent.whatsapp,
                academic_year_id: foundStudent.academic_year_id,
                information_source_id: foundStudent.information_source_id,
                message: foundStudent.message
              });
              
              // Pre-fill form with existing student data
              const newFormData = {
                registeredBy: foundStudent.student_name || '',
                email: foundStudent.email || session?.user?.email || '',
                whatsapp: foundStudent.whatsapp || '',
                schoolId: foundStudent.school_id.toString(),
                levelId: foundStudent.level_id.toString(),
                academicYearId: foundStudent.academic_year_id || '',
                informationSourceId: foundStudent.information_source_id || '',
                message: foundStudent.message || '',
              };
              
              console.log('🔥 Setting form data:', newFormData);
              setFormData(prev => ({
                ...prev,
                ...newFormData
              }));
              
              // Fetch levels for the student's school
              if (foundStudent.school_id) {
                console.log('🔥 Fetching levels for existing student school:', foundStudent.school_id);
                fetchLevels(foundStudent.school_id.toString());
              }
              
              console.log('✅ Form pre-filled with student data:', newFormData);
            } else {
              console.log('❌ Student not found for ID:', studentId);
            }
          }
        } catch (error) {
          console.error('Error loading existing student:', error);
        }
      }
    };

    loadExistingStudent();
  }, [studentId, ssoUser]);

  // Debug formData changes
  useEffect(() => {
    console.log('🔥 Form data changed:', formData);
  }, [formData]);

  // Update form data when session becomes available and we have existing student
  useEffect(() => {
    if (existingStudent && session?.user && !formData.email) {
      console.log('🔥 Updating form email with session user data:', session.user.email);
      setFormData(prev => ({
        ...prev,
        email: existingStudent.email || session.user.email || '',
      }));
    }
  }, [session, existingStudent]);

  // Debug schools changes and ensure form data is preserved
  useEffect(() => {
    console.log('🎯🎯🎯 Schools state changed in useEffect:', schools);
    console.log('🎯🎯🎯 Schools length:', schools.length);
    
    if (schools.length > 0) {
      console.log('🎯🎯🎯 🎉 SCHOOLS ARE READY! 🎉');
      console.log('🎯🎯🎯 Available schools:', schools.map(s => s.school));
      
      // If we have an existing student and schools are loaded, ensure school is still selected
      if (existingStudent && formData.schoolId) {
        const schoolExists = schools.find(s => s.id === formData.schoolId);
        if (!schoolExists) {
          console.log('⚠️ Previously selected school not found, updating to existing student school');
          setFormData(prev => ({
            ...prev,
            schoolId: existingStudent.school_id.toString()
          }));
        }
      }
    } else {
      console.log('🚨🚨🚨 Schools masih kosong!');
    }
  }, [schools, existingStudent]);

  // Debug levels changes and ensure form data is preserved
  useEffect(() => {
    console.log('🎯🎯🎯 Levels state changed in useEffect:', levels);
    console.log('🎯🎯🎯 Levels length:', levels.length);
    
    if (levels.length > 0) {
      console.log('🎯🎯🎯 🎉 LEVELS ARE READY! 🎉');
      console.log('🎯🎯🎯 Available levels:', levels.map(l => l.level));
      
      // If we have an existing student and levels are loaded, ensure level is still selected
      if (existingStudent && formData.levelId) {
        const levelExists = levels.find(l => l.id.toString() === formData.levelId);
        if (!levelExists) {
          console.log('⚠️ Previously selected level not found, updating to existing student level');
          setFormData(prev => ({
            ...prev,
            levelId: existingStudent.level_id.toString()
          }));
        }
      }
    } else {
      console.log('🚨🚨🚨 Levels masih kosong!');
    }
  }, [levels, existingStudent]);

  // Debug information sources changes
  useEffect(() => {
    console.log('🎯🎯🎯 Information sources state changed in useEffect:', informationSources);
    console.log('🎯🎯🎯 Information sources length:', informationSources.length);
    console.log('🎯🎯🎯 Information sources type:', typeof informationSources);
    console.log('🎯🎯🎯 Information sources isArray:', Array.isArray(informationSources));
    
    if (informationSources.length > 0) {
      console.log('🎯🎯🎯 🎉 INFORMATION SOURCES ARE READY! 🎉');
      console.log('🎯🎯🎯 Available sources:', informationSources.map(s => s.info));
      console.log('🎯🎯🎯 First source:', informationSources[0]);
    } else {
      console.log('🚨🚨🚨 Information sources masih kosong!');
    }
  }, [informationSources]);

  // Debug JSX render
  useEffect(() => {
    console.log('🎯🎯🎯 JSX RENDER - informationSources:', informationSources);
    console.log('🎯🎯🎯 JSX RENDER - informationSources.length:', informationSources.length);
    console.log('🎯🎯🎯 JSX RENDER - loading.informationSources:', loading.informationSources);
  }, [informationSources, loading.informationSources]);

  // Fetch data on component mount
  useEffect(() => {
    loadSSOUserData();
    fetchAllData();
  }, [status, session]);

  // Load SSO user data
  const loadSSOUserData = async () => {
    try {
      // Use NextAuth session for user data
      if (status === 'authenticated' && session?.user) {
        const userEmail = session.user.email || '';
        const userName = session.user.name || '';
        
        setSsoUser({
          email: userEmail,
          fullname: userName
        });
        
        // Update form data with SSO information
        setFormData(prev => ({
          ...prev,
          registeredBy: userName,
          email: userEmail // Pre-fill with logged-in user's email
        }));
        
        console.log('SSO data loaded:', { email: userEmail, fullname: userName });
      } else {
        console.warn('No SSO session found');
        console.log('No SSO session found, cannot proceed without login');
        // Don't set any data - let user see they need to login
        setSsoUser(null);
      }
    } catch (error) {
      console.error('Error loading SSO data:', error);
    }
  };

  const fetchAllData = async () => {
    await Promise.all([
      fetchSchools(),
      fetchAcademicYears(),
      fetchInformationSources()
    ]);
  };

  const fetchSchools = async () => {
    setLoading(prev => ({ ...prev, schools: true }));
    try {
      console.log('🔥🔥🔥 DIRECT API CALL - Fetching schools');
      const data = await fetchSchoolsDirect();
      
      console.log('🔥 Direct schools response:', data);
      console.log('🔥 Schools data.data:', data.data);
      console.log('🔥 Schools data.data length:', data.data?.length);
      
      // Check both statusCode and success for compatibility
      if ((data.statusCode === 200 || data.success) && data.data) {
        const schoolsData = data.data || [];
        console.log('🔥 Setting schools:', schoolsData);
        console.log('🎯🎯🎯 BEFORE SETSTATE SCHOOLS - schools:', schoolsData);
        console.log('🎯🎯🎯 BEFORE SETSTATE SCHOOLS - length:', schoolsData.length);
        setSchools(schoolsData);
        console.log('🎯🎯🎯 AFTER SETSTATE SCHOOLS - schools should be updated');
      } else {
        console.warn('Direct schools API returned non-success status:', data);
        console.warn('Status code:', data.statusCode);
        console.warn('Success:', data.success);
        console.warn('Data:', data.data);
        setSchools([]);
      }
    } catch (error) {
      console.error('Error fetching schools directly:', error);
      // Set empty array if no data
      setSchools([]);
    }
    setLoading(prev => ({ ...prev, schools: false }));
  };

  const fetchLevels = async (schoolId: string) => {
    if (!schoolId) {
      setLevels([]);
      return;
    }
    
    setLoading(prev => ({ ...prev, levels: true }));
    try {
      console.log('🔥🔥🔥 DIRECT API CALL - Fetching levels for school:', schoolId);
      const data = await fetchLevelsDirect(schoolId);
      
      console.log('🔥 Direct levels response:', data);
      
      // Check statusCode for levels (uses internal API route)
      if (data.statusCode === 200 && data.data) {
        setLevels(data.data || []);
      } else {
        console.warn('Direct levels API returned non-success status:', data);
        console.warn('Status code:', data.statusCode);
        console.warn('Data:', data.data);
        setLevels([]);
      }
    } catch (error) {
      console.error('Error fetching levels directly:', error);
      // Set empty array if no data
      setLevels([]);
    }
    setLoading(prev => ({ ...prev, levels: false }));
  };

  const fetchAcademicYears = async () => {
    setLoading(prev => ({ ...prev, academicYears: true }));
    try {
      console.log('🔥🔥🔥 DIRECT API CALL - Fetching academic years');
      const data = await fetchAcademicYearsDirect();
      
      console.log('🔥 Direct academic years response:', data);
      console.log('🔥 Academic years data.data:', data.data);
      console.log('🔥 Academic years data.data length:', data.data?.length);
      
      // Check both statusCode and success for compatibility
      if ((data.statusCode === 200 || data.success) && data.data) {
        const yearsData = data.data || [];
        console.log('🔥 Setting academic years:', yearsData);
        console.log('🎯🎯🎯 BEFORE SETSTATE ACADEMIC YEARS - years:', yearsData);
        console.log('🎯🎯🎯 BEFORE SETSTATE ACADEMIC YEARS - length:', yearsData.length);
        setAcademicYears(yearsData);
        console.log('🎯🎯🎯 AFTER SETSTATE ACADEMIC YEARS - years should be updated');
      } else {
        console.warn('Direct academic years API returned non-success status:', data);
        console.warn('Status code:', data.statusCode);
        console.warn('Success:', data.success);
        console.warn('Data:', data.data);
        setAcademicYears([]);
      }
    } catch (error) {
      console.error('Error fetching academic years directly:', error);
      // Set empty array if no data
      setAcademicYears([]);
    }
    setLoading(prev => ({ ...prev, academicYears: false }));
  };

  const fetchInformationSources = async () => {
    setLoading(prev => ({ ...prev, informationSources: true }));
    try {
      console.log('🔥🔥🔥 DIRECT API CALL - Fetching information sources');
      const data = await fetchInformationSourcesDirect();
      
      console.log('🔥 Direct information sources response:', data);
      console.log('🔥 Data.data:', data.data);
      console.log('🔥 data.data length:', data.data?.length);
      console.log('🔥 data.statusCode:', data.statusCode);
      
      // Check statusCode for compatibility
      if (data.statusCode === 200 && data.data) {
        const sources = data.data || [];
        console.log('🔥 Setting information sources:', sources);
        console.log('🎯🎯🎯 BEFORE SETSTATE - sources:', sources);
        console.log('🎯🎯🎯 BEFORE SETSTATE - sources.length:', sources.length);
        console.log('🎯🎯🎯 BEFORE SETSTATE - sources type:', typeof sources);
        console.log('🎯🎯🎯 BEFORE SETSTATE - sources isArray:', Array.isArray(sources));
        setInformationSources(sources);
        console.log('🎯🎯🎯 AFTER SETSTATE - informationSources should be updated');
        console.log('Information sources set successfully:', sources);
        
        // Force re-render check
        setTimeout(() => {
          console.log('🎯🎯🎯 TIMEOUT CHECK - informationSources state:', informationSources);
        }, 100);
      } else {
        console.warn('Direct information sources API returned non-success status:', data);
        console.warn('Status code:', data.statusCode);
        console.warn('Data:', data.data);
        setInformationSources([]);
      }
    } catch (error) {
      console.error('Error fetching information sources directly:', error);
      // Set empty array if no data
      setInformationSources([]);
    }
    setLoading(prev => ({ ...prev, informationSources: false }));
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // If school is changed, fetch levels for that school
    if (field === 'schoolId') {
      fetchLevels(value);
      
      // Only reset level selection if we're not editing an existing student
      // or if the school is different from the existing student's school
      if (!existingStudent || existingStudent.school_id.toString() !== value) {
        setFormData(prev => ({
          ...prev,
          levelId: ''
        }));
      }
    }
  };

  const handleWhatsappChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const filteredValue = e.target.value.replace(/[^0-9]/g, '');
    handleInputChange('whatsapp', filteredValue);
  };

  const handleAgreementChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!areRequiredFieldsFilledExcludingAgreement()) {
      setShowError(true);
      const firstInvalid = document.querySelector('[data-invalid="true"]');
      if (firstInvalid) {
        (firstInvalid as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    setIsAgreed(e.target.checked);
    if (e.target.checked) setShowError(false);
  };

  const handleSaveAndNext = async (e: React.MouseEvent) => {
    e.preventDefault();

    if (!isFormValid()) {
      setShowError(true);
      const firstInvalid = document.querySelector('[data-invalid="true"]') || document.getElementById('agree');
      if (firstInvalid) {
        (firstInvalid as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setLoading(prev => ({ ...prev, submitting: true }));

    try {
      // Find the selected school to get its company_id
      const selectedSchool = schools.find(school => school.id === formData.schoolId);
      const companyId = selectedSchool?.company_id || formData.schoolId;

      // Prepare the data according to API requirements
      const submitData = {
        fullname: formData.registeredBy,
        email: formData.email,
        phone: formData.whatsapp || '',
        info_id: formData.informationSourceId,
        message: formData.message,
        agree: isAgreed ? true : false, // Send boolean true/false instead of 't'/'f'
        grade_id: formData.levelId,
        school_id: String(companyId) // Send company_id as school_id (API expects this field)
      };

      console.log('Current form data:', formData);
      console.log('Submitting form data:', submitData);
      
      // Validate that all required fields have values before submitting
      const missingFields = [];
      if (!submitData.fullname) missingFields.push('fullname');
      if (!submitData.email) missingFields.push('email');
      if (!submitData.info_id) missingFields.push('info_id');
      if (!submitData.grade_id) missingFields.push('grade_id');
      if (!submitData.school_id) missingFields.push('school_id');
      
      if (missingFields.length > 0) {
        console.error('Missing required fields:', missingFields);
        alert(`Missing required fields: ${missingFields.join(', ')}`);
        return;
      }

      // 🔥🔥🔥 LOCAL FORM SUBMISSION (OFFLINE MODE) 🔥🔥🔥
      console.log('🔥🔥🔥 LOCAL FORM SUBMISSION - No API call, just local storage');
      const result = await submitFormDirectSimple(submitData);
      console.log('🔥 Direct form submission result:', result);

      if (result.success && 'data' in result) {
        // Success - show registration details
        alert(`Registration successful! (OFFLINE MODE)\nRegistration Number: ${result.data.registration_number}\nAdmission ID: ${result.data.id_admission}\nFee: Rp ${result.data.fee.toLocaleString()}\n\nNote: Data saved locally, not sent to server.`);
        
        console.log('🔥 Form submission successful - data saved locally (offline mode)');
        
        // Proceed to next page
        router.push("/candidate");
      } else {
        // Log the error for debugging
        console.error('Form submission failed:', result);
        throw new Error('Failed to submit form');
      }
    } catch (error) {
      console.error('Error saving data:', error);
      
      // Show user-friendly error message
      if (error instanceof Error) {
        if (error.message.includes('Unauthorized')) {
          alert('Please login with Google first to submit the form.');
        } else if (error.message.includes('temporarily unavailable')) {
          alert('Service is temporarily unavailable. Please try again in a few moments.');
        } else if (error.message.includes('Failed to fetch')) {
          alert('Network error. Please check your internet connection and try again.');
        } else if (error.message.includes('Database error')) {
          alert('Server error: Database field mapping issue. Please contact support or try again later.');
        } else if (error.message.includes('Validation error')) {
          alert(`Form validation error: ${error.message}`);
        } else {
          // Show both user message and technical details for debugging
          const userMessage = `Error: ${error.message}`;
          const debugInfo = `\n\nDebug info: Check browser console for more details.`;
          alert(userMessage + debugInfo);
        }
      } else {
        alert('Terjadi kesalahan saat menyimpan data. Silakan coba lagi.');
      }
    } finally {
      setLoading(prev => ({ ...prev, submitting: false }));
    }
  };

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      // Save without validation (draft save)
      console.log('Saving draft:', formData);
      alert('Draft berhasil disimpan!');
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('Terjadi kesalahan saat menyimpan draft');
    }
  };

  const isFormValid = () => {
    return formData.registeredBy && formData.email && formData.schoolId &&
      formData.levelId && formData.academicYearId && formData.informationSourceId && isAgreed;
  };

  const areRequiredFieldsFilledExcludingAgreement = () => {
    return Boolean(
      formData.registeredBy &&
      formData.email &&
      formData.schoolId &&
      formData.levelId &&
      formData.academicYearId &&
      formData.informationSourceId
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
        <Link href="/selection" className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" aria-label="Back">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
            <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <h1 className="text-base font-medium text-gray-800">
          {existingStudent ? `Edit Student - ${existingStudent.student_name}` : 'Student Registration'}
        </h1>
      </header>

      {/* Main area with side gutters */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 pt-16">
        <div className="hidden md:block bg-[#F4F6FA]" />

        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6">
            <p className="text-[13px] text-rose-500 mb-4">* Indicates required question</p>

            {/* SSO User Info */}
            {ssoUser ? (
              <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              
                
                  {/* SSO Debug Info */}
                  
              </div>
            ) : (
              <div >
                {/* <h2 className="text-sm font-semibold text-red-900 mb-2">⚠️ Tidak Login</h2>
                <div className="text-xs space-y-1">
                  <p>• Silakan login dengan Google terlebih dahulu</p>
                  <p>• Form memerlukan session SSO untuk auto-fill</p>
                  <Link href="/login" className="text-blue-600 underline">Klik untuk Login →</Link>
                </div> */}
              </div>
            )}

            {/* Existing Student Info */}
            {existingStudent && (
              <div >
              
              </div>
            )}

            <form className="space-y-5">
              {/* Registered By */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Registered By <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Didaftarkan Oleh</p>
                <input
                  type="text"
                  value={formData.registeredBy}
                  onChange={(e) => handleInputChange('registeredBy', e.target.value)}
                  data-invalid={showError && !formData.registeredBy ? 'true' : 'false'}
                  className={`mt-2 w-full rounded-md bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${showError && !formData.registeredBy ? 'border-red-500 border' : 'border border-gray-300'}`}
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Email <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Surel</p>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  data-invalid={showError && !formData.email ? 'true' : 'false'}
                  className={`mt-2 w-full rounded-md bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${showError && !formData.email ? 'border-red-500 border' : 'border border-gray-300'}`}
                />
              </div>

              {/* Whatsapp */}
              <div>
                <label className="block text-sm font-medium text-gray-800">Whatsapp</label>
                <p className="text-[11px] text-gray-500 mt-0.5">Handphone with country code</p>
                <input
                  type="tel"
                  placeholder="08xxxxxxxx"
                  value={formData.whatsapp}
                  onChange={handleWhatsappChange}
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {/* Select School */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  School <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Sekolah</p>
                <div className="relative mt-2">
                  <select
                    value={formData.schoolId}
                    onChange={(e) => handleInputChange('schoolId', e.target.value)}
                    disabled={loading.schools}
                    data-invalid={showError && !formData.schoolId ? 'true' : 'false'}
                    className={`appearance-none w-full rounded-md bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100 ${showError && !formData.schoolId ? 'border-red-500 border' : 'border border-gray-300'}`}
                  >
                    <option value="">
                      {loading.schools ? 'Loading schools...' : 'Choose School'}
                    </option>
                    {schools.map((school) => (
                      <option key={school.id} value={school.id}>
                        {school.school} - Rp {school.admission_fee ? school.admission_fee.toLocaleString() : '0'}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>


              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Interested Grade Level <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Kelas yang Dituju</p>
                <div className="relative mt-2">
                  <select
                    value={formData.levelId}
                    onChange={(e) => handleInputChange('levelId', e.target.value)}
                    disabled={loading.levels || (!formData.schoolId && !existingStudent)}
                    data-invalid={showError && !formData.levelId ? 'true' : 'false'}
                    className={`appearance-none w-full rounded-md bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100 ${showError && !formData.levelId ? 'border-red-500 border' : 'border border-gray-300'}`}
                  >
                    <option value="">
                      {!formData.schoolId && !existingStudent
                        ? 'Please select a school first' 
                        : loading.levels 
                          ? 'Loading levels...' 
                          : 'Choose Grade Level'
                      }
                    </option>
                    {levels.map((level) => (
                      <option key={level.id} value={level.id}>
                        Grade {level.level}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Academic Year */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Academic Year <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Tahun Ajaran</p>
                <div className="relative mt-2">
                  <select
                    value={formData.academicYearId}
                    onChange={(e) => handleInputChange('academicYearId', e.target.value)}
                    disabled={loading.academicYears}
                    data-invalid={showError && !formData.academicYearId ? 'true' : 'false'}
                    className={`appearance-none w-full rounded-md bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100 ${showError && !formData.academicYearId ? 'border-red-500 border' : 'border border-gray-300'}`}
                  >
                    <option value="">
                      {loading.academicYears ? 'Loading academic years...' : 'Choose Academic Year'}
                    </option>
                    {academicYears.map((year) => (
                      <option key={year.id} value={year.id}>
                        {year.academic_year}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* How did you know */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  How did you know about this registration info? <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Bagaimana Anda mengetahui informasi pendaftaran ini?
                </p>
                <div className="relative mt-2">
                  <select
                    value={formData.informationSourceId}
                    onChange={(e) => handleInputChange('informationSourceId', e.target.value)}
                    disabled={loading.informationSources}
                    data-invalid={showError && !formData.informationSourceId ? 'true' : 'false'}
                    className={`appearance-none w-full rounded-md bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100 ${showError && !formData.informationSourceId ? 'border-red-500 border' : 'border border-gray-300'}`}
                  >
                    <option value="">
                      {loading.informationSources ? 'Loading sources...' : 'Choose Information Source'}
                    </option>
                    {informationSources.length > 0 ? (
                      informationSources.map((source) => (
                        <option key={source.id} value={source.id}>
                          {source.info}
                        </option>
                      ))
                    ) : (
                      <option disabled>No information sources available</option>
                    )}
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Leave a message */}
              <div>
                <label className="block text-sm font-medium text-gray-800">Leave Us a Message</label>
                <p className="text-[11px] text-gray-500 mt-0.5">Tinggalkan Kami Pesan</p>
                <textarea
                  rows={4}
                  placeholder="Your answer"
                  value={formData.message}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {/* Agreement */}
              <div>
                <div className="flex items-start gap-2">
                  <input
                    id="agree"
                    type="checkbox"
                    checked={isAgreed}
                    onChange={handleAgreementChange}
                    disabled={!areRequiredFieldsFilledExcludingAgreement()}
                    className={`mt-1 h-4 w-4 rounded text-blue-600 focus:ring-blue-500 ${showError && !isAgreed ? 'border-red-500' : 'border border-gray-300'} ${!areRequiredFieldsFilledExcludingAgreement() ? 'cursor-not-allowed opacity-60' : ''}`}
                  />
                  <label htmlFor="agree" className="text-sm text-gray-700">
                    I agree to Sekolah Juara
                    <span className="block text-[11px] text-gray-500">
                      Privacy Policy & Terms of Use
                    </span>
                  </label>
                </div>
                {showError && !isAgreed && (
                  <div className="mt-2 flex items-center gap-2 text-red-600">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-sm">Please agree to the Privacy Policy & Terms of Use to continue.</p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="pt-1 flex items-center gap-3">
                <Link href="/selection" className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" aria-label="Back">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                    <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200"
                >
                  Save
                </button>

                <button
                  type="button"
                  onClick={handleSaveAndNext}
                  disabled={!isFormValid() || loading.submitting}
                  className={`inline-flex px-6 h-9 items-center justify-center rounded-md text-sm font-medium transition-colors ${isFormValid() && !loading.submitting
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                >
                  {loading.submitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Submitting...
                    </>
                  ) : (
                    'Save & Next'
                  )}
                </button>
              </div>
            </form>
          </div>
        </section>

        <div className="hidden md:block bg-[#F4F6FA]" />
      </main>
    </div>
  );
}

// Main component with Suspense wrapper
export default function StudentPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <StudentPageContent />
    </Suspense>
  );
}