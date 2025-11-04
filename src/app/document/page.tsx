"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Modal from '@/components/Modal';
import { useModal } from '@/hooks/useModal';
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import ImageUpload from "@/components/ImageUpload";
import { getApiUrl, getSsoToken } from '@/utils/api-config';

// Function to get student data from API by ID
const getStudentDataById = async (studentId: string) => {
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
        
        return data.data || data;
        
    } catch (error) {
        console.error('❌ Error getting student data:', error);
        return null;
    }
};

// Function to get document data from API by ID
const getDocumentDataById = async (studentId: string) => {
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
    const { modalState, showSuccess, showError, hideModal } = useModal();

  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  const [isAgreed, setIsAgreed] = useState(false);

  // State for uploaded images
  const [studentPicture, setStudentPicture] = useState<UploadedImage[]>([]);
  const [birthCertificate, setBirthCertificate] = useState<UploadedImage[]>([]);
  const [schoolReport, setSchoolReport] = useState<UploadedImage[]>([]);
  const [familyCard, setFamilyCard] = useState<UploadedImage[]>([]);

  const [familyId, setFamilyId] = useState("");
  const [nik, setNik] = useState("");

  // State for document data from API
  const [documentData, setDocumentData] = useState<any>(null);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});

  // Loading states
  const [loading, setLoading] = useState({
    submitting: false,
    loadingData: false
  });

  // Error state
  const [error, setError] = useState<string | null>(null);

  // Helper function to convert File to base64
  // Supports both raw base64 and data URI format (API accepts both)
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        // Remove data:image/jpeg;base64, prefix to get only raw base64 string
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = reject;
    });
  };

  // Edit mode detection and data loading
  useEffect(() => {
    const edit = searchParams.get('edit');
    const id = searchParams.get('id');
    
    
    if (edit === 'true' && id) {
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
      Object.values(imageUrls).forEach(url => {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [imageUrls]);

  // Function to load document data for edit mode
  const loadDocumentDataForEdit = async (studentId: string) => {
    setLoading(prev => ({ ...prev, loadingData: true }));
    setError(null);
    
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
      
      // Load both student data and document data
      const [studentData, docData] = await Promise.all([
        getStudentDataById(studentId),
        getDocumentDataById(studentId)
      ]);
      
      if (studentData) {
        setEditData(studentData);
        populateFormWithDocumentData(studentData);
      } else {
        setError('Could not load existing data. Please fill the form manually.');
      }

      if (docData) {
        setDocumentData(docData);
        
        // Fetch all document images with JWT token in header
        const documents = docData.documents || {};
        const fieldNames = [
          'student_picture',
          'birth_certificate',
          'family_card',
          'previous_school_report',
          'payment_receipt',
          'current_photo',
          'top_award_attachment'
        ];
        
        const imagePromises = fieldNames
          .filter(fieldName => {
            const doc = documents[fieldName];
            return doc && typeof doc === 'object' && doc.url;
          })
          .map(async (fieldName) => {
            try {
              const doc = documents[fieldName];
              const imgResponse = await fetch(doc.url, {
                headers: {
                  'access-token': accessToken,
                },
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
        setImageUrls(imageMap);
      } else {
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
    
    // Populate text fields
    if (data.family_id) {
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

    const handleSaveAndNext = async (e: React.MouseEvent) => {
      e.preventDefault();

    // Validate form data
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(`Please fix the following errors:\n${validationErrors.join('\n')}`);
      return;
    }

    if (!isEditMode && !isAgreed) {
      showError('Agreement Required', 'Please agree to the Privacy Policy & Terms of Use to continue.');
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
        
        
        if (!studentId) {
          throw new Error('No valid student ID found. Please go back to selection page and try again.');
        }
        
        if (studentId === 'dummy-123') {
          throw new Error('Cannot update dummy data via API. Please go back to selection page and select a real student first.');
        }

        // Prepare data for API update - only send non-empty values
        const updateData: any = {};
        
        // Add family_id and nik to main form data
        const formUpdateData: any = {};
        if (familyId && familyId.trim()) {
          formUpdateData.nkk = familyId.trim();
        }
        if (nik && nik.trim()) {
          formUpdateData.nik = nik.trim();
        }

        // Convert uploaded images to base64 for document API
        if (studentPicture.length > 0) {
          updateData.student_picture = await fileToBase64(studentPicture[0].file);
        }
        if (birthCertificate.length > 0) {
          updateData.birth_certificate = await fileToBase64(birthCertificate[0].file);
        }
        if (schoolReport.length > 0) {
          updateData.previous_school_report = await fileToBase64(schoolReport[0].file);
        }
        if (familyCard.length > 0) {
          updateData.family_card = await fileToBase64(familyCard[0].file);
        }

        // Update form data (family_id and nik) if any
        if (Object.keys(formUpdateData).length > 0) {
          console.log('📝 Updating form data (family_id/nik):', formUpdateData);
          
          const formResponse = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${studentId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'access-token': accessToken
            },
            body: JSON.stringify(formUpdateData),
            mode: 'cors'
          });

          if (!formResponse.ok) {
            const errorText = await formResponse.text();
            console.error('❌ Form update error:', errorText);
            throw new Error(`Failed to update form data: ${formResponse.status}`);
          }

          const formResult = await formResponse.json();
          console.log('✅ Form data updated:', formResult);
        }

        // Update documents if any
        if (Object.keys(updateData).length > 0) {
          console.log('📎 Updating documents via document API:', Object.keys(updateData));

            // Use PUT method for document API to update documents
            const docResponse = await fetch(`${getApiUrl()}/api/eduhub/v1/document?id=${studentId}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'access-token': accessToken
              },
              body: JSON.stringify(updateData),
              mode: 'cors'
            });

            if (!docResponse.ok) {
              const errorText = await docResponse.text();
              console.error('❌ Document API error:', errorText);
              throw new Error(`Failed to update documents: ${docResponse.status}`);
            }

            const docResult = await docResponse.json();
            console.log('✅ Documents updated:', docResult);
          }

          // Check if we have any data to update
          if (Object.keys(formUpdateData).length === 0 && Object.keys(updateData).length === 0) {
            console.warn('⚠️ No data to update - all fields are empty');
            setError('No data to update. Please fill in at least one field or upload a document.');
            return;
          }

          console.log('Document API headers:', {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'access-token': accessToken ? 'Present' : 'Missing'
          });

          // Show success message
          showSuccess('Success', 'Document data updated successfully!');
          
          // Navigate back to summary with timestamp to force refresh
          router.push(`/summary?id=${studentId}&refresh=${Date.now()}`);
          
      } else {
        // In create mode, save data to localStorage and go to summary page
        
        // Save document data to localStorage for summary to read
        const documentData = {
          familyId: familyId.trim(),
          nik: nik.trim(),
          studentPicture: studentPicture.length > 0 ? await fileToBase64(studentPicture[0].file) : null,
          birthCertificate: birthCertificate.length > 0 ? await fileToBase64(birthCertificate[0].file) : null,
          schoolReport: schoolReport.length > 0 ? await fileToBase64(schoolReport[0].file) : null,
          familyCard: familyCard.length > 0 ? await fileToBase64(familyCard[0].file) : null,
        };
        
        localStorage.setItem('documentData', JSON.stringify(documentData));
        
        // Get student ID from sessionStorage (registration flow) or URL params (edit mode)
        const currentId = sessionStorage.getItem('admissionId') || searchParams.get('id') || editData?.id;
        
        console.log('📍 Document page - Student ID:', currentId);
        console.log('📍 From sessionStorage:', sessionStorage.getItem('admissionId'));
        console.log('📍 From URL params:', searchParams.get('id'));
        console.log('📍 From editData:', editData?.id);
        
        if (!currentId) {
          throw new Error('No student ID found. Cannot proceed to summary page.');
        }
        
        // Navigate to summary page
        if (sessionStorage.getItem('registrationInProgress') === 'true') {
            router.push(`/summary?id=${currentId}`);
        } else {
            router.push(`/summary?id=${currentId}`);
        }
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
  };

  // Function to render existing document from ir.attachment or binary field
  const renderExistingDocument = (fieldName: string, title: string, subtitle: string) => {
    if (!documentData || !documentData.documents) {
      return null;
    }

    const documents = documentData.documents;
    const doc = documents[fieldName];
    const blobUrl = imageUrls[fieldName];

    // Check if we have attachment data
    if (doc && typeof doc === 'object' && doc.url) {
      // We have full attachment data from ir.attachment
      return (
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-800 mb-1">{title}</h3>
          <p className="text-[11px] text-gray-500 mb-3">{subtitle}</p>
          <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
            {/* Thumbnail Image */}
            {blobUrl ? (
              <div className="flex items-center justify-center mb-3">
                <img
                  src={blobUrl}
                  alt={title}
                  className="max-w-full max-h-48 object-contain rounded shadow-sm"
                  onError={(e) => {
                    console.error('Error loading image:', title);
                    e.currentTarget.style.display = 'none';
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
            <div className="text-xs text-gray-600 space-y-1 border-t border-gray-200 pt-3">
              <p><strong>Filename:</strong> {doc.filename || doc.name}</p>
              <p><strong>Type:</strong> {doc.mimetype || 'Unknown'}</p>
              <p><strong>Size:</strong> {doc.size ? (doc.size / 1024).toFixed(2) + ' KB' : 'Unknown'}</p>
            </div>
            
            {/* Download Button Only */}
            <div className="mt-3">
              <a
                href={doc.download_url || doc.odoo_url}
                download
                className="block w-full px-4 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700 text-center transition-colors"
              >
                📥 Download
              </a>
            </div>
          </div>
        </div>
      );
    }

    return null;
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
            {isEditMode && documentData && documentData.documents && (
              <div className="mb-8">
                <h2 className="text-lg font-medium text-gray-800 mb-4">Existing Documents</h2>
                
                {renderExistingDocument(
                  "student_picture",
                  "Student Picture",
                  "Foto Siswa"
                )}
                
                {renderExistingDocument(
                  "birth_certificate",
                  "Birth Certificate",
                  "Akta Lahir"
                )}
                
                {renderExistingDocument(
                  "previous_school_report",
                  "Previous School Report",
                  "Ijazah Sekolah Sebelumnya"
                )}
                
                {renderExistingDocument(
                  "family_card",
                  "Family Card",
                  "Kartu Keluarga"
                )}
                
                {renderExistingDocument(
                  "top_award_attachment",
                  "Top Award Attachment",
                  "Lampiran Prestasi Tertinggi"
                )}
                
                {renderExistingDocument(
                  "payment_receipt",
                  "Payment Receipt",
                  "Bukti Pembayaran"
                )}
                
                {renderExistingDocument(
                  "current_photo",
                  "Current Photo",
                  "Foto Terkini"
                )}
                
                {renderExistingDocument(
                  "acceptence_letter",
                  "Acceptance Letter",
                  "Surat Penerimaan"
                )}
                
                {renderExistingDocument(
                  "confirmation_letter",
                  "Confirmation Letter",
                  "Surat Konfirmasi"
                )}
                
                {renderExistingDocument(
                  "letter_of_concent",
                  "Letter of Consent",
                  "Surat Persetujuan"
                )}
                
                {/* Show other documents if any */}
                {documentData.documents.other_documents && documentData.documents.other_documents.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-gray-800 mb-3">Other Documents</h3>
                    <div className="space-y-3">
                      {documentData.documents.other_documents.map((doc: any, index: number) => (
                        <div key={index} className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                          <p className="text-sm font-medium text-gray-800 mb-2">{doc.name || doc.filename}</p>
                          <p className="text-xs text-gray-500 mb-3">{doc.mimetype} • {doc.size ? (doc.size / 1024).toFixed(2) + ' KB' : 'Unknown size'}</p>
                          
                          {/* Download Button Only */}
                          <a
                            href={doc.download_url || doc.url}
                            download
                            className="block w-full px-4 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700 text-center transition-colors"
                          >
                            📥 Download
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Show total attachments info */}
                {documentData.total_attachments > 0 && (
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800">
                      📎 Total {documentData.total_attachments} document(s) found in ir.attachment
                    </p>
                  </div>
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
                  className={`mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 ${!isAgreed ? 'border-red-500' : ''}`}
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
        </>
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

