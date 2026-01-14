"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense, useRef, useCallback } from "react";
import { useModal } from "@/hooks/useModal";
import Modal from "@/components/Modal";
import { useSession } from "next-auth/react";
import {
  fetchSchoolsDirect,
  fetchLevelsDirect,
  fetchAcademicYearsDirect,
  fetchInformationSourcesDirect,
  submitFormDirectSimple,
  getCurrentStudentsFromSSO,
  getApiUrl,
  getSsoToken,
} from "@/utils/api-config";
import FlowBackButton from "@/components/FlowBackButton";
import StepIndicator, { StepKey } from '@/components/StepIndicator';

// Function to get student data from API by ID
const getStudentDataById = async (studentId: string) => {
  try {
    // Get SSO session first
    const sessionResponse = await fetch("/api/auth/me");
    if (!sessionResponse.ok) {
      throw new Error("Failed to get SSO session");
    }

    const sessionData = await sessionResponse.json();
    const userEmail = sessionData.user?.email;

    if (!userEmail) {
      throw new Error("No email found in SSO session");
    }

    // Get auth token
    const authResponse = await fetch(`${getApiUrl()}/api/eduhub/v1/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: userEmail,
        token: getSsoToken(),
      }),
      mode: "cors",
    });

    if (!authResponse.ok) {
      throw new Error(`Auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const accessToken = authData.data?.token || authData.token;

    if (!accessToken) {
      throw new Error("No access token found");
    }

    // Get student data by ID
    const response = await fetch(
      `${getApiUrl()}/api/eduhub/v1/form?id=${encodeURIComponent(studentId)}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "access-token": accessToken,
        },
        mode: "cors",
      }
    );

    if (!response.ok) {
      throw new Error(`API failed: ${response.status}`);
    }

    const data = await response.json();

    return data.data || data;
  } catch (error) {
    console.error("Error getting student data:", error);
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
  studentName: string;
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
  const isEditDataLoadedRef = useRef(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const studentId = searchParams.get("id");
  const { data: session, status } = useSession();
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const { modalState, showSuccess, showError, hideModal } = useModal();
  const currentStep: StepKey = 'registration';

  // Form states
  const [isAgreed, setIsAgreed] = useState(false);
  const [showErrorState, setShowErrorState] = useState(false);
  const [ssoUser, setSsoUser] = useState<{email: string; fullname: string;} | null>(null);
  const [existingStudent, setExistingStudent] = useState<any>(null);

  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false);
  const [editData, setEditData] = useState<any>(null);
  const [isFormPopulated, setIsFormPopulated] = useState(false);
  const hasFetchedDataRef = useRef(false);
  const [formData, setFormData] = useState<FormData>({
    registeredBy: "",
    studentName: "",
    email: "",
    whatsapp: "",
    schoolId: "",
    levelId: "",
    academicYearId: "",
    informationSourceId: "",
    message: "",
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
    loadingData: false,
  });

  // Error state
  const [error, setError] = useState<string | null>(null);

  // Edit mode detection and data loading
  useEffect(() => {
    if (status !== "authenticated") return;
    if (schools.length === 0) return;

    const edit = searchParams.get("edit");
    const id = searchParams.get("id");

    if (edit === "true" && id && !isEditDataLoadedRef.current) {
      setIsEditMode(true);
      loadStudentDataForEdit(id);
    }
  }, [status, schools.length]);

  // Function to load student data for edit mode
  const loadStudentDataForEdit = async (studentId: string) => {
    setLoading((prev) => ({ ...prev, loadingData: true }));
    setError(null);

    try {
      const studentData = await getStudentDataById(studentId);

      if (studentData) {
        setEditData(studentData);
        populateFormWithStudentData(studentData);
      } else {
        setError(
          "Could not load existing data. Please fill the form manually."
        );
      }
    } catch (error) {
      setError("Could not load existing data. Please fill the form manually.");
    } finally {
      setLoading((prev) => ({ ...prev, loadingData: false }));
    }
  };

  // Function to populate form with student data
  const populateFormWithStudentData = (data: any) => {
    setFormData({
      registeredBy: data.fullname || "",
      studentName: data.student_name || "",
      email: data.email || "",
      whatsapp: normalizePhone(data.phone || ""),
      schoolId: data.school_id?.toString() || "",
      levelId: data.level_id?.toString() || "",
      academicYearId: data.academic_year_id?.toString() || "",
      informationSourceId: data.info_id?.toString() || "",
      message: data.message || "",
    });

    if (data.school_id) {
      fetchLevels(data.school_id.toString());
    }

    setIsAgreed(Boolean(data.agree));
    isEditDataLoadedRef.current = true;
  };

  // Load existing student data if studentId is provided
  useEffect(() => {
    if (!studentId || isEditMode) return;
    const loadExistingStudent = async () => {
      if (studentId) {
        
        try {
          const result = await getCurrentStudentsFromSSO();
          if (result.success && result.students) {
            const foundStudent = result.students.find(
              (s: any) => s.id === studentId
            );
            if (foundStudent) {
              
              setExistingStudent(foundStudent);

              const newFormData = {
                registeredBy: foundStudent.fullname || "",
                email: foundStudent.email || session?.user?.email || "",
                whatsapp: normalizePhone(foundStudent.whatsapp || ""),
                schoolId: foundStudent.school_id.toString(),
                levelId: foundStudent.level_id.toString(),
                academicYearId: foundStudent.academic_year_id || "",
                informationSourceId: foundStudent.information_source_id || "",
                message: foundStudent.message || "",
              };

              setFormData((prev) => ({
                ...prev,
                ...newFormData,
              }));
              
              // Mark form as populated
              setIsFormPopulated(true);

              // Fetch levels for the student's school
              if (foundStudent.school_id) {
                fetchLevels(foundStudent.school_id.toString());
              }
            }
          }
        } catch (error) {
          console.error("Error loading existing student:", error);
        }
      }
    };

    loadExistingStudent();
  }, [studentId, isEditMode]);

  useEffect(() => {
    if (
      isEditMode &&
      !isEditDataLoadedRef.current &&
      schools.length > 0 &&
      levels.length > 0
    ) {
      isEditDataLoadedRef.current = true;
    }
  }, [schools, levels, isEditMode]);

  // lindungi level
  useEffect(() => {
    if (
      isEditMode &&
      editData?.level_id &&
      levels.length > 0
    ) {
      setFormData((prev) => ({
        ...prev,
        levelId: editData.level_id.toString(),
      }));
    }
  }, [isEditMode, editData, levels]);

  // Update form data when session becomes available and we have existing student
  useEffect(() => {
    // Only update email if form not yet populated AND email is empty
    if (existingStudent && session?.user && !formData.email && !isFormPopulated) {
      
      setFormData((prev) => ({
        ...prev,
        email: existingStudent.email || session.user.email || "",
      }));
    }
  }, [session, existingStudent, isFormPopulated]);

  // Fetch data on component mount - only once when authenticated
  useEffect(() => {
    if (status === 'authenticated' && !hasFetchedDataRef.current) {
      
      hasFetchedDataRef.current = true;
      fetchAllData();
    }
  }, [status, session]);
  
  const loadSSOUserData = useCallback(async () => {
    try {
      // Use NextAuth session for user data
      if (status === "authenticated" && session?.user) {
        const userEmail = session.user.email || "";
        const userName = session.user.name || "";

        setSsoUser({
          email: userEmail,
          fullname: userName,
        });

        if (!isEditMode && !isFormPopulated) {
          setFormData((prev) => ({
            ...prev,
            registeredBy: prev.registeredBy || userName,
            email: prev.email || userEmail,
          }));
        }
      } else {
        console.warn("No SSO session found");
        setSsoUser(null);
      }
    } catch (error) {
      console.error("Error loading SSO data:", error);
    }
  }, [status, session, isFormPopulated]);

  // Load SSO data - separate effect with proper dependency
  useEffect(() => {
    if (status === 'authenticated' && !isEditMode) {
      loadSSOUserData();
    }
  }, [status, isEditMode]);

  const fetchAllData = async () => {
    await Promise.all([
      fetchSchools(),
      fetchAcademicYears(),
      fetchInformationSources(),
    ]);
  };

  const fetchSchools = async () => {
    setLoading((prev) => ({ ...prev, schools: true }));
    try {
      const data = await fetchSchoolsDirect();

      // Check both statusCode and success for compatibility
      if ((data.statusCode === 200 || data.success) && data.data) {
        const schoolsData = data.data || [];

        setSchools(schoolsData);
      } else {
        console.warn("Direct schools API returned non-success status:", data);
        console.warn("Status code:", data.statusCode);
        console.warn("Success:", data.success);
        console.warn("Data:", data.data);
        setSchools([]);
      }
    } catch (error) {
      console.error("Error fetching schools directly:", error);
      // Set empty array if no data
      setSchools([]);
    }
    setLoading((prev) => ({ ...prev, schools: false }));
  };

  const fetchLevels = async (schoolId: string) => {
    if (!schoolId) {
      setLevels([]);
      return;
    }

    setLoading((prev) => ({ ...prev, levels: true }));
    try {
      const data = await fetchLevelsDirect(schoolId);

      // Check statusCode for levels (uses internal API route)
      if (data.statusCode === 200 && data.data) {
        setLevels(data.data || []);
      } else {
        console.warn("Direct levels API returned non-success status:", data);
        console.warn("Status code:", data.statusCode);
        console.warn("Data:", data.data);
        setLevels([]);
      }
    } catch (error) {
      console.error("Error fetching levels directly:", error);
      // Set empty array if no data
      setLevels([]);
    }
    setLoading((prev) => ({ ...prev, levels: false }));
  };

  const fetchAcademicYears = async () => {
    setLoading((prev) => ({ ...prev, academicYears: true }));
    try {
      const data = await fetchAcademicYearsDirect();

      // Check both statusCode and success for compatibility
      if ((data.statusCode === 200 || data.success) && data.data) {
        const yearsData = data.data || [];

        setAcademicYears(yearsData);
      } else {
        console.warn(
          "Direct academic years API returned non-success status:",
          data
        );
        console.warn("Status code:", data.statusCode);
        console.warn("Success:", data.success);
        console.warn("Data:", data.data);
        setAcademicYears([]);
      }
    } catch (error) {
      console.error("Error fetching academic years directly:", error);
      // Set empty array if no data
      setAcademicYears([]);
    }
    setLoading((prev) => ({ ...prev, academicYears: false }));
  };

  const fetchInformationSources = async () => {
    setLoading((prev) => ({ ...prev, informationSources: true }));
    try {
      const data = await fetchInformationSourcesDirect();

      // Check statusCode for compatibility
      if (data.statusCode === 200 && data.data) {
        const sources = data.data || [];

        setInformationSources(sources);

        // Force re-render check
        setTimeout(() => {}, 100);
      } else {
        console.warn(
          "Direct information sources API returned non-success status:",
          data
        );
        console.warn("Status code:", data.statusCode);
        console.warn("Data:", data.data);
        setInformationSources([]);
      }
    } catch (error) {
      console.error("Error fetching information sources directly:", error);
      // Set empty array if no data
      setInformationSources([]);
    }
    setLoading((prev) => ({ ...prev, informationSources: false }));
  };

  const normalizePhone = (phone: string) => {
    if (phone.startsWith("62")) {
      return "0" + phone.slice(2);
    }
    return phone;
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // If school is changed, fetch levels for that school
    if (field === "schoolId") {
      fetchLevels(value);
      if (
        !isEditMode ||
        (editData && editData.school_id.toString() !== value)
      ) {
        setFormData((prev) => ({
          ...prev,
          levelId: "",
        }));
      }
    }
  };

  const handleWhatsappChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");

    // max 13 digit
    if (value.length > 13) {
      value = value.slice(0, 13);
    }

    // update form data
    handleInputChange("whatsapp", value);

    // min 9 digit validation
    if (value.length > 0 && value.length < 9) {
      setPhoneError("Nomor HP minimal 9 digit");
    } else {
      setPhoneError(null);
    }
  };

  const handleAgreementChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!areRequiredFieldsFilledExcludingAgreement()) {
      setShowErrorState(true);
      const firstInvalid = document.querySelector('[data-invalid="true"]');
      if (firstInvalid) {
        (firstInvalid as HTMLElement).scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      return;
    }
    setIsAgreed(e.target.checked);
    if (e.target.checked) setShowErrorState(false);
  };

  // Validate form data
  const validateForm = () => {
    const errors: string[] = [];

    if (!formData.registeredBy.trim()) errors.push("Registered By is required");
    if (!formData.email.trim()) errors.push("Email is required");
    if (!formData.schoolId) errors.push("School is required");
    if (!formData.levelId) errors.push("Grade Level is required");
    if (!isEditMode) {
      if (!formData.academicYearId) errors.push("Academic Year is required");
      if (!formData.informationSourceId)
        errors.push("Information Source is required");
      if (!isAgreed) errors.push("Agreement is required");
    }

    return errors;
  };

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();

    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(`Please fix the following errors:\n${validationErrors.join("\n")}`);
      return;
    }

    if (!isEditMode && !isFormValid()) {
      setShowErrorState(true);
      return;
    }

    if (formData.whatsapp.length < 9 || formData.whatsapp.length > 13) {
      setPhoneError("Nomor Whatsapp harus 9-13 digit");
      return;
    }

    setLoading((prev) => ({ ...prev, submitting: true }));
    setError(null);

    try {
      // SOURCE OF TRUTH: SCHOOL
      const selectedSchool = schools.find(
        (s) => s.id === formData.schoolId
      );

      const schoolIdNum = parseInt(formData.schoolId);
      const academicYearNum = parseInt(formData.academicYearId);
      const companyId = selectedSchool?.company_id ?? null;

      if (!schoolIdNum || Number.isNaN(schoolIdNum)) {
        throw new Error("School is required.");
      }

      if (!academicYearNum || Number.isNaN(academicYearNum)) {
        throw new Error("Academic Year is required.");
      }

      // CREATE MODE
      if (!isEditMode) {
        const submitData: any = {
          fullname: formData.registeredBy,
          email: formData.email,
          phone: formData.whatsapp || "0000000000",
          school_id: schoolIdNum,
          company_id: companyId,
          level_id: parseInt(formData.levelId),
          grade_id: parseInt(formData.levelId),
          message: formData.message || "No message",
          agree: isAgreed,
          academic_year_id: academicYearNum,
          info_id: parseInt(formData.informationSourceId),
        };

        const result = await submitFormDirectSimple(submitData);

        if (!result?.success) {
          throw new Error("Failed to submit form");
        }

        try {
          const sessionResponse = await fetch("/api/auth/me");
          if (sessionResponse.ok) {
            const sessionData = await sessionResponse.json();
            const userEmail = sessionData.user?.email;

            if (userEmail) {
              const authResponse = await fetch(
                `${getApiUrl()}/api/eduhub/v1/auth`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                  },
                  body: JSON.stringify({
                    email: userEmail,
                    token: getSsoToken(),
                  }),
                }
              );

              if (authResponse.ok) {
                const authData = await authResponse.json();
                const accessToken = authData.data?.token || authData.token;

                if (accessToken) {
                  await fetch(
                    `${getApiUrl()}/api/eduhub/v1/form?id=${result.data.id_admission}`,
                    {
                      method: "PUT",
                      headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                        "access-token": accessToken,
                      },
                      body: JSON.stringify({
                        academic_year_id: academicYearNum,
                      }),
                    }
                  );
                }
              }
            }
          }
        } catch (err) {
          console.error("Failed to update academic_year_id:", err);
        }

        sessionStorage.setItem("admissionId", result.data.id_admission);
        router.push(`/summary?id=${result.data.id_admission}`);
        return;
      }

      // EDIT MODE
      const sessionResponse = await fetch("/api/auth/me");
      if (!sessionResponse.ok) throw new Error("SSO session failed");

      const sessionData = await sessionResponse.json();
      const userEmail = sessionData.user?.email;
      if (!userEmail) throw new Error("SSO email not found");

      const authResponse = await fetch(
        `${getApiUrl()}/api/eduhub/v1/auth`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            email: userEmail,
            token: getSsoToken(),
          }),
        }
      );

      if (!authResponse.ok) throw new Error("Auth failed");

      const authData = await authResponse.json();
      const accessToken = authData.data?.token || authData.token;
      if (!accessToken) throw new Error("Access token missing");

      const currentId = editData?.id || searchParams.get("id");
      if (!currentId) throw new Error("Student ID not found");

      const updateData: any = {
        fullname: formData.registeredBy,
        student_name: formData.studentName,
        email: formData.email,
        phone: formData.whatsapp || "0000000000",
        message: formData.message || "",
        agree: isAgreed,
        level_id: parseInt(formData.levelId),
        school_id: schoolIdNum,
        academic_year_id: academicYearNum,
        info_id: parseInt(formData.informationSourceId) || 1,
      };

      const response = await fetch(
        `${getApiUrl()}/api/eduhub/v1/form?id=${currentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "access-token": accessToken,
          },
          body: JSON.stringify(updateData),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
      }

      router.push(`/summary?id=${currentId}`);
    } catch (err: any) {
      setError(err?.message || "Failed to save data");
    } finally {
      setLoading((prev) => ({ ...prev, submitting: false }));
    }
  };

  const handleSaveAndNext = async (e: React.MouseEvent) => {
    e.preventDefault();

    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(`Please fix the following errors:\n${validationErrors.join("\n")}`);
      return;
    }

    if (!isEditMode && !isFormValid()) {
      setShowErrorState(true);
      return;
    }

    if (formData.whatsapp.length < 9 || formData.whatsapp.length > 13) {
      setPhoneError("Nomor Whatsapp harus 9-13 digit");
      return;
    }

    setLoading((prev) => ({ ...prev, submitting: true }));
    setError(null);

    try {
      // SOURCE OF TRUTH: SCHOOL
      const selectedSchool = schools.find(
        (s) => s.id === formData.schoolId
      );

      const schoolIdNum = parseInt(formData.schoolId);
      const academicYearNum = parseInt(formData.academicYearId);
      const companyId = selectedSchool?.company_id ?? null;

      if (!schoolIdNum || Number.isNaN(schoolIdNum)) {
        throw new Error("School is required.");
      }

      if (!academicYearNum || Number.isNaN(academicYearNum)) {
        throw new Error("Academic Year is required.");
      }

      // CREATE MODE
      if (!isEditMode) {
        const submitData: any = {
          fullname: formData.registeredBy,
          email: formData.email,
          phone: formData.whatsapp || "0000000000",
          school_id: schoolIdNum,
          company_id: companyId,
          level_id: parseInt(formData.levelId),
          grade_id: parseInt(formData.levelId),
          message: formData.message || "No message",
          agree: isAgreed,
          academic_year_id: academicYearNum,
          info_id: parseInt(formData.informationSourceId),
        };

        const result = await submitFormDirectSimple(submitData);

        if (!result?.success) {
          throw new Error("Failed to submit form");
        }

        try {
          const sessionResponse = await fetch("/api/auth/me");
          if (sessionResponse.ok) {
            const sessionData = await sessionResponse.json();
            const userEmail = sessionData.user?.email;

            if (userEmail) {
              const authResponse = await fetch(
                `${getApiUrl()}/api/eduhub/v1/auth`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                  },
                  body: JSON.stringify({
                    email: userEmail,
                    token: getSsoToken(),
                  }),
                }
              );

              if (authResponse.ok) {
                const authData = await authResponse.json();
                const accessToken = authData.data?.token || authData.token;

                if (accessToken) {
                  await fetch(
                    `${getApiUrl()}/api/eduhub/v1/form?id=${result.data.id_admission}`,
                    {
                      method: "PUT",
                      headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                        "access-token": accessToken,
                      },
                      body: JSON.stringify({
                        academic_year_id: academicYearNum,
                      }),
                    }
                  );
                }
              }
            }
          }
        } catch (err) {
          console.error("Failed to update academic_year_id:", err);
        }

        showSuccess('Registration successful!',
          `Registration Number: ${result.data.registration_number}
          Admission ID: ${result.data.id_admission}
          Fee: Rp ${result.data.fee.toLocaleString()}
          `);

        sessionStorage.setItem("admissionId", result.data.id_admission);
        router.push(`/candidate?edit=true&section=candidate&id=${result.data.id_admission}`);
        return;
      }

      // EDIT MODE
      const sessionResponse = await fetch("/api/auth/me");
      if (!sessionResponse.ok) throw new Error("SSO session failed");

      const sessionData = await sessionResponse.json();
      const userEmail = sessionData.user?.email;
      if (!userEmail) throw new Error("SSO email not found");

      const authResponse = await fetch(
        `${getApiUrl()}/api/eduhub/v1/auth`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            email: userEmail,
            token: getSsoToken(),
          }),
        }
      );

      if (!authResponse.ok) throw new Error("Auth failed");

      const authData = await authResponse.json();
      const accessToken = authData.data?.token || authData.token;
      if (!accessToken) throw new Error("Access token missing");

      const currentId = editData?.id || searchParams.get("id");
      if (!currentId) throw new Error("Student ID not found");

      const updateData: any = {
        fullname: formData.registeredBy,
        student_name: formData.studentName,
        email: formData.email,
        phone: formData.whatsapp || "0000000000",
        message: formData.message || "",
        agree: isAgreed,
        level_id: parseInt(formData.levelId),
        school_id: schoolIdNum,
        academic_year_id: academicYearNum,
        info_id: parseInt(formData.informationSourceId) || 1,
      };

      const response = await fetch(
        `${getApiUrl()}/api/eduhub/v1/form?id=${currentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "access-token": accessToken,
          },
          body: JSON.stringify(updateData),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
      }

      router.push(`/candidate?edit=true&section=candidate&id=${currentId}`);
    } catch (err: any) {
      setError(err?.message || "Failed to save data");
    } finally {
      setLoading((prev) => ({ ...prev, submitting: false }));
    }
  };

  const isFormValid = () => {
    // In edit mode, require essential fields
    if (isEditMode) {
      return (
        formData.registeredBy &&
        formData.email &&
        formData.schoolId &&
        formData.levelId
      );
    }
    // In create mode, require all fields including agreement (but not informationSourceId to avoid foreign key constraint)
    return (
      formData.registeredBy &&
      formData.email &&
      formData.schoolId &&
      formData.levelId &&
      formData.academicYearId &&
      isAgreed
    );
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
      <Modal
        isOpen={modalState.isOpen}
        onClose={hideModal}
        title={modalState.title}
        message={modalState.message}
        type={modalState.type}
      />
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
        <FlowBackButton className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" />
        <h1 className="text-base font-medium text-gray-800">
          Student Registration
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
                  <p className="text-yellow-800 text-sm">
                    Loading existing student data...
                  </p>
                </div>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                <div className="flex items-start gap-2">
                  <svg
                    className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div>
                    <p className="text-red-800 text-sm font-medium">
                      Please fix the following errors:
                    </p>
                    <div className="text-red-600 text-sm mt-1">
                      {error.split("\n").map((line, index) => (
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

            <p className="text-[13px] text-rose-500 mb-4">
              * Indicates required question
            </p>

            <form className="space-y-5">
              {/* Registered By */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Registered By <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Didaftarkan Oleh
                </p>
                <input
                  type="text"
                  value={formData.registeredBy}
                  onChange={(e) =>
                    handleInputChange("registeredBy", e.target.value)
                  }
                  data-invalid={
                    showErrorState && !formData.registeredBy ? "true" : "false"
                  }
                  className={`mt-2 w-full rounded-md bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
                    showErrorState && !formData.registeredBy
                      ? "border-red-500 border"
                      : "border border-gray-300"
                  }`}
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
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  data-invalid={showErrorState && !formData.email ? "true" : "false"}
                  className={`mt-2 w-full rounded-md bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
                    showErrorState && !formData.email
                      ? "border-red-500 border"
                      : "border border-gray-300"
                  }`}
                />
              </div>

              {/* Whatsapp */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Whatsapp
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Handphone with country code
                </p>
                <input
                  type="tel"
                  placeholder="08xxxxxxxx"
                  value={formData.whatsapp}
                  onChange={handleWhatsappChange}
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
                {phoneError && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {phoneError}
                    </p>
                  )}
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
                    onChange={(e) =>
                      handleInputChange("schoolId", e.target.value)
                    }
                    disabled={loading.schools}
                    data-invalid={
                      showErrorState && !formData.schoolId ? "true" : "false"
                    }
                    className={`appearance-none w-full rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 ${!formData.schoolId ? 'bg-gray-50' : 'bg-white'} focus:ring-blue-500/50 disabled:bg-gray-100 ${
                      showErrorState && !formData.schoolId
                        ? "border-red-500 border"
                        : "border border-gray-300"
                    }`}
                  >
                    <option value="">
                      {loading.schools ? "Loading schools..." : "Choose School"}
                    </option>
                    {schools.map((school) => (
                      <option key={school.id} value={school.id}>
                        {school.school} - Rp{" "}
                        {school.admission_fee
                          ? school.admission_fee.toLocaleString()
                          : "0"}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-4 w-4"
                    >
                      <path
                        d="M6 9l6 6 6-6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Interested Grade Level{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Kelas yang Dituju
                </p>
                <div className="relative mt-2">
                  <select
                    value={formData.levelId}
                    onChange={(e) =>
                      handleInputChange("levelId", e.target.value)
                    }
                    disabled={
                      loading.levels || (!formData.schoolId && !existingStudent)
                    }
                    data-invalid={
                      showErrorState && !formData.levelId ? "true" : "false"
                    }
                    className={`appearance-none w-full rounded-md ${!formData.levelId ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100 ${
                      showErrorState && !formData.levelId
                        ? "border-red-500 border"
                        : "border border-gray-300"
                    }`}
                  >
                    <option value="">
                      {!formData.schoolId && !existingStudent
                        ? "Please select a school first"
                        : loading.levels
                        ? "Loading levels..."
                        : "Choose Grade Level"}
                    </option>
                    {levels.map((level) => (
                      <option key={level.id} value={String(level.id)}>
                        Grade {level.level}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-4 w-4"
                    >
                      <path
                        d="M6 9l6 6 6-6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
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
                    onChange={(e) =>
                      handleInputChange("academicYearId", e.target.value)
                    }
                    disabled={loading.academicYears}
                    data-invalid={
                      showErrorState && !formData.academicYearId ? "true" : "false"
                    }
                    className={`appearance-none w-full rounded-md ${!formData.academicYearId ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100 ${
                      showErrorState && !formData.academicYearId
                        ? "border-red-500 border"
                        : "border border-gray-300"
                    }`}
                  >
                    <option value="">
                      {loading.academicYears
                        ? "Loading academic years..."
                        : "Choose Academic Year"}
                    </option>
                    {academicYears.map((year) => (
                      <option key={year.id} value={year.id}>
                        {year.academic_year}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-4 w-4"
                    >
                      <path
                        d="M6 9l6 6 6-6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>
              </div>

              {/* How did you know */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  How did you know about this registration info?{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Bagaimana Anda mengetahui informasi pendaftaran ini?
                </p>
                <div className="relative mt-2">
                  <select
                    value={formData.informationSourceId}
                    onChange={(e) =>
                      handleInputChange("informationSourceId", e.target.value)
                    }
                    disabled={loading.informationSources}
                    data-invalid={
                      showErrorState && !formData.informationSourceId
                        ? "true"
                        : "false"
                    }
                    className={`appearance-none w-full rounded-md ${!formData.informationSourceId ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100 ${
                      showErrorState && !formData.informationSourceId
                        ? "border-red-500 border"
                        : "border border-gray-300"
                    }`}
                  >
                    <option value="">
                      {loading.informationSources
                        ? "Loading sources..."
                        : "Choose Information Source"}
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
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-4 w-4"
                    >
                      <path
                        d="M6 9l6 6 6-6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Leave a message */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Leave Us a Message
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Tinggalkan Kami Pesan
                </p>
                <textarea
                  rows={4}
                  placeholder="Your answer"
                  value={formData.message}
                  onChange={(e) => handleInputChange("message", e.target.value)}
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
                    className={`mt-1 h-4 w-4 rounded text-blue-600 focus:ring-blue-500 ${
                      showErrorState && !isAgreed
                        ? "border-red-500"
                        : "border border-gray-300"
                    } ${
                      !areRequiredFieldsFilledExcludingAgreement()
                        ? "cursor-not-allowed opacity-60"
                        : ""
                    }`}
                  />
                  <label htmlFor="agree" className="text-sm text-gray-700">
                    I agree to Sekolah Juara
                    <span className="block text-[11px] text-gray-500">
                      Privacy Policy & Terms of Use
                    </span>
                  </label>
                </div>
                {showErrorState && !isAgreed && (
                  <div className="mt-2 flex items-center gap-2 text-red-600">
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="text-sm">
                      Please agree to the Privacy Policy & Terms of Use to
                      continue.
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="pt-1 flex items-center gap-3">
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
                  disabled={
                    (!isEditMode && !isFormValid()) || loading.submitting
                  }
                  className={`inline-flex px-6 h-9 items-center justify-center rounded-md text-sm font-medium transition-colors ${
                    (isEditMode || isFormValid()) && !loading.submitting
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  {loading.submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      {isEditMode ? "Updating..." : "Saving..."}
                    </>
                  ) : (
                    "Save & Next"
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
