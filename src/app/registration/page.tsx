"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useRef, Suspense } from "react";

function RegistrationFeePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedMethod, setSelectedMethod] = useState("");
  const [selectedBank, setSelectedBank] = useState("");
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const payment = searchParams.get("payment");
    const method = searchParams.get("method");

    if (payment && method) {
      setSelectedMethod(payment);
      setSelectedBank(method);
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
        <button
          aria-label="Back"
          onClick={() => router.back()}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200"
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

      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 pt-16">
        <div className="hidden md:block bg-[#F4F6FA]" />

        {/* Center column */}
        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6 space-y-5">
            {/* Summary list */}
            <div className="bg-white rounded-md border border-gray-200 divide-y divide-gray-200">
              <SummaryLine label="Registration Number" value="null" />
              <SummaryLine label="Student Candidate Name" value="null" />
              <SummaryLine label="Father's / Guardian's Name" value="null" />
              <div className="flex items-center justify-between px-3 py-2 text-sm">
                <span className="text-gray-700">Admission Fee</span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-900">Rp0</span>
                  <button
                    type="button"
                    className="text-xs text-blue-600 hover:underline"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText("Rp0");
                      } catch {
                        /* noop */
                      }
                    }}
                  >
                    copy
                  </button>
                </div>
              </div>
              <SummaryLine
                label="Payment Status"
                valueNode={<span className="text-rose-500">Incomplete</span>}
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
                  Registration and psychological test fees Rp0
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
                    <span className="text-sm text-gray-900">
                      {selectedBank}
                    </span>
                    <button
                      onClick={() => {
                        setSelectedMethod("");
                        setSelectedBank("");
                        setUploadedImage(null);
                        router.push("/bank");
                      }}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      Change
                    </button>
                  </div>
                </div>
              ) : (
                // Show choose button
                <div className="relative mt-2">
                  <button
                    onClick={() => router.push("/bank")}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 text-left hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    Choose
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

                {!uploadedImage ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          // Check file size (5MB limit)
                          if (file.size > 5 * 1024 * 1024) {
                            alert("File size must be less than 5MB");
                            return;
                          }
                          setUploadedImage(file);
                        }
                      }}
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
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-3 px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
                    >
                      Choose File
                    </button>
                  </div>
                ) : (
                  <div className="border border-gray-300 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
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
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {uploadedImage.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(uploadedImage.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                          Uploaded
                        </span>
                        <button
                          onClick={() => {
                            setUploadedImage(null);
                            if (fileInputRef.current) {
                              fileInputRef.current.value = "";
                            }
                          }}
                          className="text-red-600 hover:text-red-700"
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
                )}
              </div>
            )}

            {/* Help box */}
            <div className="rounded-md border border-blue-200 bg-blue-50 px-4 py-3">
              <p className="text-[12px] text-gray-800 font-medium mb-1">
                Butuh Bantuan ?
              </p>
              <p className="text-[12px] text-gray-600">
                Jika mengalami kendala, hubungi wa
              </p>
              <Link
                href="https://wa.me/6283879936397"
                className="font-medium text-blue-600 text-xs"
              >
                083879936397
              </Link>
              .
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => router.back()}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50"
                aria-label="Back"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4 text-gray-700"
                >
                  <path
                    d="M15 18l-6-6 6-6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => router.back()}
                className="inline-flex px-5 h-9 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-800 text-sm font-medium hover:bg-gray-50"
              >
                Back
              </button>
              <Link
                href="/document"
                className="inline-flex px-5 h-9 items-center justify-center rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                Next
              </Link>
            </div>
          </div>
        </section>

        <div className="hidden md:block bg-[#F4F6FA]" />
      </main>
    </div>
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

export default function RegistrationFeePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          Loading...
        </div>
      }
    >
      <RegistrationFeePageContent />
    </Suspense>
  );
}
