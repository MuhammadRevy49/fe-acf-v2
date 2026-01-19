"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Modal from '@/components/Modal';
import { useModal } from '@/hooks/useModal';
import { useMemo, useState, useEffect, Suspense } from "react";
import Link from "next/link";
import ImageUpload from "@/components/ImageUpload";
import { getApiUrl, getSsoToken, getOrFetchAccessToken } from '@/utils/api-config';
import FlowBackButton from '@/components/FlowBackButton';
import StepIndicator, { StepKey } from "@/components/StepIndicator";

// Component that uses useSearchParams
function CandidatePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { modalState, showSuccess, showError, hideModal } = useModal();
  const currentStep: StepKey = 'candidate';
  
  // Debug: Log page load
  
  // Log URL safely for client-side
  useEffect(() => {
    if (typeof window !== 'undefined') {
    }
  }, []);
  
  // Define UploadedImage interface locally to match ImageUpload expectations
  interface UploadedImage {
    file: File;
    preview: string;
    name: string;
    size: number;
    formattedSize: string;
  }

  // Form data interface
  interface CandidateFormData {
    fullName: string;
    gender: string;
    placeOfBirth: string;
    birthDate: string;
    studentStatus: string;
    hasAttendedSchool: "yes" | "no";
    previousSchool: string;
    specialNeeds: "yes" | "no";
    specialNeedsDetails: string;
    achievements: "yes" | "no";
    achievementDetails: string;
    dailyLanguage: string;
    nisn: string,
  }

  const todayString = useMemo(() => {
    const d = new Date();
    // Format: M/D/YYYY to roughly match screenshot
    return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  }, []);

  // State management
  const [hasAttendedSchool, setHasAttendedSchool] = useState<"yes" | "no">("no");
  const [hasSpecialNeeds, setHasSpecialNeeds] = useState<"yes" | "no">("no");
  const [hasAchievements, setHasAchievements] = useState<"yes" | "no">("no");
  const [achievementFiles, setAchievementFiles] = useState<UploadedImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [studentId, setStudentId] = useState<string | null>(null);

  // Form data state
  const [formData, setFormData] = useState<CandidateFormData>({
    fullName: "",
    gender: "",
    placeOfBirth: "",
    birthDate: "",
    studentStatus: "New Student",
    hasAttendedSchool: "no",
    previousSchool: "",
    specialNeeds: "no",
    specialNeedsDetails: "",
    achievements: "no",
    achievementDetails: "",
    dailyLanguage: "Indonesia",
    nisn: "",
  });

  // Fetch existing candidate data for edit mode
  const initializeEditMode = async (id: string) => {
    
    try {
      setLoading(true);
      setError(null);
      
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

      // Fetch existing candidate data
      const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': accessToken
        },
        mode: 'cors'
      });

      if (response.ok) {
        const result = await response.json();
        
        if (result.data) {
          const candidateData = result.data;
          
          // Map API data to form data
          const newFormData: CandidateFormData = {
            fullName: candidateData.student_name || "",
            gender: candidateData.student_gender || "",
            placeOfBirth: candidateData.student_place_of_birth || "",
            birthDate: candidateData.student_birth_date || "",
            studentStatus: candidateData.student_status || "New Student",
            hasAttendedSchool: candidateData.previous_school ? "yes" : "no",
            previousSchool: candidateData.previous_school || "",
            specialNeeds: candidateData.special_needs === 'Yes' ? "yes" : "no",
            specialNeedsDetails: candidateData.special_needs_details || "",
            achievements: candidateData.top_awards ? "yes" : "no",
            achievementDetails: candidateData.top_awards || "",
            dailyLanguage: candidateData.daily_language || "Indonesia",
            nisn: candidateData.nisn || "",
          };
          
          setFormData(newFormData);
          
          // Update UI state based on form data
          setHasAttendedSchool(newFormData.hasAttendedSchool);
          setHasSpecialNeeds(newFormData.specialNeeds);
          setHasAchievements(newFormData.achievements);
          
        }
      } else {
        setError('Could not load existing data. Please fill the form manually.');
      }
      
    } catch (error) {
      setError('Could not load existing data. Please fill the form manually.');
    } finally {
      setLoading(false);
    }
  };

  // Edit mode detection
  useEffect(() => {
    const edit = searchParams.get('edit');
    const id = searchParams.get('id');
    
    
    if (edit === 'true' && id) {
      setIsEditMode(true);
      setStudentId(id);
      
      // Initialize edit mode and fetch existing data
      initializeEditMode(id);
    } else {
    }
  }, [searchParams]);

  // Handle form input changes
  const handleInputChange = (field: keyof CandidateFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const updateCandidateData = async (formData: CandidateFormData) => {
    try {
      setLoading(true);
      setError(null);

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

      // Get admission ID from sessionStorage (created in student page)
      const admissionId = sessionStorage.getItem('admissionId');
      
      if (!admissionId) {
        throw new Error('No admission ID found. Please complete student page first.');
      }

      // Prepare candidate data for UPDATE via PUT
      const candidateData = {
        student_name: formData.fullName,
        student_gender: formData.gender,
        student_place_of_birth: formData.placeOfBirth,
        student_birth_date: formData.birthDate,
        student_status: formData.studentStatus,
        daily_language: formData.dailyLanguage,
        special_needs: formData.specialNeeds === 'yes' ? 'Yes' : 'No',
        top_awards: formData.achievements === 'yes' ? formData.achievementDetails : null,
        previous_school: formData.hasAttendedSchool === 'yes' ? formData.previousSchool : null,
        nisn: formData.hasAttendedSchool === 'yes' ? formData.nisn : '',
      };

      const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${admissionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': accessToken
        },
        body: JSON.stringify(candidateData),
        mode: 'cors'
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API error:', errorText);
        throw new Error(`API error: ${response.status} - ${errorText}`);
      }

      const result = await response.json();

      // Get existing data from student page
      let existingData = null;
      try {
        const storedData = localStorage.getItem('latestStudentData');
        if (storedData) {
          existingData = JSON.parse(storedData);
        }
      } catch (error) {
        console.error('Error parsing localStorage:', error);
      }

      // Merge and save data to localStorage
      const createdData = {
        ...existingData,
        student_name: formData.fullName,
        student_gender: formData.gender,
        student_place_of_birth: formData.placeOfBirth,
        student_birth_date: formData.birthDate,
        student_status: formData.studentStatus,
        daily_language: formData.dailyLanguage,
        special_needs: formData.specialNeeds === 'yes' ? 'Yes' : 'No',
        special_needs_details: formData.specialNeeds === 'yes' ? formData.specialNeedsDetails : null,
        top_awards: formData.achievements === 'yes' ? formData.achievementDetails : null,
        previous_school: formData.hasAttendedSchool === 'yes' ? formData.previousSchool : null,
        nisn: formData.hasAttendedSchool === 'yes' ? formData.nisn : '',
        editMode: false,
        fromSummary: false,
        timestamp: Date.now()
      };
      
      localStorage.setItem('latestStudentData', JSON.stringify(createdData));
      localStorage.setItem('latestStudentDataTimestamp', Date.now().toString());

      return { success: true, data: result };
      
    } catch (error) {
      console.error('❌ Error updating candidate data:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    } finally {
      setLoading(false);
    }
  };

  // Validate form data
  const validateForm = () => {
    const errors: string[] = [];
    
    if (!formData.fullName.trim()) errors.push('Full Name is required');
    if (!formData.gender) errors.push('Gender is required');
    if (!formData.placeOfBirth.trim()) errors.push('Place of Birth is required');
    if (!formData.birthDate) errors.push('Birth Date is required');
    if (!formData.studentStatus) errors.push('Student Status is required');
    if (!formData.dailyLanguage) errors.push('Daily Language is required');
    
    if (formData.hasAttendedSchool === 'yes' && !formData.previousSchool.trim()) {
      errors.push('Previous School is required when "Have Attended School" is Yes');
    }
    
    if (formData.specialNeeds === 'yes' && !formData.specialNeedsDetails.trim()) {
      errors.push('Special Needs Details is required when "Special Needs" is Yes');
    }
    
    if (formData.achievements === 'yes' && !formData.achievementDetails.trim()) {
      errors.push('Achievement Details is required when "Achievements" is Yes');
    }
    
    return errors;
  };

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(`${validationErrors.join('\n')}`);
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      if (isEditMode) {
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
          
          const currentId = studentId || searchParams.get('id');
          
          if (!currentId) {
            throw new Error('No valid student ID found. Please go back to selection page and try again.');
          }

          const updateData = {
            id: currentId,
            student_name: formData.fullName || '',
            student_gender: formData.gender || '',
            student_place_of_birth: formData.placeOfBirth || '',
            student_birth_date: formData.birthDate || '',
            student_status: formData.studentStatus || '',
            daily_language: formData.dailyLanguage || '',
            special_needs: formData.specialNeeds === 'yes' ? 'Yes' : 'No',
            special_needs_details: formData.specialNeeds === 'yes' ? formData.specialNeedsDetails : null,
            top_awards: formData.achievements === 'yes' ? formData.achievementDetails : null,
            previous_school: formData.hasAttendedSchool === 'yes' ? formData.previousSchool : null,
            nisn: formData.hasAttendedSchool === 'yes' ? formData.nisn : '',
          };
          
          const apiUrl = `${getApiUrl()}/api/eduhub/v1/form?id=${currentId}`;
          const requestBody = JSON.stringify(updateData);
          
          const response = await fetch(apiUrl, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'access-token': accessToken
            },
            body: requestBody,
            mode: 'cors'
          });


          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Update API error: ${response.status} - ${errorText}`);
          }
          
          router.push(`/summary?id=${studentId}`);
        } catch (error) {
          showError('Error', `Failed to update candidate data: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      } else {
        const result = await updateCandidateData(formData);
        
          if (result.success) {
            const admissionId = sessionStorage.getItem('admissionId');
            
            if (!admissionId) {
              showError('Error', 'No admission ID found. Please start from student page.');
              return;
            }
          
          const existingData = localStorage.getItem('latestStudentData');
          const parsedExisting = existingData ? JSON.parse(existingData) : {};
          
          const updatedData = {
            ...parsedExisting,
            id: admissionId,
            student_name: formData.fullName,
            student_gender: formData.gender,
            student_place_of_birth: formData.placeOfBirth,
            student_birth_date: formData.birthDate,
            student_status: formData.studentStatus,
            daily_language: formData.dailyLanguage,
            special_needs: formData.specialNeeds === 'yes' ? 'Yes' : 'No',
            top_awards: formData.achievements === 'yes' ? formData.achievementDetails : null,
            previous_school: formData.hasAttendedSchool === 'yes' ? formData.previousSchool : null,
            nisn: formData.hasAttendedSchool === 'yes' ? formData.nisn : '',
            timestamp: Date.now()
          };
          
          localStorage.setItem('latestStudentData', JSON.stringify(updatedData));
          localStorage.setItem('latestStudentDataTimestamp', Date.now().toString());
          router.push(`/summary?id=${result.data.id_admission}`);
          } else {
            showError('Error', `Failed to update candidate: ${result.error}`);
          }
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form data
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(`${validationErrors.join('\n')}`);
      return;
    }
    
    try {
      setLoading(true);
      setError(null);

      if (isEditMode) {
        // In edit mode, update the data to database and go back to summary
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
          
          // Fallback: Get ID from URL params if state is not available
          const currentId = studentId || searchParams.get('id');
          
          if (!currentId) {
            throw new Error('No valid student ID found. Please go back to selection page and try again.');
          }

          // Don't send student_name as it should only be updated from student page
          const updateData = {
            id: currentId,
            student_name: formData.fullName || '',
            student_gender: formData.gender || '',
            student_place_of_birth: formData.placeOfBirth || '',
            student_birth_date: formData.birthDate || '',
            student_status: formData.studentStatus || '',
            daily_language: formData.dailyLanguage || '',
            special_needs: formData.specialNeeds === 'yes' ? 'Yes' : 'No',
            special_needs_details: formData.specialNeeds === 'yes' ? formData.specialNeedsDetails : null,
            top_awards: formData.achievements === 'yes' ? formData.achievementDetails : null,
            previous_school: formData.hasAttendedSchool === 'yes' ? formData.previousSchool : null,
            nisn: formData.hasAttendedSchool === 'yes' ? formData.nisn : '',
          };
          
          // Use query parameter in URL for PUT request
          const apiUrl = `${getApiUrl()}/api/eduhub/v1/form?id=${currentId}`;
          const requestBody = JSON.stringify(updateData);
          
          const response = await fetch(apiUrl, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'access-token': accessToken
            },
            body: requestBody,
            mode: 'cors'
          });


          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Update API error: ${response.status} - ${errorText}`);
          }
          
          // Navigate back to summary with timestamp to force refresh
          router.push(`/address?edit=true&section=address&id=${studentId}`);
        } catch (error) {
          showError('Error', `Failed to update candidate data: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
        
      } else {
        const result = await updateCandidateData(formData);
        
          if (result.success) {
            const admissionId = sessionStorage.getItem('admissionId');
            
            if (!admissionId) {
              showError('Error', 'No admission ID found. Please start from student page.');
              return;
            }
          
          const existingData = localStorage.getItem('latestStudentData');
          const parsedExisting = existingData ? JSON.parse(existingData) : {};
          
          const updatedData = {
            ...parsedExisting,
            id: admissionId,
            student_name: formData.fullName,
            student_gender: formData.gender,
            student_place_of_birth: formData.placeOfBirth,
            student_birth_date: formData.birthDate,
            student_status: formData.studentStatus,
            daily_language: formData.dailyLanguage,
            special_needs: formData.specialNeeds === 'yes' ? 'Yes' : 'No',
            top_awards: formData.achievements === 'yes' ? formData.achievementDetails : null,
            previous_school: formData.hasAttendedSchool === 'yes' ? formData.previousSchool : null,
            nisn: formData.hasAttendedSchool === 'yes' ? formData.nisn : '',
            timestamp: Date.now()
          };
          
          localStorage.setItem('latestStudentData', JSON.stringify(updatedData));
          localStorage.setItem('latestStudentDataTimestamp', Date.now().toString());
          
          // Navigate to next page (ID in sessionStorage, not URL)
          router.push(`/address?edit=true&section=address&id=${studentId}`);
          } else {
            showError('Error', `Failed to update candidate: ${result.error}`);
          }
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

    return (
        <>
            <Modal
                isOpen={modalState.isOpen}
                onClose={hideModal}
                title={modalState.title}
                message={modalState.message}
                type={modalState.type}
            />
            <div className="min-h-screen flex flex-col bg-white">
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
        <FlowBackButton className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" />
        <h1 className="text-base font-medium text-gray-800">Student Candidate</h1>
      </header>

      <div className="sticky top-16 z-40">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_minmax(400px,530px)_1fr]">
          <div className="hidden md:block bg-[#F4F6FA]"/>
            {/* CENTER COLUMN */}
            <div className="flex justify-center pt-3 px-2 bg-white">
              <StepIndicator activeKey={currentStep} />
            </div>
          <div className="hidden md:block bg-[#F4F6FA]"/>
        </div>
      </div>

      {/* Main area with side gutters */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-[1fr_minmax(400px,530px)_1fr] pt-16">
        <div className="hidden md:block bg-[#F4F6FA]" />

        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6">
            {/* Loading State */}
              {loading && isEditMode && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
                    <p className="text-yellow-800 text-sm">Loading existing candidate data...</p>
                  </div>
                </div>
              )}
            <form onSubmit={handleSubmit} className="space-y-5">
              <p className="text-sm text-rose-500">* Indicates required question</p>

              {/* Registration Date */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Registration Date <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Tanggal Daftar</p>
                <div className="mt-2 w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-900">
                  {todayString}
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Nama Lengkap Calon Siswa</p>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  disabled={loading && isEditMode}
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Gender <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Jenis Kelamin</p>
                <div className="relative mt-2">
                  <select 
                    value={formData.gender}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                    className={`appearance-none w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${!formData.gender ? 'bg-gray-50' : 'bg-white'}`}
                  >
                    <option value="">Choose Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Place of Birth */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Place of Birth <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Tempat Lahir</p>
                <input
                  type="text"
                  value={formData.placeOfBirth}
                  onChange={(e) => handleInputChange('placeOfBirth', e.target.value)}
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {/* Birth Date */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Birth Date <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Tanggal Lahir</p>
                <input
                  type="date"
                  value={formData.birthDate}
                  onChange={(e) => handleInputChange('birthDate', e.target.value)}
                  className={`mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${!formData.birthDate ? 'bg-gray-50' : 'bg-white'}`}
                />
              </div>

              {/* Student Status */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Student Status <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Status Siswa</p>
                <div className="relative mt-2">
                  <select 
                    value={formData.studentStatus}
                    onChange={(e) => handleInputChange('studentStatus', e.target.value)}
                    className={`appearance-none w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${!formData.studentStatus ? 'bg-gray-50' : 'bg-white'}`}
                  >
                    <option value="New Student">New Student</option>
                    <option value="Transfer">Transfer</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Have Attended School */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Have Attended School <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pernah Bersekolah</p>
                <div className="mt-2 flex items-center gap-5 text-sm text-gray-800">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="attended-school"
                      value="no"
                      checked={hasAttendedSchool === "no"}
                      onChange={() => {
                        setHasAttendedSchool("no");
                        handleInputChange('hasAttendedSchool', 'no');
                      }}
                      className="h-4 w-4 text-blue-600 border-gray-300"
                    />
                    No
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="attended-school"
                      value="yes"
                      checked={hasAttendedSchool === "yes"}
                      onChange={() => {
                        setHasAttendedSchool("yes");
                        handleInputChange('hasAttendedSchool', 'yes');
                      }}
                      className="h-4 w-4 text-blue-600 border-gray-300"
                    />
                    Yes
                  </label>
                </div>
                {hasAttendedSchool === "yes" && (
                  <div className="mt-3">
                    <label className="block text-xs text-gray-600">Previous School Name</label>
                    <p className="text-[11px] text-gray-500 mt-0.5">Nama Sekolah Sebelumnya</p>
                    <input
                      type="text"
                      value={formData.previousSchool}
                      onChange={(e) => handleInputChange('previousSchool', e.target.value)}
                      placeholder="Your Answer"
                      className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>
                )}

                {hasAttendedSchool === "yes" && (
                  <div className="mt-3">
                    <label className="block text-xs text-gray-600">NISN</label>
                    <p className="text-[11px] text-gray-500 mt-0.5">Nomor Induk Sekolah Nasional</p>
                    <input
                      type="text"
                      value={formData.nisn}
                      onChange={(e) => handleInputChange('nisn', e.target.value)}
                      placeholder="Your Answer"
                      className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>
                )}
              </div>

              {/* Special Needs */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Special Needs <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Kebutuhan Khusus</p>
                <div className="mt-2 flex items-center gap-5 text-sm text-gray-800">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="special-needs"
                      value="no"
                      checked={hasSpecialNeeds === "no"}
                      onChange={() => {
                        setHasSpecialNeeds("no");
                        handleInputChange('specialNeeds', 'no');
                      }}
                      className="h-4 w-4 text-blue-600 border-gray-300"
                    />
                    No
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="special-needs"
                      value="yes"
                      checked={hasSpecialNeeds === "yes"}
                      onChange={() => {
                        setHasSpecialNeeds("yes");
                        handleInputChange('specialNeeds', 'yes');
                      }}
                      className="h-4 w-4 text-blue-600 border-gray-300"
                    />
                    Yes
                  </label>
                </div>
                {hasSpecialNeeds === "yes" && (
                  <div className="mt-3">
                    <label className="block text-xs text-gray-600">Specials Needs Details</label>
                    <p className="text-[11px] text-gray-500 mt-0.5">Detail Kebutuhan Khusus</p>
                    <input
                      type="text"
                      value={formData.specialNeedsDetails}
                      onChange={(e) => handleInputChange('specialNeedsDetails', e.target.value)}
                      placeholder="Your Answer"
                      className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>
                )}
              </div>

              {/* Daily Language */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Daily Language <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Bahasa Sehari-hari</p>
                <div className="relative mt-2">
                  <select 
                    value={formData.dailyLanguage}
                    onChange={(e) => handleInputChange('dailyLanguage', e.target.value)}
                    className={`appearance-none w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${!formData.dailyLanguage ? 'bg-gray-50' : 'bg-white'}`}
                  >
                    <option value="Indonesia">Indonesia</option>
                    <option value="English">English</option>
                    <option value="Arabic">Arabic</option>
                    <option value="Other">Other</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Have Achievements */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Have Achievements <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Memiliki Prestasi</p>
                <div className="mt-2 flex items-center gap-5 text-sm text-gray-800">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="achievements"
                      value="no"
                      checked={hasAchievements === "no"}
                      onChange={() => {
                        setHasAchievements("no");
                        handleInputChange('achievements', 'no');
                      }}
                      className="h-4 w-4 text-blue-600 border-gray-300"
                    />
                    No
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="achievements"
                      value="yes"
                      checked={hasAchievements === "yes"}
                      onChange={() => {
                        setHasAchievements("yes");
                        handleInputChange('achievements', 'yes');
                      }}
                      className="h-4 w-4 text-blue-600 border-gray-300"
                    />
                    Yes
                  </label>
                </div>
                {hasAchievements === "yes" && (
                  <div className="mt-3">
                    <label className="block text-xs text-gray-600">Highest Achievements</label>
                    <p className="text-[11px] text-gray-500 mt-0.5">Prestasi Tertinggi</p>
                    <input
                      type="text"
                      value={formData.achievementDetails}
                      onChange={(e) => handleInputChange('achievementDetails', e.target.value)}
                      placeholder="Your Answer"
                      className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>
                )}

                {hasAchievements === "yes" && (
                  <div className="mt-3">
                    <ImageUpload
                      title="Achievement Documents"
                      subtitle="Dokumen Prestasi"
                      onImageChange={setAchievementFiles}
                      maxImages={3}
                    />
                  </div>
                )}
              </div>

              {/* Error Display */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <div>
                      <p className="text-red-800 text-sm font-medium">Please fix the following errors :</p>
                      <div className="text-red-600 text-sm mt-1">
                        {error.split('\n').map((line, index) => (
                          <div key={index} className="flex items-start gap-1">
                            <span className="text-red-500">•</span>
                            <span>{line}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="pt-1 flex items-center gap-3">
                <Link 
                  href={`/student?edit=true&section=school&id=${studentId}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" 
                  aria-label="Back"
                >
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
                  type="submit"
                  disabled={loading}
                  className={`inline-flex px-6 h-9 items-center justify-center rounded-md text-white text-sm font-medium ${
                    loading 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      {isEditMode ? 'Updating...' : 'Creating...'}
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
        </>
    );
}

// Main component with Suspense wrapper
export default function CandidatePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CandidatePageContent />
    </Suspense>
  );
}