"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Modal from '@/components/Modal';
import { useModal } from '@/hooks/useModal';
import { useMemo, useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { fetchJobsDirect, fetchIncomesDirect, fetchEducationsDirect, getApiUrl, getSsoToken, getOrFetchAccessToken } from '@/utils/api-config';
import FlowBackButton from '@/components/FlowBackButton';
import StepIndicator, { StepKey } from "@/components/StepIndicator";

// Function to get student data from API by ID
const getStudentDataById = async (studentId: string) => {
    try {
        const accessToken = await getOrFetchAccessToken();
        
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
        
        const data = await response.json();
        return data.data || data;
        
    } catch (error) {
        console.error('❌ Error getting student data:', error);
        return null;
    }
};



interface Job {
  id: string;
  job: string;
}

interface Income {
  id: string;
  income: string;
}

interface Education {
  id: string;
  education: string;
}

// Component that uses useSearchParams
function ParentsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { modalState, showSuccess, showError, hideModal } = useModal();
  const currentStep: StepKey = 'parents';

  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  // State untuk data guardian
  const [guardianName, setGuardianName] = useState("");
  const [guardianJob, setGuardianJob] = useState("");
  const [guardianEducation, setGuardianEducation] = useState("");
  const [guardianIncome, setGuardianIncome] = useState("");
  const [guardianRelationship, setGuardianRelationship] = useState("Father");

  // State untuk data father
  const [fatherName, setFatherName] = useState("");
  const [fatherJob, setFatherJob] = useState("");
  const [fatherEducation, setFatherEducation] = useState("");
  const [fatherIncome, setFatherIncome] = useState("");
  const [fatherStatus, setFatherStatus] = useState("Living");

  // State untuk data mother
  const [motherName, setMotherName] = useState("");
  const [motherJob, setMotherJob] = useState("");
  const [motherEducation, setMotherEducation] = useState("");
  const [motherIncome, setMotherIncome] = useState("");
  const [motherStatus, setMotherStatus] = useState("Living");

  // State untuk data job, income, dan education
  const [jobs, setJobs] = useState<Job[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [educations, setEducations] = useState<Education[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [loadingIncomes, setLoadingIncomes] = useState(false);
  const [loadingEducations, setLoadingEducations] = useState(false);

  // Loading states
  const [loading, setLoading] = useState({
    jobs: false,
    incomes: false,
    educations: false,
    submitting: false,
    loadingData: false
  });

  // Error state
  const [error, setError] = useState<string | null>(null);

  const todayString = useMemo(() => {
    const d = new Date();
    return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  }, []);

  // Check for edit mode and load data
  useEffect(() => {
    const editMode = searchParams.get('edit');
    const id = searchParams.get('id');
    
    if (editMode === 'true' && id) {
      setIsEditMode(true);
      setEditData({ id: id });
      
      // Load data function
      const loadEditData = async () => {
        // First try to load from localStorage
        const storedEditData = localStorage.getItem('editStudentData');
        const storedTimestamp = localStorage.getItem('editStudentDataTimestamp');
        
        if (storedEditData && storedTimestamp) {
          const timestamp = parseInt(storedTimestamp);
          const now = Date.now();
          // Use data if it's less than 10 minutes old
          if (now - timestamp < 10 * 60 * 1000) {
            try {
              const parsedData = JSON.parse(storedEditData);
              setEditData(parsedData);
              
              // Ensure jobs, incomes, and educations are loaded before populating form
              await Promise.all([
                fetchJobs(),
                fetchIncomes(),
                fetchEducations()
              ]);
              
              // Small delay to ensure state is updated
              setTimeout(() => {
                populateFormWithData(parsedData);
              }, 100);
            } catch (error) {
              console.error('❌ Error parsing edit data from localStorage:', error);
              // If localStorage fails, try to fetch from API
              loadDataFromAPI(id);
            }
          } else {
            // Data is too old, fetch from API
            loadDataFromAPI(id);
          }
        } else {
          // No localStorage data, fetch from API
          loadDataFromAPI(id);
        }
      };
      
      loadEditData();
    }
  }, [searchParams]);

  // Function to populate form with data
  const populateFormWithData = (data: any) => {
    
    // Guardian data
    if (data.guardian_name) setGuardianName(data.guardian_name);
    if (data.guardian_job) {
      setGuardianJob(data.guardian_job);
    }
    if (data.guardian_education) {
      setGuardianEducation(data.guardian_education);
    }
    if (data.guardian_income) {
      setGuardianIncome(data.guardian_income);
    }
    if (data.guardian_relationship) setGuardianRelationship(data.guardian_relationship);
    
    // Father data
    if (data.father_name) setFatherName(data.father_name);
    if (data.father_job) {
      setFatherJob(data.father_job);
    }
    if (data.father_education) {
      setFatherEducation(data.father_education);
    }
    if (data.father_income) {
      setFatherIncome(data.father_income);
    }
    if (data.father_status) setFatherStatus(data.father_status);
    
    // Mother data
    if (data.mother_name) setMotherName(data.mother_name);
    if (data.mother_job) {
      setMotherJob(data.mother_job);
    }
    if (data.mother_education) {
      setMotherEducation(data.mother_education);
    }
    if (data.mother_income) {
      setMotherIncome(data.mother_income);
    }
    if (data.mother_status) setMotherStatus(data.mother_status);
    
  };

  // Function to load data from API
  const loadDataFromAPI = async (studentId: string) => {
    setLoading(prev => ({ ...prev, loadingData: true }));
    try {
      const studentData = await getStudentDataById(studentId);
      if (studentData) {
        setEditData(studentData);
        
        // Ensure jobs, incomes, and educations are loaded before populating form
        await Promise.all([
          fetchJobs(),
          fetchIncomes(),
          fetchEducations()
        ]);
        
        // Small delay to ensure state is updated
        setTimeout(() => {
          populateFormWithData(studentData);
        }, 100);
      } else {
        setError('Could not load existing data. Please fill the form manually.');
      }
    } catch (error) {
      console.error('❌ Error loading data from API:', error);
      setError('Could not load existing data. Please fill the form manually.');
    } finally {
      setLoading(prev => ({ ...prev, loadingData: false }));
    }
  };

  // Fetch jobs, incomes, and educations on component mount
  useEffect(() => {
    fetchJobs();
    fetchIncomes();
    fetchEducations();
  }, []);

  const fetchJobs = async () => {
    setLoadingJobs(true);
    try {
      const data = await fetchJobsDirect();
      if (data.statusCode === 200 && data.data) {
        setJobs(data.data);
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
    setLoadingJobs(false);
  };

  const fetchIncomes = async () => {
    setLoadingIncomes(true);
    try {
      const data = await fetchIncomesDirect();
      if (data.statusCode === 200 && data.data) {
        setIncomes(data.data);
      }
    } catch (error) {
      console.error('Error fetching incomes:', error);
    }
    setLoadingIncomes(false);
  };

  const fetchEducations = async () => {
    setLoadingEducations(true);
    try {
      const data = await fetchEducationsDirect();
      if (data.statusCode === 200 && data.data) {
        setEducations(data.data);
      }
    } catch (error) {
      console.error('Error fetching educations:', error);
    }
    setLoadingEducations(false);
  };

  // Effect untuk auto-fill data berdasarkan relationship guardian
  useEffect(() => {
    if (guardianRelationship === "Father") {
      setFatherName(guardianName);
      setFatherJob(guardianJob);
      setFatherEducation(guardianEducation);
      setFatherIncome(guardianIncome);
    } else if (guardianRelationship === "Mother") {
      setMotherName(guardianName);
      setMotherJob(guardianJob);
      setMotherEducation(guardianEducation);
      setMotherIncome(guardianIncome);
    }
  }, [guardianName, guardianJob, guardianEducation, guardianIncome, guardianRelationship]);

  // Validate form data
  const validateForm = () => {
    const errors: string[] = [];
    
    if (!guardianName.trim()) errors.push('Guardian Name is required');
    if (!guardianJob) errors.push('Guardian Job is required');
    if (!guardianEducation) errors.push('Guardian Education is required');
    if (!guardianIncome) errors.push('Guardian Income is required');
    if (!fatherName.trim()) errors.push('Father Name is required');
    if (!fatherJob) errors.push('Father Job is required');
    if (!fatherEducation) errors.push('Father Education is required');
    if (!fatherIncome) errors.push('Father Income is required');
    if (!motherName.trim()) errors.push('Mother Name is required');
    if (!motherJob) errors.push('Mother Job is required');
    if (!motherEducation) errors.push('Mother Education is required');
    if (!motherIncome) errors.push('Mother Income is required');
    
    return errors;
  };

  const isFormValid = () => {
    return validateForm().length === 0;
  };

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(`Please fix the following errors:\n${validationErrors.join('\n')}`);
      return;
    }
    
    try {
      setLoading(prev => ({ ...prev, submitting: true }));
      setError(null);
      
      const findIdByValue = (items: any[], value: string) => {
        const item = items.find(item => item.job === value || item.education === value || item.income === value);
        return item ? item.id : null;
      };

      const updatedData = {
        ...editData,
        guardian_name: guardianName,
        guardian_job_id: findIdByValue(jobs, guardianJob),
        guardian_job: guardianJob,
        guardian_education_id: findIdByValue(educations, guardianEducation),
        guardian_education: guardianEducation,
        guardian_income_id: findIdByValue(incomes, guardianIncome),
        guardian_income: guardianIncome,
        guardian_relationship: guardianRelationship,
        father_name: fatherName,
        father_job_id: findIdByValue(jobs, fatherJob),
        father_job: fatherJob,
        father_education_id: findIdByValue(educations, fatherEducation),
        father_education: fatherEducation,
        father_income_id: findIdByValue(incomes, fatherIncome),
        father_income: fatherIncome,
        father_status: fatherStatus,
        mother_name: motherName,
        mother_job_id: findIdByValue(jobs, motherJob),
        mother_job: motherJob,
        mother_education_id: findIdByValue(educations, motherEducation),
        mother_education: motherEducation,
        mother_income_id: findIdByValue(incomes, motherIncome),
        mother_income: motherIncome,
        mother_status: motherStatus
      };

      if (isEditMode) {
        try {
          const accessToken = await getOrFetchAccessToken();
          const studentId = editData?.id || searchParams.get('id');
          
          if (!studentId) {
            throw new Error('No valid student ID found. Please go back to selection page and try again.');
          }

          const updateData = {
            id: studentId,
            guardian_name: updatedData.guardian_name || '',
            guardian_job_id: updatedData.guardian_job_id,
            guardian_job: updatedData.guardian_job || '',
            guardian_education_id: updatedData.guardian_education_id,
            guardian_education: updatedData.guardian_education || '',
            guardian_income_id: updatedData.guardian_income_id,
            guardian_income: updatedData.guardian_income || '',
            guardian_relationship: updatedData.guardian_relationship || 'Father',
            father_name: updatedData.father_name || '',
            father_job_id: updatedData.father_job_id,
            father_job: updatedData.father_job || '',
            father_education_id: updatedData.father_education_id,
            father_education: updatedData.father_education || '',
            father_income_id: updatedData.father_income_id,
            father_income: updatedData.father_income || '',
            father_status: updatedData.father_status || 'Living',
            mother_name: updatedData.mother_name || '',
            mother_job_id: updatedData.mother_job_id,
            mother_job: updatedData.mother_job || '',
            mother_education_id: updatedData.mother_education_id,
            mother_education: updatedData.mother_education || '',
            mother_income_id: updatedData.mother_income_id,
            mother_income: updatedData.mother_income || '',
            mother_status: updatedData.mother_status || 'Living'
          };

          const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${studentId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'access-token': accessToken
            },
            body: JSON.stringify(updateData),
            mode: 'cors'
          });

          if (!response.ok) {
            const errorText = await response.text();
            console.error('Update API error:', errorText);
            throw new Error(`Update API error: ${response.status} - ${errorText}`);
          }

          const editDataWithTimestamp = {
            ...updatedData,
            editMode: true,
            fromSummary: true,
            editSection: 'parents',
            timestamp: Date.now()
          };
          
          localStorage.setItem('editStudentData', JSON.stringify(editDataWithTimestamp));
          localStorage.setItem('editStudentDataTimestamp', Date.now().toString());
          router.push(`/summary?&id=${studentId}`);
        } catch (error) {
          showError('Error', `Failed to update parents data: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      } else {
        try {
          const accessToken = await getOrFetchAccessToken();
          const currentId = sessionStorage.getItem('admissionId');
          
          if (!currentId) {
            throw new Error('No admission ID found. Please complete student page first.');
          }

          const apiUpdateData = {
            guardian_name: updatedData.guardian_name || '',
            guardian_job_id: updatedData.guardian_job_id,
            guardian_education_id: updatedData.guardian_education_id,
            guardian_income_id: updatedData.guardian_income_id,
            guardian_relationship: updatedData.guardian_relationship || '',
            father_name: updatedData.father_name || '',
            father_job_id: updatedData.father_job_id,
            father_education_id: updatedData.father_education_id,
            father_income_id: updatedData.father_income_id,
            father_status: updatedData.father_status || '',
            mother_name: updatedData.mother_name || '',
            mother_job_id: updatedData.mother_job_id,
            mother_education_id: updatedData.mother_education_id,
            mother_income_id: updatedData.mother_income_id,
            mother_status: updatedData.mother_status || ''
          };

          const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${currentId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'access-token': accessToken
            },
            body: JSON.stringify(apiUpdateData),
            mode: 'cors'
          });

          if (!response.ok) {
            const errorText = await response.text();
            console.error('Parents PUT API error:', errorText);
            throw new Error(`Failed to update parents data: ${response.status}`);
          }

          const existingData = localStorage.getItem('latestStudentData');
          const parsedExisting = existingData ? JSON.parse(existingData) : {};
          
          const createData = {
            ...parsedExisting, 
            ...updatedData,
            timestamp: Date.now()
          };
          
          // Save the data to localStorage for next pages
          localStorage.setItem('latestStudentData', JSON.stringify(createData));
          localStorage.setItem('latestStudentDataTimestamp', Date.now().toString());
          
          // Navigate to summary page (end of registration mode)
          router.push(`/summary?id=${currentId}`);
          
        } catch (error) {
          showError('Error', `Failed to update parents data: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setLoading(prev => ({ ...prev, submitting: false }));
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form data
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(`Please fix the following errors:\n${validationErrors.join('\n')}`);
      return;
    }
    
    try {
      setLoading(prev => ({ ...prev, submitting: true }));
      setError(null);
      
      // Helper function to find ID from value
      const findIdByValue = (items: any[], value: string) => {
        const item = items.find(item => item.job === value || item.education === value || item.income === value);
        return item ? item.id : null;
      };

      // Prepare updated data for summary page with IDs
      const updatedData = {
        ...editData,
        guardian_name: guardianName,
        guardian_job_id: findIdByValue(jobs, guardianJob),
        guardian_job: guardianJob,
        guardian_education_id: findIdByValue(educations, guardianEducation),
        guardian_education: guardianEducation,
        guardian_income_id: findIdByValue(incomes, guardianIncome),
        guardian_income: guardianIncome,
        guardian_relationship: guardianRelationship,
        father_name: fatherName,
        father_job_id: findIdByValue(jobs, fatherJob),
        father_job: fatherJob,
        father_education_id: findIdByValue(educations, fatherEducation),
        father_education: fatherEducation,
        father_income_id: findIdByValue(incomes, fatherIncome),
        father_income: fatherIncome,
        father_status: fatherStatus,
        mother_name: motherName,
        mother_job_id: findIdByValue(jobs, motherJob),
        mother_job: motherJob,
        mother_education_id: findIdByValue(educations, motherEducation),
        mother_education: motherEducation,
        mother_income_id: findIdByValue(incomes, motherIncome),
        mother_income: motherIncome,
        mother_status: motherStatus
      };

      if (isEditMode) {
        // In edit mode, update the data to database and go back to summary
        
        try {
          const accessToken = await getOrFetchAccessToken();

          // Get student ID from editData or URL params as fallback
          const studentId = editData?.id || searchParams.get('id');
          
          
          if (!studentId) {
            throw new Error('No valid student ID found. Please go back to selection page and try again.');
          }

          // Prepare data for API update - use the updatedData that already has IDs
          const updateData = {
            id: studentId, // Required field for API
            guardian_name: updatedData.guardian_name || '',
            guardian_job_id: updatedData.guardian_job_id,
            guardian_job: updatedData.guardian_job || '',
            guardian_education_id: updatedData.guardian_education_id,
            guardian_education: updatedData.guardian_education || '',
            guardian_income_id: updatedData.guardian_income_id,
            guardian_income: updatedData.guardian_income || '',
            guardian_relationship: updatedData.guardian_relationship || 'Father',
            father_name: updatedData.father_name || '',
            father_job_id: updatedData.father_job_id,
            father_job: updatedData.father_job || '',
            father_education_id: updatedData.father_education_id,
            father_education: updatedData.father_education || '',
            father_income_id: updatedData.father_income_id,
            father_income: updatedData.father_income || '',
            father_status: updatedData.father_status || 'Living',
            mother_name: updatedData.mother_name || '',
            mother_job_id: updatedData.mother_job_id,
            mother_job: updatedData.mother_job || '',
            mother_education_id: updatedData.mother_education_id,
            mother_education: updatedData.mother_education || '',
            mother_income_id: updatedData.mother_income_id,
            mother_income: updatedData.mother_income || '',
            mother_status: updatedData.mother_status || 'Living'
          };


          // Call update API with query parameter
          const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${studentId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'access-token': accessToken
            },
            body: JSON.stringify(updateData),
            mode: 'cors'
          });


          if (!response.ok) {
            const errorText = await response.text();
            console.error('Update API error:', errorText);
            throw new Error(`Update API error: ${response.status} - ${errorText}`);
          }

          const result = await response.json();

          // Save updated data to localStorage for summary page to pick up
          const editDataWithTimestamp = {
            ...updatedData,
            editMode: true,
            fromSummary: true,
            editSection: 'parents',
            timestamp: Date.now()
          };
          
          localStorage.setItem('editStudentData', JSON.stringify(editDataWithTimestamp));
          localStorage.setItem('editStudentDataTimestamp', Date.now().toString());
          
          router.push(`/document?edit=true&section=document&id=${studentId}`);
        } catch (error) {
          showError('Error', `Failed to update parents data: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
        
      } else {
        // In registration mode, submit data to API then go to next page
        
        try {
          const accessToken = await getOrFetchAccessToken();

          // Get student ID from sessionStorage
          const currentId = sessionStorage.getItem('admissionId');
          
          if (!currentId) {
            throw new Error('No admission ID found. Please complete student page first.');
          }

          // Prepare data for API update - use the updatedData that already has IDs
          const apiUpdateData = {
            guardian_name: updatedData.guardian_name || '',
            guardian_job_id: updatedData.guardian_job_id,
            guardian_education_id: updatedData.guardian_education_id,
            guardian_income_id: updatedData.guardian_income_id,
            guardian_relationship: updatedData.guardian_relationship || '',
            father_name: updatedData.father_name || '',
            father_job_id: updatedData.father_job_id,
            father_education_id: updatedData.father_education_id,
            father_income_id: updatedData.father_income_id,
            father_status: updatedData.father_status || '',
            mother_name: updatedData.mother_name || '',
            mother_job_id: updatedData.mother_job_id,
            mother_education_id: updatedData.mother_education_id,
            mother_income_id: updatedData.mother_income_id,
            mother_status: updatedData.mother_status || ''
          };

          // Call PUT API to update parents data
          const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${currentId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'access-token': accessToken
            },
            body: JSON.stringify(apiUpdateData),
            mode: 'cors'
          });

          if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ Parents PUT API error:', errorText);
            throw new Error(`Failed to update parents data: ${response.status}`);
          }

          const result = await response.json();

          // Merge with existing data from localStorage
          const existingData = localStorage.getItem('latestStudentData');
          const parsedExisting = existingData ? JSON.parse(existingData) : {};
          
          const createData = {
            ...parsedExisting,  // Keep existing data
            ...updatedData,     // Merge with new parents data
            timestamp: Date.now()
          };
          
          // Save the data to localStorage for next pages
          localStorage.setItem('latestStudentData', JSON.stringify(createData));
          localStorage.setItem('latestStudentDataTimestamp', Date.now().toString());
          
          // Navigate to summary page (end of registration mode)
          router.push(`/summary?id=${currentId}`);
          
        } catch (error) {
          showError('Error', `Failed to update parents data: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setLoading(prev => ({ ...prev, submitting: false }));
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
        <h1 className="text-base font-medium text-gray-800">
          Parents
        </h1>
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
            {/* Loading State for Edit Mode */}
            {isEditMode && loading.loadingData && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
                  <p className="text-yellow-800 text-sm">Loading existing parents data...</p>
                </div>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="text-red-800 text-sm font-medium">Please fix the following errors:</p>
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
            <form onSubmit={handleSubmit} className="space-y-5">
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

              {/* Relationship to Guardian */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Relationship to Guardian <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Hubungan dengan Wali</p>
                <div className="relative mt-2">
                  <select 
                    value={guardianRelationship}
                    onChange={(e) => setGuardianRelationship(e.target.value)}
                    className={`appearance-none w-full rounded-md border border-gray-300 ${!guardianRelationship ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50`}
                  >
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                    <option value="Sibling">Sibling</option>
                    <option value="Grandfather">Grandfather</option>
                    <option value="Grandmother">Grandmother</option>
                    <option value="Uncle">Uncle</option>
                    <option value="Aunt">Aunt</option>
                    <option value="Guardian">Guardian</option>
                    <option value="Other">Other</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Father Section */}
              <div className="mb-6">
                <div className="flex items-center gap-2">
                  <h2 className="mt-2 text-[20px] font-semibold text-gray-900">Father Info</h2>
                  {guardianRelationship === "Father" && (
                    <span className="mt-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-md font-medium">
                      Auto-filled from Guardian
                    </span>
                  )}
                </div>
                <div className="mt-2 h-[2px] w-full bg-gray-200" />
              </div>

              {/* Father name */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Father Name <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Nama Ayah</p>
                <input
                  type="text"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  placeholder="Nama ayah"
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {/* Father Job */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Father Job <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pekerjaan Ayah</p>
                <div className="relative mt-2">
                  <select 
                    value={fatherJob}
                    onChange={(e) => setFatherJob(e.target.value)}
                    disabled={loadingJobs}
                    className={`appearance-none w-full rounded-md border border-gray-300 ${!fatherJob ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100`}
                  >
                    <option value="">
                      {loadingJobs ? 'Loading jobs...' : 'Choose Job'}
                    </option>
                    {jobs.map((job) => (
                      <option key={job.id} value={job.job}>
                        {job.job}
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

              {/* Father Education */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Father Education <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pendidikan Ayah</p>
                <div className="relative mt-2">
                  <select 
                    value={fatherEducation}
                    onChange={(e) => setFatherEducation(e.target.value)}
                    disabled={loadingEducations}
                    className={`appearance-none w-full rounded-md border border-gray-300 ${!fatherEducation ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100`}
                  >
                    <option value="">
                      {loadingEducations ? 'Loading educations...' : 'Choose Education'}
                    </option>
                    {educations.map((education) => (
                      <option key={education.id} value={education.education}>
                        {education.education}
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

              {/* Father Income Per Month */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Income Per Month <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pendapatan Per Bulan</p>
                <div className="relative mt-2">
                  <select 
                    value={fatherIncome}
                    onChange={(e) => setFatherIncome(e.target.value)}
                    disabled={loadingIncomes}
                    className={`appearance-none w-full rounded-md border border-gray-300 ${!fatherIncome ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100`}
                  >
                    <option value="">
                      {loadingIncomes ? 'Loading incomes...' : 'Choose Income'}
                    </option>
                    {incomes.map((income) => (
                      <option key={income.id} value={income.income}>
                        {income.income}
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

              {/* Father Status */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Father Status <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Status Ayah</p>
                <div className="relative mt-2">
                  <select 
                    value={fatherStatus}
                    onChange={(e) => setFatherStatus(e.target.value)}
                    className={`appearance-none w-full rounded-md border border-gray-300 ${!fatherStatus ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50`}
                  >
                    <option>Living</option>
                    <option>Deceased</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Mother Section */}
              <div className="mb-6">
                <div className="flex items-center gap-2">
                  <h2 className="mt-2 text-[20px] font-semibold text-gray-900">Mother Info</h2>
                  {guardianRelationship === "Mother" && (
                    <span className="mt-2 px-2 py-1 bg-pink-100 text-pink-800 text-xs rounded-md font-medium">
                      Auto-filled from Guardian
                    </span>
                  )}
                </div>
                <div className="mt-2 h-[2px] w-full bg-gray-200" />
              </div>

              {/* Mother name */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Mother Name <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Nama Ibu</p>
                <input
                  type="text"
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  placeholder="Nama ibu"
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {/* Mother Job */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Mother Job <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pekerjaan Ibu</p>
                <div className="relative mt-2">
                  <select 
                    value={motherJob}
                    onChange={(e) => setMotherJob(e.target.value)}
                    disabled={loadingJobs}
                    className={`appearance-none w-full rounded-md border border-gray-300 ${!motherJob ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100`}
                  >
                    <option value="">
                      {loadingJobs ? 'Loading jobs...' : 'Choose Job'}
                    </option>
                    {jobs.map((job) => (
                      <option key={job.id} value={job.job}>
                        {job.job}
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

              {/* Mother Education */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Mother Education <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pendidikan Ibu</p>
                <div className="relative mt-2">
                  <select 
                    value={motherEducation}
                    onChange={(e) => setMotherEducation(e.target.value)}
                    disabled={loadingEducations}
                    className={`appearance-none w-full rounded-md border border-gray-300 ${!motherEducation ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100`}
                  >
                    <option value="">
                      {loadingEducations ? 'Loading educations...' : 'Choose Education'}
                    </option>
                    {educations.map((education) => (
                      <option key={education.id} value={education.education}>
                        {education.education}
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

              {/* Mother Income Per Month */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Income Per Month <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pendapatan Per Bulan</p>
                <div className="relative mt-2">
                  <select 
                    value={motherIncome}
                    onChange={(e) => setMotherIncome(e.target.value)}
                    disabled={loadingIncomes}
                    className={`appearance-none w-full rounded-md border border-gray-300 ${!motherIncome ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100`}
                  >
                    <option value="">
                      {loadingIncomes ? 'Loading incomes...' : 'Choose Income'}
                    </option>
                    {incomes.map((income) => (
                      <option key={income.id} value={income.income}>
                        {income.income}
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

              {/* Mother Status */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Mother Status <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Status Ibu</p>
                <div className="relative mt-2">
                  <select 
                    value={motherStatus}
                    onChange={(e) => setMotherStatus(e.target.value)}
                    className={`appearance-none w-full rounded-md border border-gray-300 ${!motherStatus ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50`}
                  >
                    <option>Living</option>
                    <option>Deceased</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Guardian Section */}
              <div className="mb-6">
                <p className="text-sm text-rose-500">* Indicates required question</p>
                <h2 className="mt-2 text-[20px] font-semibold text-gray-900">Guardian Info</h2>
                <div className="mt-2 h-[2px] w-full bg-gray-200" />
              </div>

              {/* Guardian name */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Guardian Name <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Nama Wali</p>
                <input
                  type="text"
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  placeholder="Masukkan nama wali"
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {/* Guardian Job */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Guardian Job <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pekerjaan Wali</p>
                <div className="relative mt-2">
                  <select 
                    value={guardianJob}
                    onChange={(e) => setGuardianJob(e.target.value)}
                    disabled={loadingJobs}
                    className={`appearance-none w-full rounded-md border border-gray-300 ${!guardianJob ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100`}
                  >
                    <option value="">
                      {loadingJobs ? 'Loading jobs...' : 'Choose Job'}
                    </option>
                    {jobs.map((job) => (
                      <option key={job.id} value={job.job}>
                        {job.job}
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

              {/* Guardian Education */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Guardian Education <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pendidikan Wali</p>
                <div className="relative mt-2">
                  <select 
                    value={guardianEducation}
                    onChange={(e) => setGuardianEducation(e.target.value)}
                    disabled={loadingEducations}
                    className={`appearance-none w-full rounded-md border border-gray-300 ${!guardianEducation ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100`}
                  >
                    <option value="">
                      {loadingEducations ? 'Loading educations...' : 'Choose Education'}
                    </option>
                    {educations.map((education) => (
                      <option key={education.id} value={education.education}>
                        {education.education}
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

              {/* Guardian Income Per Month */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Income Per Month <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pendapatan Per Bulan</p>
                <div className="relative mt-2">
                  <select 
                    value={guardianIncome}
                    onChange={(e) => setGuardianIncome(e.target.value)}
                    disabled={loadingIncomes}
                    className={`appearance-none w-full rounded-md border border-gray-300 ${!guardianIncome ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100`}
                  >
                    <option value="">
                      {loadingIncomes ? 'Loading incomes...' : 'Choose Income'}
                    </option>
                    {incomes.map((income) => (
                      <option key={income.id} value={income.income}>
                        {income.income}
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

              {/* Actions */}
              <div className="pt-1 flex items-center gap-3">
                <Link 
                  href={isEditMode ? `/address?edit=true&section=address&id=${editData?.id || searchParams.get('id')}` : "/address"} 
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
                  disabled={!isFormValid() || loading.submitting}
                  className={`inline-flex px-6 h-9 items-center justify-center rounded-md text-white text-sm font-medium ${
                    (isFormValid() && !loading.submitting)
                      ? 'bg-blue-600 hover:bg-blue-700'
                      : 'bg-gray-400 cursor-not-allowed'
                  }`}
                >
                  {loading.submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      {isEditMode ? 'Updating...' : 'Saving...'}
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
export default function ParentsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ParentsPageContent />
    </Suspense>
  );
}