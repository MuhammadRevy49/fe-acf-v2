"use client";

import { useRouter } from "next/navigation";
// import Link from "next/link";
import { useState } from "react";

export default function StudentPage() {
  const router = useRouter();
  const [isAgreed, setIsAgreed] = useState(false);
  const [showError, setShowError] = useState(false);
  const [whatsapp, setWhatsapp] = useState('');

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
    router.push("/candidate");
  };

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    // Save without validation (draft save)
    router.push("/candidate");
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const filteredValue = e.target.value.replace(/[^0-9]/g, '');
    setWhatsapp(filteredValue);
  };

  const handleAgreementChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsAgreed(e.target.checked);
    if (e.target.checked) {
      setShowError(false);
    }
  };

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
        <h1 className="text-base font-medium text-gray-800">Student</h1>
      </header>

      {/* Main area with side gutters */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 pt-16">
        <div className="hidden md:block bg-[#F4F6FA]" />

        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6">
            <p className="text-[13px] text-rose-500 mb-4">* Indicates required question</p>

            <form className="space-y-5">
              {/* Registered By */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Registered By <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Didaftarkan Oleh</p>
                <input
                  type="text"
                  defaultValue="Rizky Septian"
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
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
                  defaultValue="rizky@cnt.id"
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {/* Whatsapp */}
              <div>
                <label className="block text-sm font-medium text-gray-800">Whatsapp</label>
                <p className="text-[11px] text-gray-500 mt-0.5">Handphone with country code</p>
                <input
                  type="tel"
                  placeholder="08xxxxxxxx"
                  value={whatsapp}
                  onChange={handleChange}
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
                  <select className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option value="">Choose</option>
                    <option>Sd Juara Bandung</option>
                    <option>Sd Juara Jakarta</option>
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
                  <select className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option value="">Choose</option>
                    <option>2024/2025</option>
                    <option>2025/2026</option>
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
                  <select className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option value="">Choose</option>
                    <option>Website</option>
                    <option>Instagram</option>
                    <option>Friend/Family</option>
                    <option>Other</option>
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
              <div className="pt-1 flex items-center gap-3">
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
                  onClick={handleSave}
                  className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200"
                >
                  Save
                </button>

                <button
                  type="button"
                  onClick={handleSaveAndNext}
                  className={`inline-flex px-6 h-9 items-center justify-center rounded-md text-sm font-medium transition-colors ${isAgreed
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                >
                  Save & Next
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