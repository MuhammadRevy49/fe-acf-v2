"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useRef, useState} from "react";

export default function DocumentPage() {
  const router = useRouter();

  const familyCardInputRef = useRef<HTMLInputElement | null>(null);
  const otherDocInputRef = useRef<HTMLInputElement | null>(null);

  const [isAgreed, setIsAgreed] = useState(false);
    const [showError, setShowError] = useState(false);
  
    const handleSaveAndNext = (e: React.MouseEvent) => {
      e.preventDefault();
      
      if (!isAgreed) {
        setShowError(true);
        // Scroll to agreement section
        const agreementElement = document.getElementById('agree');
        if (agreementElement) {
          agreementElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }
  
      // If agreed, proceed to next page
      router.push("/emergency");
    };
  
    // const handleSave = (e: React.MouseEvent) => {
    //   e.preventDefault();
    //   // Save without validation (draft save)
    //   router.push("/candidate");
    // };
  
    const handleAgreementChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setIsAgreed(e.target.checked);
      if (e.target.checked) {
        setShowError(false);
      }
    };

  // const [familyId, setFamilyId] = useState("");
  // const [nik, setNik] = useState("");

  // const maxLen = 16;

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
            <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h1 className="text-base font-medium text-gray-800">Document</h1>
      </header>

      {/* Main area with side gutters */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 pt-16">
        <div className="hidden md:block bg-[#F4F6FA]" />

        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6">
            {/* Upload Family Card */}
            <div className="flex flex-col items-center">
              <div className="mt-3 w-full">
                <p className="text-sm font-medium text-gray-900">Student Picture</p>
                <p className="text-[11px] text-gray-500">Foto Siswa</p>
                <p className="text-[11px] text-rose-500 mt-1">* Maximum upload file size: 1 MB.</p>
              </div>
              <UploadPlaceholder onClick={() => familyCardInputRef.current?.click()} />
              <button
                type="button"
                onClick={() => familyCardInputRef.current?.click()}
                className="mt-3 inline-flex items-center justify-center rounded-full bg-white shadow-sm border border-gray-200 px-5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
              >
                Upload
              </button>
              <input ref={familyCardInputRef} type="file" accept="image/*,.pdf" className="hidden" />


            </div>

            {/* Second upload (e.g., other supporting document) */}
            <div className="mt-8 flex flex-col items-center">
              <div className="mt-3 w-full">
                <p className="text-sm font-medium text-gray-900">Birth Certificate</p>
                <p className="text-[11px] text-gray-500">Akta Lahir</p>
                <p className="text-[11px] text-rose-500 mt-1">* Maximum upload file size: 1 MB.</p>
              </div>
              <UploadPlaceholder onClick={() => otherDocInputRef.current?.click()} />
              <button
                type="button"
                onClick={() => otherDocInputRef.current?.click()}
                className="mt-3 inline-flex items-center justify-center rounded-full bg-white shadow-sm border border-gray-200 px-5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
              >
                Upload
              </button>
              <input ref={otherDocInputRef} type="file" accept="image/*,.pdf" className="hidden" />
            </div>

            {/* Second upload (e.g., other supporting document) */}
            <div className="mt-8 flex flex-col items-center">
              <div className="mt-3 w-full">
                <p className="text-sm font-medium text-gray-900">Previous School Report</p>
                <p className="text-[11px] text-gray-500">Ijazah Sekolah Sebelumnya</p>
                <p className="text-[11px] text-rose-500 mt-1">* Maximum upload file size: 1 MB.</p>
              </div>
              <UploadPlaceholder onClick={() => otherDocInputRef.current?.click()} />
              <button
                type="button"
                onClick={() => otherDocInputRef.current?.click()}
                className="mt-3 inline-flex items-center justify-center rounded-full bg-white shadow-sm border border-gray-200 px-5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
              >
                Upload
              </button>
              <input ref={otherDocInputRef} type="file" accept="image/*,.pdf" className="hidden" />
            </div>


            {/* Second upload (e.g., other supporting document) */}
            <div className="mt-8 flex flex-col items-center">
              <div className="mt-3 w-full">
                <p className="text-sm font-medium text-gray-900">Family Card</p>
                <p className="text-[11px] text-gray-500">Kartu Keluarga</p>
                <p className="text-[11px] text-rose-500 mt-1">* Maximum upload file size: 1 MB.</p>
              </div>
              <UploadPlaceholder onClick={() => otherDocInputRef.current?.click()} />
              <button
                type="button"
                onClick={() => otherDocInputRef.current?.click()}
                className="mt-3 inline-flex items-center justify-center rounded-full bg-white shadow-sm border border-gray-200 px-5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
              >
                Upload
              </button>
              <input ref={otherDocInputRef} type="file" accept="image/*,.pdf" className="hidden" />
            </div>

            {/* Family ID */}
            <div>
              <label className="block text-sm font-medium text-gray-800">
                Family Id <span className="text-rose-500">*</span>
              </label>
              <p className="text-[11px] text-gray-500 mt-0.5">Nomor Induk Keluarga</p>
              <input
                type="text"
                defaultValue="rizki septian"
                className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>

            {/* NIK */}
            <div>
              <label className="block text-sm font-medium text-gray-800 pt-4">
                NIK <span className="text-rose-500">*</span>
              </label>
              <p className="text-[11px] text-gray-500 mt-0.5">Nomor Induk Kependudukan</p>
              <input
                type="text"
                defaultValue="rizki septian"
                className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>

            {/* Consent */}
            <div>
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
            <div className="mt-6 flex items-center gap-3">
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
                  <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <button
                type="button"
                className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200"
              >
                Save
              </button>

              <button
                  type="button"
                  onClick={handleSaveAndNext}
                  className={`inline-flex px-6 h-9 items-center justify-center rounded-md text-sm font-medium transition-colors ${
                    isAgreed 
                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Save & Next
                </button>
            </div>
          </div>
        </section>

        <div className="hidden md:block bg-[#F4F6FA]" />
      </main>
    </div>
  );
}

function UploadPlaceholder({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full max-w-[360px] h-32 md:h-36 rounded-xl border border-gray-300 bg-gray-100 flex items-center justify-center"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="h-12 w-12 text-gray-400"
      >
        <rect x="3" y="5" width="18" height="14" rx="3" ry="3" />
        <circle cx="16" cy="11" r="2.5" />
        <path d="M3 15l4-3 3 2 4-3 7 5" />
        <path d="M12 4v6M9 7h6" />
      </svg>
    </button>
  );
}
