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
  getCurrentStudentsFromSSO,
  getApiUrl,
  getSsoToken
} from '@/utils/api-config';

// Function to get student data from API by ID
const getStudentDataById = async (studentId: string) => {
    try {
        console.log('🔥 Getting student data by ID:', studentId);
        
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
        
        // Get student data by ID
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
        console.log('✅ Got student data from API:', data);
        
        return data.data || data;
        
    } catch (error) {
        console.error('❌ Error getting student data:', error);
        return null;
    }
};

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
  
  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false);
  const [editData, setEditData] = useState<any>(null);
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
    submitting: false,
    loadingData: false
  });

  // Error state
  const [error, setError] = useState<string | null>(null);

  // Edit mode detection and data loading
  useEffect(() => {
    const edit = searchParams.get('edit');
    const id = searchParams.get('id');
    
    console.log('🔥 STUDENT - Edit mode detection');
    console.log('🔥 STUDENT - edit param:', edit);
    console.log('🔥 STUDENT - id param:', id);
    
    if (edit === 'true' && id) {
      setIsEditMode(true);
      setEditData({ id: id });
      console.log('🔥 STUDENT - Edit mode detected, student ID:', id);
      
      // Load data from API for edit mode
      loadStudentDataForEdit(id);
    } else {
      console.log('🔥 STUDENT - Not in edit mode or no ID provided');
    }
  }, [searchParams]);

  // Function to load student data for edit mode
  const loadStudentDataForEdit = async (studentId: string) => {
    setLoading(prev => ({ ...prev, loadingData: true }));
    setError(null);
    
    try {
      console.log('🔥 STUDENT - Starting to load data for student ID:', studentId);
      const studentData = await getStudentDataById(studentId);
      
      if (studentData) {
        console.log('✅ STUDENT - Loaded student data from API for edit:', studentData);
        console.log('✅ STUDENT - Data fields:', {
          id: studentData.id,
          fullname: studentData.fullname,
          student_name: studentData.student_name,
          email: studentData.email,
          phone: studentData.phone,
          whatsapp: studentData.whatsapp,
          company_id: studentData.company_id,
          school_id: studentData.school_id,
          level_id: studentData.level_id,
          academic_year_id: studentData.academic_year_id,
          info_id: studentData.info_id,
          message: studentData.message
        });
        
        setEditData(studentData);
        populateFormWithStudentData(studentData);
      } else {
        console.log('❌ STUDENT - No student data available from API');
        setError('Could not load existing data. Please fill the form manually.');
      }
    } catch (error) {
      console.error('❌ STUDENT - Error loading student data from API:', error);
      setError('Could not load existing data. Please fill the form manually.');
    } finally {
      setLoading(prev => ({ ...prev, loadingData: false }));
    }
  };

  // Function to populate form with student data
  const populateFormWithStudentData = (data: any) => {
    console.log('🔥 Populating form with student data:', data);
    console.log('🔥 Available fields:', {
      company_id: data.company_id,
      school_id: data.school_id,
      level_id: data.level_id,
      academic_year_id: data.academic_year_id,
      info_id: data.info_id,
      information_source_id: data.information_source_id
    });
    
    // Determine the correct school ID
    const schoolId = data.company_id?.toString() || data.school_id?.toString() || '';
    
    const newFormData = {
      registeredBy: data.fullname || data.student_name || '',
      email: data.email || '',
      whatsapp: data.phone || data.whatsapp || '',
      schoolId: schoolId,
      levelId: data.level_id?.toString() || '',
      academicYearId: data.academic_year_id?.toString() || '',
      informationSourceId: data.info_id?.toString() || data.information_source_id?.toString() || '',
      message: data.message || '',
    };
    
    console.log('🔥 Setting form data:', newFormData);
    console.log('🔥 Extracted school ID:', schoolId);
    
    setFormData(prev => ({
      ...prev,
      ...newFormData
    }));
    
    // Set agree checkbox if available
    if (data.agree !== undefined) {
      setIsAgreed(data.agree);
    }
    
    // Fetch levels for the student's school
    if (schoolId) {
      console.log('🔥 Fetching levels for existing student school:', schoolId);
      fetchLevels(schoolId);
    }
  };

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

  // Validate form data
  const validateForm = () => {
    const errors: string[] = [];
    
    if (!formData.registeredBy.trim()) errors.push('Registered By is required');
    if (!formData.email.trim()) errors.push('Email is required');
    if (!formData.schoolId) errors.push('School is required');
    if (!formData.levelId) errors.push('Grade Level is required');
    if (!isEditMode) {
      if (!formData.academicYearId) errors.push('Academic Year is required');
      if (!formData.informationSourceId) errors.push('Information Source is required');
      if (!isAgreed) errors.push('Agreement is required');
    }
    
    return errors;
  };

  const handleSaveAndNext = async (e: React.MouseEvent) => {
    e.preventDefault();

    // Validate form data
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(`Please fix the following errors:\n${validationErrors.join('\n')}`);
      return;
    }

    // In edit mode, skip strict validation for agreement
    if (!isEditMode && !isFormValid()) {
      setShowError(true);
      const firstInvalid = document.querySelector('[data-invalid="true"]') || document.getElementById('agree');
      if (firstInvalid) {
        (firstInvalid as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setLoading(prev => ({ ...prev, submitting: true }));
    setError(null);

    try {
      // Find the selected school to get its company_id
      const selectedSchool = schools.find(school => school.id === formData.schoolId);
      const companyId = selectedSchool?.company_id || formData.schoolId;

      // Prepare the data according to API requirements
      const submitData: any = {
        fullname: formData.registeredBy,
        email: formData.email,
        phone: formData.whatsapp || '0000000000', // Default phone number to avoid null constraint
        level_id: formData.levelId,
        company_id: companyId,
        message: formData.message || 'No message',
        agree: isAgreed,
        // Required fields for API
        school_id: companyId, // Use company_id as school_id
        grade_id: formData.levelId // Use level_id as grade_id
      };

      // Only add info_id if it has a valid value to avoid foreign key constraint
      if (formData.informationSourceId && formData.informationSourceId.trim() !== '') {
        submitData.info_id = formData.informationSourceId;
      } else {
        // Add default info_id if not provided
        submitData.info_id = 1;
      }

      // Only add academic_year_id if it has a valid value
      if (formData.academicYearId && formData.academicYearId.trim() !== '') {
        submitData.academic_year_id = formData.academicYearId;
      }

      console.log('Current form data:', formData);
      console.log('Submitting form data:', submitData);
      console.log('🔥 Required fields check:', {
        school_id: submitData.school_id,
        grade_id: submitData.grade_id,
        info_id: submitData.info_id,
        academic_year_id: submitData.academic_year_id
      });
      
      // Validate required fields based on mode
      if (!isEditMode) {
        // In create mode, validate all required fields
        const missingFields = [];
        if (!submitData.fullname) missingFields.push('fullname');
        if (!submitData.email) missingFields.push('email');
        if (!submitData.level_id) missingFields.push('level_id');
        if (!submitData.company_id) missingFields.push('company_id');
        // Note: All fields now have safe defaults to avoid null constraints
        
        if (missingFields.length > 0) {
          console.error('Missing required fields:', missingFields);
          alert(`Missing required fields: ${missingFields.join(', ')}`);
          return;
        }
      } else {
        // In edit mode, validate essential fields
        const missingFields = [];
        if (!formData.registeredBy) missingFields.push('fullname');
        if (!formData.email) missingFields.push('email');
        if (!formData.schoolId) missingFields.push('school');
        if (!formData.levelId) missingFields.push('level');
        // Note: info_id is optional to avoid foreign key constraint
        
        if (missingFields.length > 0) {
          console.error('Missing essential fields:', missingFields);
          alert(`Missing essential fields: ${missingFields.join(', ')}`);
          return;
        }
      }

      if (isEditMode) {
        console.log('🔥 STUDENT - Edit mode - updating data to database');
        
        try {
          // Get SSO session and auth token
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
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ email: userEmail, token: getSsoToken() }),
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

          // Get student ID from editData or URL params as fallback
          const currentId = editData?.id || searchParams.get('id');
          
          console.log('🔥 STUDENT - Using student ID:', currentId);
          
          if (!currentId) {
            throw new Error('No valid student ID found. Please go back to selection page and try again.');
          }
          
          if (currentId === 'dummy-123') {
            throw new Error('Cannot update dummy data via API. Please go back to selection page and select a real student first.');
          }

          // Prepare data for API update - only send fields that have values
          const updateData: any = {
            fullname: formData.registeredBy || editData?.fullname || 'Unknown',
            student_name: formData.registeredBy || editData?.student_name || 'Unknown',
            email: formData.email || editData?.email || 'unknown@email.com',
            phone: formData.whatsapp || editData?.phone || '0000000000',
            message: formData.message || editData?.message || 'No message',
            agree: isAgreed
          };
          
          // Debug: Check school_id values
          console.log('🔍 DEBUG school_id values:', {
            companyId,
            'editData?.company_id': editData?.company_id,
            'editData?.school_id': editData?.school_id,
            'formData.schoolId': formData.schoolId
          });
          
          // Only add school_id if it has a valid value (don't send 0 or 1 as fallback)
          // Priority: formData.schoolId (user selected) > companyId > editData values
          const selectedSchoolId = formData.schoolId ? parseInt(formData.schoolId) : 0;
          const companyIdNum = companyId ? (typeof companyId === 'string' ? parseInt(companyId) : companyId) : 0;
          const editCompanyId = editData?.company_id || 0;
          const editSchoolId = editData?.school_id || 0;
          
          const schoolIdValue = (selectedSchoolId > 0) 
            ? selectedSchoolId
            : (companyIdNum > 0)
              ? companyIdNum
              : (editCompanyId > 0)
                ? editCompanyId
                : (editSchoolId > 0)
                  ? editSchoolId
                  : null;
          
          console.log('🔍 Calculated schoolIdValue:', schoolIdValue);
          
          // IMPORTANT: Do NOT send school_id if value is invalid (0, 1, or null)
          if (schoolIdValue && schoolIdValue > 1) {
            updateData.school_id = schoolIdValue;
            console.log('✅ Adding school_id to update:', schoolIdValue);
          } else {
            console.warn('⚠️ Skipping school_id - invalid value:', schoolIdValue);
          }
          
          // Only add level_id if it has a valid value
          if (formData.levelId && parseInt(formData.levelId) > 0) {
            updateData.level_id = parseInt(formData.levelId);
          } else if (editData?.level_id) {
            updateData.level_id = editData.level_id;
          }
          
          // Add academic_year_id if available
          if (formData.academicYearId) {
            updateData.academic_year_id = formData.academicYearId;
          } else if (editData?.academic_year_id) {
            updateData.academic_year_id = editData.academic_year_id;
          }

          // Only add info_id if it has a valid value to avoid foreign key constraint
          if (formData.informationSourceId && formData.informationSourceId.trim() !== '') {
            updateData.info_id = formData.informationSourceId;
          } else if (editData?.info_id) {
            updateData.info_id = editData.info_id;
          }

          console.log('🔥 STUDENT - Sending update data to API:', updateData);
          console.log('🔥 STUDENT - Edit data reference:', {
            id: editData?.id,
            company_id: editData?.company_id,
            school_id: editData?.school_id,
            level_id: editData?.level_id
          });

          // Call update API with query parameter
          const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${currentId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'access-token': accessToken
            },
            body: JSON.stringify(updateData),
            mode: 'cors'
          });

          console.log('🔥 STUDENT - Update API response status:', response.status);

          if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ Update API error:', errorText);
            throw new Error(`Update API error: ${response.status} - ${errorText}`);
          }

          const result = await response.json();
          console.log('✅ Student data updated successfully:', result);

          // Show success message
          alert('Student data updated successfully!');
          
          // Navigate back to summary with timestamp to force refresh
          router.push(`/summary?id=${currentId}&refresh=${Date.now()}`);
          
        } catch (error) {
          console.error('❌ Error updating student data:', error);
          setError(`Failed to update student data: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      } else {
        // 🔥🔥🔥 API FORM SUBMISSION (CREATE MODE) 🔥🔥🔥
        console.log('🔥🔥🔥 API FORM SUBMISSION - Creating new student via API');
        const result = await submitFormDirectSimple(submitData);
        console.log('🔥 Direct form submission result:', result);

        if (result.success && 'data' in result) {
          // Success - show registration details
          alert(`Registration successful!\nRegistration Number: ${result.data.registration_number}\nAdmission ID: ${result.data.id_admission}\nFee: Rp ${result.data.fee.toLocaleString()}\n\nData has been saved to the server.`);
          
          console.log('🔥 Form submission successful - data saved to server');
          
          // Store form data in localStorage for next pages
          const studentFormData = {
            ...submitData,
            academic_year_id: submitData.academic_year_id, // Ensure academic_year_id is stored
            academicYearId: submitData.academic_year_id, // Also store with alternative name for compatibility
            student_name: formData.registeredBy,
            email: formData.email,
            phone: formData.whatsapp || '0000000000',
            school_id: submitData.school_id,
            grade_id: submitData.grade_id,
            level_id: submitData.level_id,
            company_id: submitData.company_id,
            info_id: submitData.info_id,
            information_source_id: submitData.info_id,
            message: formData.message,
            agree: submitData.agree,
            registration_number: result.data.registration_number,
            id_admission: result.data.id_admission,
            fee: result.data.fee
          };
          
          // Store in localStorage for candidate page to use
          localStorage.setItem('latestStudentData', JSON.stringify(studentFormData));
          console.log('🔥 Stored student data in localStorage:', studentFormData);
          console.log('🔥 Academic year ID stored:', submitData.academic_year_id);
          
          // Proceed to next page
          router.push("/candidate");
        } else {
          // Log the error for debugging
          console.error('Form submission failed:', result);
          throw new Error('Failed to submit form');
        }
      }
    } catch (error) {
      console.error('Error saving data:', error);
      
      // Set error state for display
      if (error instanceof Error) {
        if (error.message.includes('Unauthorized')) {
          setError('Please login with Google first to submit the form.');
        } else if (error.message.includes('temporarily unavailable')) {
          setError('Service is temporarily unavailable. Please try again in a few moments.');
        } else if (error.message.includes('Failed to fetch')) {
          setError('Network error. Please check your internet connection and try again.');
        } else if (error.message.includes('Database error')) {
          setError('Server error: Database field mapping issue. Please contact support or try again later.');
        } else if (error.message.includes('Validation error')) {
          setError(`Form validation error: ${error.message}`);
        } else {
          setError(`Error: ${error.message}. Check browser console for more details.`);
        }
      } else {
        setError('Terjadi kesalahan saat menyimpan data. Silakan coba lagi.');
      }
    } finally {
      setLoading(prev => ({ ...prev, submitting: false }));
    }
  };

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    
    if (isEditMode) {
      // In edit mode, call the same update logic as handleSaveAndNext
      console.log('🔥 STUDENT - Save button clicked in edit mode');
      await handleSaveAndNext(e);
      return;
    }
    
    try {
      // Save without validation (draft save for create mode)
      console.log('Saving draft:', formData);
      alert('Draft berhasil disimpan!');
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('Terjadi kesalahan saat menyimpan draft');
    }
  };

  const isFormValid = () => {
    // In edit mode, require essential fields
    if (isEditMode) {
      return formData.registeredBy && formData.email && formData.schoolId && formData.levelId;
    }
    // In create mode, require all fields including agreement (but not informationSourceId to avoid foreign key constraint)
    return formData.registeredBy && formData.email && formData.schoolId &&
      formData.levelId && formData.academicYearId && isAgreed;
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
          {isEditMode ? `Edit Student Info - ID: ${editData?.id || searchParams.get('id')}` : (existingStudent ? `Edit Student - ${existingStudent.student_name}` : 'Student Registration')}
        </h1>
      </header>

      {/* Main area with side gutters */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 pt-16">
        <div className="hidden md:block bg-[#F4F6FA]" />

        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6">
            
            {/* Loading State for Edit Mode */}
            {isEditMode && loading.loadingData && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
                  <p className="text-yellow-800 text-sm">Loading existing student data...</p>
                </div>
              </div>
            )}

            {/* Edit Mode Info Box */}
            {isEditMode && !loading.loadingData && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="text-blue-800 text-sm font-medium">Edit Mode - Student ID: {editData?.id || searchParams.get('id')}</p>
                    <p className="text-blue-600 text-sm mt-1">
                      Fill the form with the data you want to update. All fields can be edited and will be saved to the database.
                    </p>
                  </div>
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
                  {isEditMode ? 'Update' : 'Save'}
                </button>

                <button
                  type="button"
                  onClick={handleSaveAndNext}
                  disabled={(!isEditMode && !isFormValid()) || loading.submitting}
                  className={`inline-flex px-6 h-9 items-center justify-center rounded-md text-sm font-medium transition-colors ${((isEditMode || isFormValid()) && !loading.submitting)
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                >
                  {loading.submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      {isEditMode ? 'Updating...' : 'Saving...'}
                    </>
                  ) : (
                    isEditMode ? 'Update Student Info' : 'Save & Next'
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