"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import ImageUpload from "@/components/ImageUpload";
import { getApiUrl, getSsoToken } from '@/utils/api-config';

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
        
        // Get student data by ID - using correct endpoint with query parameter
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

// Function to get document data from API by ID
const getDocumentDataById = async (studentId: string) => {
    try {
        console.log('🔥 Getting document data by ID:', studentId);
        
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
        
        // Get document data by ID using the correct endpoint
        const response = await fetch(`${getApiUrl()}/api/eduhub/v1/document?id=${encodeURIComponent(studentId)}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'access-token': accessToken
            },
            mode: 'cors'
        });
        
        if (!response.ok) {
            throw new Error(`Document API failed: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('✅ Got document data from API:', data);
        
        return data.data || data;
        
    } catch (error) {
        console.error('❌ Error getting document data:', error);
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

// Component that uses useSearchParams
function DocumentPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  const [isAgreed, setIsAgreed] = useState(false);
  const [showError, setShowError] = useState(false);

  // State for uploaded images
  const [studentPicture, setStudentPicture] = useState<UploadedImage[]>([]);
  const [birthCertificate, setBirthCertificate] = useState<UploadedImage[]>([]);
  const [schoolReport, setSchoolReport] = useState<UploadedImage[]>([]);
  const [familyCard, setFamilyCard] = useState<UploadedImage[]>([]);

  const [familyId, setFamilyId] = useState("");
  const [nik, setNik] = useState("");

  // State for document data from API
  const [documentData, setDocumentData] = useState<any>(null);

  // Loading states
  const [loading, setLoading] = useState({
    submitting: false,
    loadingData: false
  });

  // Error state
  const [error, setError] = useState<string | null>(null);

  // Edit mode detection and data loading
  useEffect(() => {
    const edit = searchParams.get('edit');
    const id = searchParams.get('id');
    
    console.log('🔥 DOCUMENT - Edit mode detection');
    console.log('🔥 DOCUMENT - edit param:', edit);
    console.log('🔥 DOCUMENT - id param:', id);
    
    if (edit === 'true' && id) {
      setIsEditMode(true);
      setEditData({ id: id });
      console.log('🔥 DOCUMENT - Edit mode detected, student ID:', id);
      
      // Load data from API for edit mode
      loadDocumentDataForEdit(id);
    } else {
      console.log('🔥 DOCUMENT - Not in edit mode or no ID provided');
    }
  }, [searchParams]);

  // Function to load document data for edit mode
  const loadDocumentDataForEdit = async (studentId: string) => {
    setLoading(prev => ({ ...prev, loadingData: true }));
    setError(null);
    
    try {
      // Load both student data and document data
      const [studentData, docData] = await Promise.all([
        getStudentDataById(studentId),
        getDocumentDataById(studentId)
      ]);
      
      if (studentData) {
        console.log('🔥 Loaded student data from API for edit:', studentData);
        console.log('🔥 Student data ID field:', studentData.id);
        console.log('🔥 Student data keys:', Object.keys(studentData));
        setEditData(studentData);
        populateFormWithDocumentData(studentData);
      } else {
        console.log('❌ No student data available from API');
        setError('Could not load existing data. Please fill the form manually.');
      }

      if (docData) {
        console.log('🔥 Loaded document data from API:', docData);
        setDocumentData(docData);
      } else {
        console.log('❌ No document data available from API');
      }
    } catch (error) {
      console.error('❌ Error loading data from API:', error);
      setError('Could not load existing data. Please fill the form manually.');
    } finally {
      setLoading(prev => ({ ...prev, loadingData: false }));
    }
  };

  // Function to populate form with document data
  const populateFormWithDocumentData = (data: any) => {
    console.log('🔥 Populating form with document data:', data);
    console.log('🔥 Available fields in student data:', Object.keys(data));
    console.log('🔥 Family ID from API:', data.family_id);
    console.log('🔥 NIK from API:', data.nik);
    
    // Populate text fields
    if (data.family_id) {
      console.log('🔥 Setting family ID:', data.family_id);
      setFamilyId(data.family_id);
    } else {
      console.log('🔥 No family_id found in API data');
    }
    
    if (data.nik) {
      console.log('🔥 Setting NIK:', data.nik);
      setNik(data.nik);
    } else {
      console.log('🔥 No nik found in API data');
    }
    
    // Note: For images, we would need to convert URLs to UploadedImage objects
    // This is complex as it involves downloading and converting images
    // For now, we'll just populate the text fields
    console.log('🔥 Document data populated (images require special handling)');
    console.log('🔥 Final form state - familyId:', familyId, 'nik:', nik);
  };

  const handleSaveAndNext = async (e: React.MouseEvent) => {
    e.preventDefault();

    console.log('🔥 DOCUMENT - Form submission started');
    console.log('🔥 DOCUMENT - Current form state:', {
      familyId: familyId,
      nik: nik,
      isEditMode: isEditMode,
      isAgreed: isAgreed
    });

    // Validate form data
    const validationErrors = validateForm();
    console.log('🔥 DOCUMENT - Validation errors:', validationErrors);
    if (validationErrors.length > 0) {
      setError(`Please fix the following errors:\n${validationErrors.join('\n')}`);
      return;
    }

    if (!isEditMode && !isAgreed) {
      setShowError(true);
      // Scroll to agreement section
      const agreementElement = document.getElementById('agree');
      if (agreementElement) {
        agreementElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setLoading(prev => ({ ...prev, submitting: true }));
    setError(null);

    try {
      if (isEditMode) {
        // In edit mode, update the data to database and go back to summary
        console.log('🔥 Edit mode - updating document data to database and returning to summary');
        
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

          // Get student ID from editData or URL params as fallback
          const studentId = editData?.id || searchParams.get('id');
          
          console.log('🔥 Getting student ID for API call:');
          console.log('  - editData?.id:', editData?.id);
          console.log('  - searchParams.get("id"):', searchParams.get('id'));
          console.log('  - Final studentId:', studentId);
          
          if (!studentId) {
            throw new Error('No valid student ID found. Please go back to selection page and try again.');
          }
          
          if (studentId === 'dummy-123') {
            throw new Error('Cannot update dummy data via API. Please go back to selection page and select a real student first.');
          }

          // Prepare data for API update - only send non-empty values
          const updateData: any = {};
          if (familyId && familyId.trim()) {
            updateData.family_id = familyId.trim();
          }
          if (nik && nik.trim()) {
            updateData.nik = nik.trim();
          }

          // Check if we have any data to update
          if (Object.keys(updateData).length === 0) {
            console.warn('⚠️ No data to update - all fields are empty');
            setError('No data to update. Please fill in at least one field.');
            return;
          }

          console.log('🔥 Document update data being sent:', updateData);
          console.log('🔥 API URL:', `${getApiUrl()}/api/eduhub/v1/form?id=${studentId}`);
          console.log('🔥 Using studentId as id parameter:', studentId);
          console.log('🔥 Access token available:', !!accessToken);
          console.log('🔥 Request body (JSON):', JSON.stringify(updateData));
          console.log('🔥 Request headers:', {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'access-token': accessToken ? 'Present' : 'Missing'
          });

          // Call update API with query parameter (like other working pages)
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

          console.log('🔥 Update API response status:', response.status);
          console.log('🔥 Update API response headers:', Object.fromEntries(response.headers.entries()));

          if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ Update API error:', errorText);
            console.error('❌ Error details:', {
              status: response.status,
              statusText: response.statusText,
              url: `${getApiUrl()}/api/eduhub/v1/form?id=${studentId}`,
              requestBody: updateData,
              responseText: errorText
            });
            
            // Try to parse error response as JSON
            let errorMessage = `Update API error: ${response.status}`;
            try {
              const errorJson = JSON.parse(errorText);
              if (errorJson.message) {
                errorMessage = errorJson.message;
              } else if (errorJson.error) {
                errorMessage = errorJson.error;
              }
            } catch (e) {
              // If not JSON, use the raw text
              errorMessage = errorText || `Update API error: ${response.status}`;
            }
            
            throw new Error(errorMessage);
          }

          const result = await response.json();
          console.log('✅ Document data updated successfully:', result);
          console.log('🔥 Full API response:', {
            status: response.status,
            statusText: response.statusText,
            data: result
          });

          // Check if the response indicates success
          if (result.statusCode === 200 || result.success || response.status === 200) {
          // Show success message
          alert('Document data updated successfully!');
          
          // Navigate back to summary with timestamp to force refresh
          router.push(`/summary?id=${studentId}&refresh=${Date.now()}`);
          } else {
            console.warn('⚠️ API returned success status but response indicates failure:', result);
            throw new Error(`Update failed: ${result.message || 'Unknown error'}`);
          }
          
        } catch (error) {
          console.error('❌ Error updating document data:', error);
          setError(`Failed to update document data: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      } else {
        // In create mode, save data and go to next page
        console.log('🔥 Create mode - saving document data and going to next page');
        
        // For create mode, we would typically save to localStorage or handle differently
        // For now, just proceed to next page
        router.push("/emergency");
      }
    } catch (error) {
      console.error('❌ Error in document form submission:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setLoading(prev => ({ ...prev, submitting: false }));
    }
  };

  // Validate form data
  const validateForm = () => {
    const errors: string[] = [];
    
    if (!familyId || !familyId.trim()) errors.push('Family ID is required');
    if (!isEditMode && !isAgreed) errors.push('Agreement is required');
    
    return errors;
  };

  const handleAgreementChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsAgreed(e.target.checked);
    if (e.target.checked) {
      setShowError(false);
    }
  };

  // Function to render existing document from base64
  const renderExistingDocument = (base64Data: string, title: string, subtitle: string) => {
    if (!base64Data || base64Data.trim() === '') {
      return null;
    }

    return (
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-800 mb-1">{title}</h3>
        <p className="text-[11px] text-gray-500 mb-3">{subtitle}</p>
        <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
          <div className="flex items-center justify-center">
            <img
              src={`data:image/jpeg;base64,${base64Data}`}
              alt={title}
              className="max-w-full max-h-64 object-contain rounded"
              onError={(e) => {
                console.error('Error loading image:', title);
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
          <p className="text-xs text-gray-600 text-center mt-2">Existing document from database</p>
        </div>
      </div>
    );
  };


  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
                <Link href="/bank" className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" aria-label="Back">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                    <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
        <h1 className="text-base font-medium text-gray-800">
          {isEditMode ? 'Edit Document' : 'Document'}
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
                  <p className="text-yellow-800 text-sm">Loading existing document data...</p>
                </div>
              </div>
            )}

            {/* Edit Mode Info */}
            {isEditMode && !loading.loadingData && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <div className="flex items-center">
                  <svg className="w-4 h-4 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                  </svg>
                  <span className="text-sm text-blue-800 font-medium">Edit Mode</span>
                </div>
                <p className="text-xs text-blue-600 mt-1">You are editing existing document data from summary page</p>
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

            {/* Existing Documents from Database */}
            {isEditMode && documentData && (
              <div className="mb-8">
                <h2 className="text-lg font-medium text-gray-800 mb-4">Existing Documents</h2>
                
                {renderExistingDocument(
                  documentData.base64_student_picture,
                  "Student Picture",
                  "Foto Siswa"
                )}
                
                {renderExistingDocument(
                  documentData.base64_birth_certificate,
                  "Birth Certificate",
                  "Akta Lahir"
                )}
                
                {renderExistingDocument(
                  documentData.base64_previous_school_report,
                  "Previous School Report",
                  "Ijazah Sekolah Sebelumnya"
                )}
                
                {renderExistingDocument(
                  documentData.base64_family_card,
                  "Family Card",
                  "Kartu Keluarga"
                )}
                
                {renderExistingDocument(
                  documentData.base64_top_award_attachment,
                  "Top Award Attachment",
                  "Lampiran Prestasi Tertinggi"
                )}
                
                {renderExistingDocument(
                  documentData.base64_payment_receipt,
                  "Payment Receipt",
                  "Bukti Pembayaran"
                )}
              </div>
            )}

            {/* Upload Student Picture */}
            <ImageUpload
              title="Student Picture"
              subtitle="Foto Siswa"
              onImageChange={setStudentPicture}
              maxImages={1}
            />

            {/* Upload Birth Certificate */}
            <ImageUpload
              title="Birth Certificate"
              subtitle="Akta Lahir"
              onImageChange={setBirthCertificate}
              maxImages={1}
              className="mt-8"
            />

            {/* Upload Previous School Report */}
            <ImageUpload
              title="Previous School Report"
              subtitle="Ijazah Sekolah Sebelumnya"
              onImageChange={setSchoolReport}
              maxImages={1}
              className="mt-8"
            />

            {/* Upload Family Card */}
            <ImageUpload
              title="Family Card"
              subtitle="Kartu Keluarga"
              onImageChange={setFamilyCard}
              maxImages={1}
              className="mt-8"
            />

            {/* Family ID */}
            <div className="mt-8">
              <label className="block text-sm font-medium text-gray-800">
                Family Id <span className="text-rose-500">*</span>
              </label>
              <p className="text-[11px] text-gray-500 mt-0.5">Nomor Induk Keluarga</p>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="Masukkan Family id"
                value={familyId}
                onChange={(e) => setFamilyId(e.target.value.replace(/[^0-9]/g, ''))}
                className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>

            {/* NIK */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-800">NIK</label>
              <p className="text-[11px] text-gray-500 mt-0.5">NIK</p>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="Masukkan NIK"
                value={nik}
                onChange={(e) => setNik(e.target.value.replace(/[^0-9]/g, ''))}
                className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>

            {/* Consent */}
            <div className="mt-8">
              <div className="flex items-start gap-2 pt-5">
                <input
                  id="agree"
                  type="checkbox"
                  checked={isAgreed}
                  onChange={handleAgreementChange}
                  className={`mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 ${showError && !isAgreed ? 'border-red-500' : ''}`}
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
            <div className="mt-8 flex items-center gap-3">
              <Link href="/registration" className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" aria-label="Back">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                  <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>

              <button
                type="button"
                className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200"
              >
                Save
              </button>

              <button
                type="button"
                onClick={handleSaveAndNext}
                disabled={loading.submitting}
                className={`inline-flex px-6 h-9 items-center justify-center rounded-md text-sm font-medium transition-colors ${
                  (!loading.submitting && (isEditMode || isAgreed))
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
                  isEditMode ? 'Update & Back to Summary' : 'Save & Next'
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

