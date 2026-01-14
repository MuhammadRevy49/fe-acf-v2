"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import ImageUpload from "@/components/ImageUpload";
import {getApiUrl, getSsoToken, getOrFetchAccessToken} from "@/utils/api-config";
import FlowBackButton from "@/components/FlowBackButton";
import { fetchAndCacheImage, getImageCache } from "@/utils/image-cache";
import StepIndicator, { StepKey } from "@/components/StepIndicator";

// Function to get student data from API by ID
const getStudentDataById = async (studentId: string) => {
  try {
    // Use cached access token (no need to hit auth again!)
    const accessToken = await getOrFetchAccessToken();

    // Get student data by ID - using correct endpoint with query parameter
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
    console.error("❌ Error getting student data:", error);
    return null;
  }
};

// Function to get document data from API by ID
const getDocumentDataById = async (studentId: string) => {
  try {
    const accessToken = await getOrFetchAccessToken();
    const response = await fetch(
      `${getApiUrl()}/api/eduhub/v1/document?id=${encodeURIComponent(
        studentId
      )}`,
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

    const data = await response.json();
    return data.data || data;
  } catch (error) {
    return null;
  }
};
// Define UploadedImage interface locally
interface UploadedImage {
  file: File;
  preview: string;
  name: string;
  size: number;
  formattedSize: string;
}

// Maximum file size: 2MB
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB in bytes

// Component that uses useSearchParams
function DocumentPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [messError, setMessError] = useState<string | null>(null);
  const [messErrorNik, setMessErrorNik] = useState<string | null>(null);
  const currentStep: StepKey = 'document';

  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  const [isAgreed, setIsAgreed] = useState(false);

  // State for uploaded images
  const [studentPicture, setStudentPicture] = useState<UploadedImage[]>([]);
  const [birthCertificate, setBirthCertificate] = useState<UploadedImage[]>([]);
  const [schoolReport, setSchoolReport] = useState<UploadedImage[]>([]);
  const [familyCard, setFamilyCard] = useState<UploadedImage[]>([]);

  // State for file size errors per field
  const [fileErrors, setFileErrors] = useState<{
    studentPicture?: string;
    birthCertificate?: string;
    schoolReport?: string;
    familyCard?: string;
  }>({});

  const [familyId, setFamilyId] = useState("");
  const [nik, setNik] = useState("");

  // State for document data from API
  const [documentData, setDocumentData] = useState<any>(null);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});

  // Loading states
  const [loading, setLoading] = useState({
    submitting: false,
    loadingData: false,
  });

  // Error state
  const [error, setError] = useState<string | null>(null);

  // Helper function to convert File to base64
  // Supports both raw base64 and data URI format (API accepts both)
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      // Validate file size before processing
      if (file.size > MAX_FILE_SIZE) {
        reject(new Error(`File size exceeds 2MB limit. File size: ${(file.size / 1024 / 1024).toFixed(2)}MB`));
        return;
      }
      
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        // Remove data:image/jpeg;base64, prefix to get only raw base64 string
        const base64String = (reader.result as string).split(",")[1];
        resolve(base64String);
      };
      reader.onerror = reject;
    });
  };

  // Edit mode detection and data loading
  useEffect(() => {
    const edit = searchParams.get("edit");
    const id = searchParams.get("id");

    if (edit === "true" && id) {
      setIsEditMode(true);
      setEditData({ id: id });

      // Load data from API for edit mode

      loadDocumentDataForEdit(id);
    } else {
    }
  }, [searchParams]);

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(imageUrls).forEach((url) => {
        if (url.startsWith("blob:")) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [imageUrls]);

  // Function to load document data for edit mode
  const loadDocumentDataForEdit = async (studentId: string) => {
    setLoading((prev) => ({ ...prev, loadingData: true }));
    setError(null);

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

      // Load both student data and document data
      const [studentData, docData] = await Promise.all([
        getStudentDataById(studentId),
        getDocumentDataById(studentId),
      ]);

      if (studentData) {
        setEditData(studentData);
        populateFormWithDocumentData(studentData);
      } else {
        setError(
          "Could not load existing data. Please fill the form manually."
        );
      }

      if (docData) {
        setDocumentData(docData);

        // Clear cache first to ensure fresh images are loaded
        const cache = await getImageCache();
        const cacheKeys = [
          `${studentId}_student_picture`,
          `${studentId}_birth_certificate`,
          `${studentId}_family_card`,
          `${studentId}_previous_school_report`,
          `${studentId}_payment_receipt`,
          `${studentId}_current_photo`,
          `${studentId}_top_award_attachment`,
        ];
        
        // Clear all cached images for this student
        await Promise.all(cacheKeys.map(key => cache.delete(key).catch(() => {})));

        // Fetch all document images with JWT token using cache
        const documents = docData.documents || {};
        const fieldNames = [
          "student_picture",
          "birth_certificate",
          "family_card",
          "previous_school_report",
          "payment_receipt",
          "current_photo",
          "top_award_attachment",
        ];

        const imagePromises = fieldNames
          .filter((fieldName) => {
            const doc = documents[fieldName];
            return doc && typeof doc === "object" && doc.url;
          })
          .map(async (fieldName) => {
            try {
              const doc = documents[fieldName];
              // Use cache utility with studentId + fieldName as cache key
              const cacheKey = `${studentId}_${fieldName}`;
              
              // Add retry logic for image fetching
              let blobUrl = null;
              let retries = 3;
              
              while (retries > 0 && !blobUrl) {
                try {
                  blobUrl = await fetchAndCacheImage(
                    cacheKey,
                    doc.url,
                    accessToken
                  );
                  if (blobUrl) break;
                } catch (err) {
                  retries--;
                  if (retries > 0) {
                    // Wait a bit before retry
                    await new Promise(resolve => setTimeout(resolve, 500));
                  }
                }
              }

              if (blobUrl) {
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

        setImageUrls(imageMap);
      } else {
      }
    } catch (error) {
      console.error("❌ Error loading data from API:", error);
      setError("Could not load existing data. Please fill the form manually.");
    } finally {
      setLoading((prev) => ({ ...prev, loadingData: false }));
    }
  };

  // Function to populate form with document data
  const populateFormWithDocumentData = (data: any) => {
    // Populate text fields - try both field names
    // API might use 'nkk' (Nomor Kartu Keluarga) or 'family_id'
    if (data.nkk) {
      setFamilyId(data.nkk);
    } else if (data.family_id) {
      setFamilyId(data.family_id);
    } else {
    }

    if (data.nik) {
      setNik(data.nik);
    } else {
    }

    // Note: For images, we would need to convert URLs to UploadedImage objects
    // This is complex as it involves downloading and converting images
    // For now, we'll just populate the text fields
  };

  // Core save function that can be reused
  const saveDocumentData = async (shouldRedirect: boolean = true) => {
    if (!isEditMode) {
      throw new Error("Save without redirect only works in edit mode");
    }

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

    // Get student ID from editData or URL params as fallback
    const studentId = editData?.id || searchParams.get("id");

    if (!studentId) {
      throw new Error(
        "No valid student ID found. Please go back to selection page and try again."
      );
    }

    // Prepare data for API update
    const updateData: any = {};

    // Add family_id and nik to main form data
    const formUpdateData: any = {};
    if (familyId && familyId.trim()) {
      formUpdateData.nkk = familyId.trim();
    }
    if (nik && nik.trim()) {
      formUpdateData.nik = nik.trim();
    }

    try {
      if (studentPicture.length > 0) {
        updateData.student_picture = await fileToBase64(studentPicture[0].file);
      }

      // Always send birth certificate if it exists (new upload)
      if (birthCertificate.length > 0) {
        updateData.birth_certificate = await fileToBase64(
          birthCertificate[0].file
        );
      }

      // Always send school report if it exists (new upload)
      if (schoolReport.length > 0) {
        updateData.previous_school_report = await fileToBase64(
          schoolReport[0].file
        );
      }

      // Always send family card if it exists (new upload)
      if (familyCard.length > 0) {
        updateData.family_card = await fileToBase64(familyCard[0].file);
      }
    } catch (error) {
      throw new Error(
        error instanceof Error 
          ? error.message 
          : "Failed to process file. Please ensure all files are under 2MB."
      );
    }

    // Update form data (family_id and nik) if any
    if (Object.keys(formUpdateData).length > 0) {
      const formResponse = await fetch(
        `${getApiUrl()}/api/eduhub/v1/form?id=${studentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "access-token": accessToken,
          },
          body: JSON.stringify(formUpdateData),
          mode: "cors",
        }
      );

      if (!formResponse.ok) {
        const errorText = await formResponse.text();
        console.error("Form update error:", errorText);
        throw new Error(`Failed to update form data: ${formResponse.status}`);
      }
    }

    // Update documents if any
    if (Object.keys(updateData).length > 0) {
      const docResponse = await fetch(
        `${getApiUrl()}/api/eduhub/v1/document?id=${studentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "access-token": accessToken,
          },
          body: JSON.stringify(updateData),
          mode: "cors",
        }
      );

      if (!docResponse.ok) {
        const errorText = await docResponse.text();
        console.error("Document API error:", errorText);
        throw new Error(`Failed to update documents: ${docResponse.status}`);
      }
    }

    // Check if we have any data to update
    if (
      Object.keys(formUpdateData).length === 0 &&
      Object.keys(updateData).length === 0
    ) {
      console.warn("No data to update - all fields are empty");

      // In edit mode, allow "no changes" - just show info message
      if (isEditMode) {
        if (shouldRedirect) {
          router.push(`/emergency?edit=true&id=${studentId}`);
        }
        return;
      }
    }

    // Invalidate cache for updated images before redirect
    if (shouldRedirect && Object.keys(updateData).length > 0) {
      const cache = await getImageCache();

      // Delete cache for each document field that was updated
      if (updateData.student_picture) {
        await cache.delete(`${studentId}_student_picture`);
      }
      if (updateData.birth_certificate) {
        await cache.delete(`${studentId}_birth_certificate`);
      }
      if (updateData.previous_school_report) {
        await cache.delete(`${studentId}_previous_school_report`);
      }
      if (updateData.family_card) {
        await cache.delete(`${studentId}_family_card`);
      }
    }

    // Redirect if needed
    if (shouldRedirect) {
      router.push(`/emergency?edit=true&id=${studentId}`);
    }
  };

  // Handle save without redirect (stay on current page)
  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();

    const isFamilyIdValid = familyId.length === 16;
    const isNikValid = nik.length === 16;

    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(
        `${validationErrors.join("\n")}`
      );
      return;
    }

    setMessError(isFamilyIdValid ? "" : "Family ID harus terdiri dari 16 digit");
    setMessErrorNik(isNikValid ? "" : "NIK harus terdiri dari 16 digit");
    if (!isFamilyIdValid || !isNikValid) return;

    if (!isEditMode && !isAgreed) {
      setError("Please agree to the Privacy Policy & Terms of Use to continue.");
      const agreementElement = document.getElementById("agree");
      if (agreementElement) {
        agreementElement.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      return;
    }

    setLoading((prev) => ({ ...prev, submitting: true }));
    setError(null);

    try {
        const accessToken = await getOrFetchAccessToken();
        const currentId = sessionStorage.getItem("admissionId");

        if (!currentId) {
          throw new Error(
            "No student ID found. Cannot proceed to summary page."
          );
        }

        // 1. Update family_id and nik via PUT /form
        const formUpdateData: any = {};
        if (familyId && familyId.trim()) {
          formUpdateData.nkk = familyId.trim();
        }
        if (nik && nik.trim()) {
          formUpdateData.nik = nik.trim();
        }

        if (Object.keys(formUpdateData).length > 0) {
          const formResponse = await fetch(
            `${getApiUrl()}/api/eduhub/v1/form?id=${currentId}`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "access-token": accessToken,
              },
              body: JSON.stringify(formUpdateData),
              mode: "cors",
            }
          );

          if (!formResponse.ok) {
            const errorText = await formResponse.text();
            console.error("Form update error:", errorText);
            throw new Error(
              `Failed to update form data: ${formResponse.status}`
            );
          }

        // 2. Submit documents via POST /document
        const documentData: any = {};

        try {
          if (studentPicture.length > 0) {
            documentData.student_picture = await fileToBase64(
              studentPicture[0].file
            );
          }
          if (birthCertificate.length > 0) {
            documentData.birth_certificate = await fileToBase64(
              birthCertificate[0].file
            );
          }
          if (schoolReport.length > 0) {
            documentData.previous_school_report = await fileToBase64(
              schoolReport[0].file
            );
          }
          if (familyCard.length > 0) {
            documentData.family_card = await fileToBase64(familyCard[0].file);
          }
        } catch (error) {
          throw new Error(
            error instanceof Error 
              ? error.message 
              : "Failed to process file. Please ensure all files are under 2MB."
          );
        }

        if (Object.keys(documentData).length > 0) {
          const docResponse = await fetch(
            `${getApiUrl()}/api/eduhub/v1/document?id=${currentId}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "access-token": accessToken,
              },
              body: JSON.stringify(documentData),
              mode: "cors",
            }
          );

          if (!docResponse.ok) {
            const errorText = await docResponse.text();
            console.error("Document POST error:", errorText);
            throw new Error(
              `Failed to submit documents: ${docResponse.status}`
            );
          }
        }

        const existingData = localStorage.getItem("latestStudentData");
        const parsedExisting = existingData ? JSON.parse(existingData) : {};

        const mergedData = {
          ...parsedExisting,
          family_id: familyId.trim(),
          nik: nik.trim(),
          student_picture:
            studentPicture.length > 0
              ? await fileToBase64(studentPicture[0].file)
              : null,
          birth_certificate:
            birthCertificate.length > 0
              ? await fileToBase64(birthCertificate[0].file)
              : null,
          school_report:
            schoolReport.length > 0
              ? await fileToBase64(schoolReport[0].file)
              : null,
          family_card:
            familyCard.length > 0
              ? await fileToBase64(familyCard[0].file)
              : null,
          timestamp: Date.now(),
        };

        localStorage.setItem("latestStudentData", JSON.stringify(mergedData));
        localStorage.setItem(
          "latestStudentDataTimestamp",
          Date.now().toString()
        );
        router.push(`/summary?id=${currentId}`);
      }
    } catch (error) {
      console.error("Error in document form submission:", error);
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setLoading((prev) => ({ ...prev, submitting: false }));
    }
  };

  // Handle save and navigate to next page
  const handleSaveAndNext = async (e: React.MouseEvent) => {
    e.preventDefault();

    const isFamilyIdValid = familyId.length === 16;
    const isNikValid = nik.length === 16;

    // Validate form data
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(
        `${validationErrors.join("\n")}`
      );
      return;
    }

    setMessError(isFamilyIdValid ? "" : "Family ID harus terdiri dari 16 digit");
    setMessErrorNik(isNikValid ? "" : "NIK harus terdiri dari 16 digit");
    if (!isFamilyIdValid || !isNikValid) return;

    if (!isEditMode && !isAgreed) {
      setError("Please agree to the Privacy Policy & Terms of Use to continue.");
      // Scroll to agreement section
      const agreementElement = document.getElementById("agree");
      if (agreementElement) {
        agreementElement.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      return;
    }

    setLoading((prev) => ({ ...prev, submitting: true }));
    setError(null);

    try {
      if (isEditMode) {
        // In edit mode, save and redirect to summary
        await saveDocumentData(true);
      } else {
        const accessToken = await getOrFetchAccessToken();

        // Get student ID from sessionStorage (registration flow)
        const currentId = sessionStorage.getItem("admissionId");

        if (!currentId) {
          throw new Error(
            "No student ID found. Cannot proceed to summary page."
          );
        }

        // 1. Update family_id and nik via PUT /form
        const formUpdateData: any = {};
        if (familyId && familyId.trim()) {
          formUpdateData.nkk = familyId.trim();
        }
        if (nik && nik.trim()) {
          formUpdateData.nik = nik.trim();
        }

        if (Object.keys(formUpdateData).length > 0) {
          const formResponse = await fetch(
            `${getApiUrl()}/api/eduhub/v1/form?id=${currentId}`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "access-token": accessToken,
              },
              body: JSON.stringify(formUpdateData),
              mode: "cors",
            }
          );

          if (!formResponse.ok) {
            const errorText = await formResponse.text();
            console.error("Form update error:", errorText);
            throw new Error(
              `Failed to update form data: ${formResponse.status}`
            );
          }

          const formResult = await formResponse.json();
        }

        // 2. Submit documents via POST /document
        const documentData: any = {};

        try {
          if (studentPicture.length > 0) {
            documentData.student_picture = await fileToBase64(
              studentPicture[0].file
            );
          }
          if (birthCertificate.length > 0) {
            documentData.birth_certificate = await fileToBase64(
              birthCertificate[0].file
            );
          }
          if (schoolReport.length > 0) {
            documentData.previous_school_report = await fileToBase64(
              schoolReport[0].file
            );
          }
          if (familyCard.length > 0) {
            documentData.family_card = await fileToBase64(familyCard[0].file);
          }
        } catch (error) {
          throw new Error(
            error instanceof Error 
              ? error.message 
              : "Failed to process file. Please ensure all files are under 2MB."
          );
        }

        if (Object.keys(documentData).length > 0) {
          const docResponse = await fetch(
            `${getApiUrl()}/api/eduhub/v1/document?id=${currentId}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "access-token": accessToken,
              },
              body: JSON.stringify(documentData),
              mode: "cors",
            }
          );

          if (!docResponse.ok) {
            const errorText = await docResponse.text();
            console.error("Document POST error:", errorText);
            throw new Error(
              `Failed to submit documents: ${docResponse.status}`
            );
          }

          const docResult = await docResponse.json();
        }

        // 3. Merge data to localStorage for summary page
        const existingData = localStorage.getItem("latestStudentData");
        const parsedExisting = existingData ? JSON.parse(existingData) : {};

        const mergedData = {
          ...parsedExisting,
          family_id: familyId.trim(),
          nik: nik.trim(),
          student_picture:
            studentPicture.length > 0
              ? await fileToBase64(studentPicture[0].file)
              : null,
          birth_certificate:
            birthCertificate.length > 0
              ? await fileToBase64(birthCertificate[0].file)
              : null,
          school_report:
            schoolReport.length > 0
              ? await fileToBase64(schoolReport[0].file)
              : null,
          family_card:
            familyCard.length > 0
              ? await fileToBase64(familyCard[0].file)
              : null,
          timestamp: Date.now(),
        };

        localStorage.setItem("latestStudentData", JSON.stringify(mergedData));
        localStorage.setItem(
          "latestStudentDataTimestamp",
          Date.now().toString()
        );

        // Navigate to emergency page in post-registration flow
        router.push(`/emergency?edit=true&id=${currentId}`);
      }
    } catch (error) {
      console.error("Error in document form submission:", error);
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setLoading((prev) => ({ ...prev, submitting: false }));
    }
  };

  // Validate form data
  const validateForm = () => {
    const errors: string[] = [];

    if (!familyId || !familyId.trim()) errors.push("Family ID is required");
    if (!isEditMode && !isAgreed) errors.push("Agreement is required");

    return errors;
  };

  const handleAgreementChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsAgreed(e.target.checked);
  };

  // Function to render document field with conditional display
  const renderDocumentField = (
    fieldName: string,
    title: string,
    subtitle: string,
    uploadedImages: UploadedImage[],
    setUploadedImages: (images: UploadedImage[]) => void
  ) => {
    const documents = documentData?.documents || {};
    const doc = documents[fieldName];
    const blobUrl = imageUrls[fieldName];
    const hasExistingDocument = doc && typeof doc === "object" && doc.url;
    const hasUploadedImage = uploadedImages.length > 0;

    // If has existing document OR newly uploaded image, show preview with Edit and Download buttons
    if (hasExistingDocument || hasUploadedImage) {
      return (
        <div className="mb-8">
          <h3 className="text-sm font-medium text-gray-800 mb-1">{title}</h3>
          <p className="text-[11px] text-gray-500 mb-3">{subtitle}</p>
          <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
            {/* Preview Image - prioritize newly uploaded image */}
            {hasUploadedImage ? (
              <div className="flex items-center justify-center mb-3">
                <div className="relative">
                  <img
                    src={uploadedImages[0].preview}
                    alt={title}
                    className="max-w-full max-h-48 object-contain rounded shadow-sm"
                  />
                  <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded">
                    ✓ New Image Selected
                  </div>
                </div>
              </div>
            ) : blobUrl ? (
              <div className="flex items-center justify-center mb-3">
                <img
                  src={blobUrl}
                  alt={title}
                  className="max-w-full max-h-48 object-contain rounded shadow-sm"
                  onError={(e) => {
                    // Silently hide broken image and show fallback
                    const imgElement = e.currentTarget;
                    const parent = imgElement.parentElement;
                    if (parent) {
                      parent.innerHTML = `
                        <div class="flex items-center justify-center h-48 bg-gray-100 rounded">
                          <div class="text-center text-gray-400">
                            <svg class="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p class="text-xs">Preview unavailable</p>
                          </div>
                        </div>
                      `;
                    }
                  }}
                />
              </div>
            ) : (
              <div className="flex items-center justify-center mb-3 h-48 bg-gray-200 rounded">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600 mx-auto mb-2"></div>
                  <p className="text-xs text-gray-500">Loading image...</p>
                </div>
              </div>
            )}

            {/* Document Info */}
            <div className="text-xs text-gray-600 space-y-1 border-t border-gray-200 pt-3 mb-3">
              {hasUploadedImage ? (
                <>
                  <p>
                    <strong>Filename:</strong> {uploadedImages[0].name}
                  </p>
                  <p>
                    <strong>Type:</strong> {uploadedImages[0].file.type}
                  </p>
                  <p>
                    <strong>Size:</strong> {uploadedImages[0].formattedSize}
                  </p>
                  <p className="text-green-600">
                    <strong>Status:</strong> Ready to save (not yet uploaded)
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>Filename:</strong>{" "}
                    {doc?.filename || doc?.name || "Unknown"}
                  </p>
                  <p>
                    <strong>Type:</strong> {doc?.mimetype || "Unknown"}
                  </p>
                  <p>
                    <strong>Size:</strong>{" "}
                    {doc?.size
                      ? (doc.size / 1024).toFixed(2) + " KB"
                      : "Unknown"}
                  </p>
                </>
              )}
            </div>

            {/* Error Message (if any) */}
            {fileErrors[fieldName as keyof typeof fileErrors] && (
              <div className="mb-3 flex items-start gap-2 p-2 bg-red-50 border border-red-200 rounded">
                <svg className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-xs text-red-600">{fileErrors[fieldName as keyof typeof fileErrors]}</p>
              </div>
            )}

            {/* Edit and Download Buttons */}
            <div className="flex gap-2">
              <label className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 text-center transition-colors cursor-pointer">
                ✏️ Edit
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      // Validate file size (2MB max)
                      if (file.size > MAX_FILE_SIZE) {
                        // Set error message for this specific field
                        setFileErrors(prev => ({
                          ...prev,
                          [fieldName]: `File terlalu besar: ${(file.size / 1024 / 1024).toFixed(2)}MB. Maksimal 2MB.`
                        }));
                        e.target.value = ""; // Reset input
                        return;
                      }
                      
                      // Clear error if file is valid
                      setFileErrors(prev => {
                        const newErrors = { ...prev };
                        delete newErrors[fieldName as keyof typeof newErrors];
                        return newErrors;
                      });
                      
                      const preview = URL.createObjectURL(file);
                      const newImage = {
                        file,
                        preview,
                        name: file.name,
                        size: file.size,
                        formattedSize: `${(file.size / 1024).toFixed(2)} KB`,
                      };

                      setUploadedImages([newImage]);
                    } else {
                      console.warn("⚠️ No file selected");
                    }
                    // Reset input value to allow selecting same file again
                    e.target.value = "";
                  }}
                />
              </label>
              {/* ✅ Only show Download button if doc exists with download URL */}
              {hasExistingDocument && doc && (doc.download_url || doc.odoo_url) && (
                <a
                  href={doc.download_url || doc.odoo_url}
                  download
                  className="flex-1 px-4 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700 text-center transition-colors"
                >
                  📥 Download
                </a>
              )}
            </div>
          </div>
        </div>
      );
    }

    // If no existing document, show upload component
    return (
      <div className="mb-8">
        <ImageUpload
          title={title}
          subtitle={subtitle}
          onImageChange={setUploadedImages}
          maxImages={1}
        />
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
        {/* Top bar */}
        <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
          <FlowBackButton />
          <h1 className="text-base font-medium text-gray-800">
            Document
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
                      Loading existing document data...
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

              {/* Document Fields - only show 4 required documents */}

              {/* Student Picture */}
              {renderDocumentField(
                "student_picture",
                "Student Picture",
                "Foto Siswa",
                studentPicture,
                setStudentPicture
              )}

              {/* Birth Certificate */}
              {renderDocumentField(
                "birth_certificate",
                "Birth Certificate",
                "Akta Lahir",
                birthCertificate,
                setBirthCertificate
              )}

              {/* Previous School Report */}
              {renderDocumentField(
                "previous_school_report",
                "Previous School Report",
                "Ijazah Sekolah Sebelumnya",
                schoolReport,
                setSchoolReport
              )}

              {/* Family Card */}
              {renderDocumentField(
                "family_card",
                "Family Card",
                "Kartu Keluarga",
                familyCard,
                setFamilyCard
              )}

              {/* Family ID */}
              <div className="mt-8">
                <label className="block text-sm font-medium text-gray-800">
                  Family Id <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Nomor Induk Keluarga
                </p>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="Masukkan Family id"
                  value={familyId}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, "");
                    if (value.length <= 16) {
                      setFamilyId(value)
                    }
                  }}
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
                {messError && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {messError}
                  </p>
                )}
              </div>

              {/* NIK */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-800">
                  NIK
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">NIK</p>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="Masukkan NIK"
                  value={nik}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, "");
                    if (value.length <= 16) {
                      setNik(e.target.value.replace(/[^0-9]/g, ""));
                    }
                  }}
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
                {messErrorNik && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {messErrorNik}
                  </p>
                )}
              </div>

              {/* Consent - only show in registration mode */}
              {!isEditMode && (
                <div className="mt-8">
                  <div className="flex items-start gap-2 pt-5">
                    <input
                      id="agree"
                      type="checkbox"
                      checked={isAgreed}
                      onChange={handleAgreementChange}
                      className={`mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 ${
                        !isAgreed ? "border-red-500" : ""
                      }`}
                    />
                    <label htmlFor="agree" className="text-sm text-gray-700">
                      I agree to Sekolah Juara
                      <span className="block text-[11px] text-gray-500">
                        Privacy Policy & Terms of Use
                      </span>
                    </label>
                  </div>
                  {!isAgreed && (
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
              )}

              {/* Actions */}
              <div className="mt-8 flex items-center gap-3">
                <Link 
                href={isEditMode ? `/parents?edit=true&section=parents&id=${editData?.id || searchParams.get('id')}` : "/parents"} 
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" 
                aria-label="Back"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                    <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
                {/* Save button (edit mode only) - saves without redirecting */}
                {isEditMode && (
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={loading.submitting}
                    className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading.submitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-800 mr-2"></div>
                        Saving...
                      </>
                    ) : (
                      "Save"
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSaveAndNext}
                  disabled={loading.submitting || (!isEditMode && !isAgreed)}
                  className="inline-flex px-6 h-9 items-center justify-center rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading.submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    "Save & Next"
                  )}
                </button>
              </div>
            </div>
          </section>

          <div className="hidden md:block bg-[#F4F6FA]" />
        </main>
      </div>
  );
}

// Main component with Suspense wrapper
export default function DocumentPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DocumentPageContent />
    </Suspense>
  );
}
