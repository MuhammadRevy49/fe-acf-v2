"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useRef, Suspense } from "react";
import { usePathname } from "next/navigation";
import { getPreviousPath, getNextPath } from "@/utils/flow";
import FlowBackButton from "@/components/FlowBackButton";
import { getApiUrl, getOrFetchAccessToken } from "@/utils/api-config";
import { useModal } from "@/hooks/useModal";
import Modal from "@/components/Modal";
import StepIndicator, { StepKey } from "@/components/StepIndicator";

// Wrap the main component content in Suspense to handle useSearchParams
function RegistrationFeeContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selectedBank, setSelectedBank] = useState("");
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const { modalState, showSuccess, showError, hideModal } = useModal();
  const [existingPaymentProofUrl, setExistingPaymentProofUrl] = useState<
    string | null
  >(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [registrationData, setRegistrationData] = useState<any>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [paymentMethodId, setPaymentMethodId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasFetchedRef = useRef(false);
  const currentStep: StepKey = 'registfee';

  // Extract studentId dari URL atau sessionStorage
  const studentId = searchParams.get("id") || sessionStorage.getItem("admissionId") || "";
  const isEditMode = searchParams.get('edit') === 'true';

  // Set payment method dari URL params
  useEffect(() => {
    const payment = searchParams.get("payment");
    const method = searchParams.get("method");
    const methodId = searchParams.get("payment_method_id");
    if (payment && method) {
      setSelectedBank(method);
    }
    if (methodId) {
      setPaymentMethodId(methodId);
    }
  }, [searchParams]);

  useEffect(() => {
    if (registrationData) {
      if (!selectedBank && registrationData.payment_method) {
        setSelectedBank(registrationData.payment_method);
      }
      if (!paymentMethodId && registrationData.payment_method_id) {
        setPaymentMethodId(registrationData.payment_method_id.toString());
      }
    }
  }, [registrationData, selectedBank, paymentMethodId]);

  useEffect(() => {
    const fetchPaymentProof = async () => {
      if (!studentId || !registrationData) return;

      try {
        const accessToken = await getOrFetchAccessToken();
        const imageUrl = `${getApiUrl()}/api/eduhub/v1/document/${studentId}/payment_receipt`;

        const response = await fetch(imageUrl, {
          method: "GET",
          headers: {
            "access-token": accessToken,
          },
        });

        if (response.ok && response.status !== 204) {
          const blob = await response.blob();
          const objectUrl = URL.createObjectURL(blob);
          setExistingPaymentProofUrl(objectUrl);
        }
      } catch (error) {}
    };

    fetchPaymentProof();

    // Cleanup: revoke object URL when component unmounts
    return () => {
      if (
        existingPaymentProofUrl &&
        existingPaymentProofUrl.startsWith("blob:")
      ) {
        URL.revokeObjectURL(existingPaymentProofUrl);
      }
    };
  }, [studentId, registrationData]);

  // Fetch registration data - Pattern dari summary page
  useEffect(() => {
    if (!studentId) {
      console.error("No student ID found");
      setDataLoading(false);
      return;
    }

    // Jika data sudah ada dan sudah pernah fetch untuk ID ini, skip
    if (hasFetchedRef.current && registrationData) {
      setDataLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setDataLoading(true);

        const accessToken = await getOrFetchAccessToken();
        const response = await fetch(
          `${getApiUrl()}/api/eduhub/v1/form?id=${encodeURIComponent(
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

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        // Handle response structure dari summary pattern
        if (result.statusCode === 200 && result.data) {
          setRegistrationData(result.data);
          hasFetchedRef.current = true;
        } else if (result.data) {
          // Fallback jika tidak ada statusCode
          setRegistrationData(result.data);
          hasFetchedRef.current = true;
        } else {
          // Direct data tanpa wrapper
          setRegistrationData(result);
          hasFetchedRef.current = true;
        }
      } catch (error) {
        console.error("❌ Error fetching registration data:", error);
      } finally {
        setDataLoading(false);
      }
    };

    fetchData();
  }, [studentId, registrationData]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      showError("Warning", "File size must be less than 5MB");
      return;
    }

    // Check file type
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "application/pdf",
    ];
    if (!allowedTypes.includes(file.type)) {
      showError("Warning", "Please upload only JPG, PNG, or PDF files");
      return;
    }

    // Upload to API using /document PUT endpoint
    try {
      setIsUploading(true);

      // Convert file to base64
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const accessToken = await getOrFetchAccessToken();
      const response = await fetch(
        `${getApiUrl()}/api/eduhub/v1/document?id=${encodeURIComponent(
          studentId
        )}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "access-token": accessToken,
          },
          body: JSON.stringify({
            payment_receipt: base64,
          }),
          mode: "cors",
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || `Upload failed: ${response.status}`
        );
      }

      const result = await response.json();

      // Set file after successful upload
      setUploadedImage(file);

      // Fetch new image as blob for display
      try {
        const imageUrl = `${getApiUrl()}/api/eduhub/v1/document/${studentId}/payment_receipt`;
        const imgResponse = await fetch(imageUrl, {
          method: "GET",
          headers: {
            "access-token": accessToken,
          },
        });

        if (imgResponse.ok) {
          const blob = await imgResponse.blob();
          // Revoke old object URL if exists
          if (
            existingPaymentProofUrl &&
            existingPaymentProofUrl.startsWith("blob:")
          ) {
            URL.revokeObjectURL(existingPaymentProofUrl);
          }
          const objectUrl = URL.createObjectURL(blob);
          setExistingPaymentProofUrl(objectUrl);
        }
      } catch (imgError) {}

      showSuccess("Success", "Payment proof uploaded successfully!");
    } catch (error) {
      showError('Error', `Failed to upload payment proof: ${error instanceof Error ? error.message : "Unknown error"}`);

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveFile = () => {
    setUploadedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleChangePaymentMethod = () => {
    setSelectedBank("");
    setUploadedImage(null);

    // Build URL dengan preserve semua params yang penting
    const params = new URLSearchParams();

    // Preserve student ID
    if (studentId) {
      params.set("id", studentId);
    }

    // Preserve edit mode jika ada
    const editMode = searchParams.get("edit");
    const section = searchParams.get("section");
    if (editMode) params.set("edit", editMode);
    if (section) params.set("section", section);

    const targetUrl = `/bank${
      params.toString() ? "?" + params.toString() : ""
    }`;

    router.push(targetUrl);
  };

  const copyToClipboard = async (text: string) => {
    if (typeof window === "undefined") return;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        // Fallback for older browsers
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        textArea.style.top = "-999999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
    }
  };

  const handleNext = async () => {
    // Validation - check for either existing payment proof or newly uploaded image
    if (
      selectedBank === "Cash Payment at School" &&
      !uploadedImage &&
      !existingPaymentProofUrl
    ) {
      showError("Warning", "Please upload payment proof before proceeding");
      return;
    }

    setIsLoading(true);
    
    try {
      // Save payment_method_id to database before proceeding
      if (paymentMethodId && studentId) {
        try {
          const accessToken = await getOrFetchAccessToken();
          const response = await fetch(
            `${getApiUrl()}/api/eduhub/v1/form?id=${encodeURIComponent(studentId)}`,
            {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'access-token': accessToken
              },
              body: JSON.stringify({
                payment_method_id: parseInt(paymentMethodId)
              }),
              mode: 'cors'
            }
          );

          if (!response.ok) {
            console.error('Failed to save payment method:', response.status);
          }
        } catch (error) {
          console.error('Error saving payment method:', error);
        }
      }

      router.push(`/summary?id=${searchParams.get('id')}`);
      
      //const currentFullPath = `${pathname}${window.location.search}`;
      //const nextPath = getNextPath(currentFullPath);
      
      //if (nextPath) {
        //router.push(nextPath);
      //} else {
        // Fallback ke summary
        //const admissionId = searchParams.get('id') || sessionStorage.getItem('admissionId');
       // router.push(admissionId ? `/summary?id=${admissionId}` : '/summary');
     // }
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackFlow = () => {
    const studentId = searchParams.get("id");
    router.push(`/summary?id=${studentId}`);
  };

  // Show loading saat fetch data dari API
  if (dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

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
        <button
          onClick={() => {
            const admissionId =
              searchParams.get("id") || sessionStorage.getItem("admissionId");
            router.push(
              admissionId ? `/summary?id=${admissionId}` : "/summary"
            );
          }}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors"
          aria-label="Back"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5 text-gray-700"
          >
            <path
              d="M15 18l-6-6 6-6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <h1 className="text-base font-medium text-gray-800">
          Registration Fee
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

      <main className="flex-1 grid grid-cols-1 md:grid-cols-[1fr_minmax(400px,530px)_1fr] pt-16">
        <div className="hidden md:block bg-[#F4F6FA]" />

        {/* Center column */}
        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6 space-y-5">
            {/* Summary list */}
            <div className="bg-white rounded-md border border-gray-200 divide-y divide-gray-200">
              <SummaryLine
                label="Registration Number"
                value={registrationData?.registration_number || "N/A"}
              />
              <SummaryLine
                label="Student Candidate Name"
                value={registrationData?.student_name || "N/A"}
              />
              <SummaryLine
                label="Father's / Guardian's Name"
                value={registrationData?.guardian_name || "N/A"}
              />
              <div className="flex items-center justify-between px-3 py-2 text-sm">
                <span className="text-gray-700">Admission Fee</span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-900">
                    {registrationData?.admission_fee
                      ? `Rp${registrationData.admission_fee.toLocaleString(
                          "id-ID"
                        )}`
                      : "Rp0"}
                  </span>
                  <button
                    type="button"
                    className="text-xs text-blue-600 hover:underline transition-colors"
                    onClick={() =>
                      copyToClipboard(
                        registrationData?.admission_fee?.toString() || "0"
                      )
                    }
                  >
                    copy
                  </button>
                </div>
              </div>
              <SummaryLine
                label="Payment Status"
                valueNode={
                  <span
                    className={
                      registrationData?.payment_status === "complete"
                        ? "text-green-600 font-medium"
                        : "text-rose-500 font-medium"
                    }
                  >
                    {registrationData?.payment_status === "complete"
                      ? "Complete"
                      : "Incomplete"}
                  </span>
                }
              />
            </div>

            {/* Important Information */}
            <div className="rounded-md border border-amber-300 bg-amber-50">
              <div className="px-4 py-2 border-b border-amber-200">
                <p className="text-[13px] font-semibold text-amber-700">
                  Important Information
                </p>
              </div>
              <div className="px-4 py-3 text-[12px] leading-relaxed text-amber-800">
                <p>
                  Applicants are declared valid and will be processed if they
                  have made payment of admission fee. For cash payments through
                  the Administration, service hours are open Monday - Friday
                  08:00 AM - 04:00 PM. For payment by transfer, please transfer
                  to the account number that will be informed on the following
                  page.
                </p>
                <p className="mt-3 font-medium">
                  Registration and psychological test fees:{" "}
                  {registrationData?.admission_fee
                    ? `Rp${registrationData.admission_fee.toLocaleString(
                        "id-ID"
                      )}`
                    : "Rp0"}
                </p>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-sm font-medium text-gray-800">
                Payment Method
              </label>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Metode Pembayaran
              </p>

              {selectedBank ? (
                // Show selected bank
                <div className="mt-2 p-3 border border-gray-300 rounded-md bg-gray-50">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-900 font-medium">
                      {selectedBank}
                    </span>
                    <button
                      onClick={handleChangePaymentMethod}
                      className="text-sm text-blue-600 hover:text-blue-700 hover:underline transition-colors"
                    >
                      Change
                    </button>
                  </div>
                </div>
              ) : (
                // Show choose button
                <div className="relative mt-2">
                  <button
                    onClick={handleChangePaymentMethod}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-500 text-left hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-colors"
                  >
                    Choose payment method
                  </button>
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
              )}
            </div>

            {/* Upload Payment Proof for Cash Payment */}
            {selectedBank === "Cash Payment at School" && (
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-2">
                  Upload Payment Proof
                </label>
                <p className="text-[11px] text-gray-500 mb-3">
                  Upload bukti pembayaran cash ke sekolah (JPG, PNG, PDF max
                  5MB)
                </p>

                {/* Show existing payment proof if available and no new upload */}
                {existingPaymentProofUrl && !uploadedImage ? (
                  <div className="mb-3 border border-gray-300 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-3 py-2 border-b border-gray-200">
                      <p className="text-xs text-gray-600">Payment Proof:</p>
                    </div>
                    <div className="p-3 bg-gray-50">
                      <img
                        src={existingPaymentProofUrl}
                        alt="Payment Proof"
                        className="w-full h-auto max-h-96 object-contain rounded-md bg-white"
                        onError={(e) => {
                          console.error("Failed to load payment proof image");
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  </div>
                ) : !uploadedImage ? (
                  <div
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,application/pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <div className="flex flex-col items-center">
                      <svg
                        className="w-8 h-8 text-gray-400 mb-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                        />
                      </svg>
                      <p className="text-sm text-gray-600 mb-1">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-gray-400">
                        JPG, PNG or PDF (max 5MB)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      disabled={isUploading}
                      className="mt-3 px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isUploading ? "Uploading..." : "Choose File"}
                    </button>
                  </div>
                ) : uploadedImage ? (
                  <div className="border border-gray-300 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          {uploadedImage?.type.startsWith("image/") ? (
                            <svg
                              className="w-5 h-5 text-blue-600"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                                clipRule="evenodd"
                              />
                            </svg>
                          ) : (
                            <svg
                              className="w-5 h-5 text-blue-600"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {uploadedImage?.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {((uploadedImage?.size || 0) / 1024 / 1024).toFixed(
                              2
                            )}{" "}
                            MB
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                          Uploaded
                        </span>
                        <button
                          onClick={handleRemoveFile}
                          className="text-red-600 hover:text-red-700 transition-colors p-1"
                          title="Remove file"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            )}

            {/* Help box */}
            <div className="rounded-md border border-blue-200 bg-blue-50 px-4 py-3">
              <p className="text-[12px] text-gray-800 font-medium mb-1">
                Butuh Bantuan?
              </p>
              <p className="text-[12px] text-gray-600">
                Jika mengalami kendala, hubungi WhatsApp:{" "}
                <Link
                  href="https://wa.me/6283879936397"
                  className="font-medium text-blue-600 hover:text-blue-700 hover:underline transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  083879936397
                </Link>
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <Link 
                  href={isEditMode ? `/other?edit=true&section=other&id=${searchParams.get('id')}` : "/other"}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" 
                  aria-label="Back"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                    <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
              </Link>
              <button
                type="button"
                onClick={handleBackFlow}
                className="inline-flex px-5 h-9 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-800 text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleNext}
                disabled={
                  isLoading ||
                  isUploading ||
                  (selectedBank === "Cash Payment at School" &&
                    !uploadedImage &&
                    !existingPaymentProofUrl)
                }
                className="inline-flex px-5 h-9 items-center justify-center rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading
                  ? "Loading..."
                  : isUploading
                  ? "Uploading..."
                  : "Next"}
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
export default function RegistrationFeePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      }
    >
      <RegistrationFeeContent />
    </Suspense>
  );
}

function SummaryLine({
  label,
  value,
  valueNode,
}: {
  label: string;
  value?: string;
  valueNode?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between px-3 py-2 text-sm">
      <span className="text-gray-700">{label}</span>
      <span className="text-gray-900">{valueNode ?? value}</span>
    </div>
  );
}
