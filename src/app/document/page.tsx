"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useRef, useState } from "react";
import ImageUpload from "@/components/ImageUpload";
// Define UploadedImage interface locally
interface UploadedImage {
  file: File;
  preview: string;
  name: string;
  size: number;
  formattedSize: string;
}

export default function DocumentPage() {
  const router = useRouter();


  const [isAgreed, setIsAgreed] = useState(false);
  const [showError, setShowError] = useState(false);

  // State for uploaded images
  const [studentPicture, setStudentPicture] = useState<UploadedImage[]>([]);
  const [birthCertificate, setBirthCertificate] = useState<UploadedImage[]>([]);
  const [schoolReport, setSchoolReport] = useState<UploadedImage[]>([]);
  const [familyCard, setFamilyCard] = useState<UploadedImage[]>([]);

  const [familyId, setFamilyId] = useState("");
  const [nik, setNik] = useState("");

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
                <Link href="/bank" className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" aria-label="Back">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                    <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
        <h1 className="text-base font-medium text-gray-800">Document</h1>
      </header>

      {/* Main area with side gutters */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 pt-16">
        <div className="hidden md:block bg-[#F4F6FA]" />

        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6">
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
            <div>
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
            <div>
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
                className={`inline-flex px-6 h-9 items-center justify-center rounded-md text-sm font-medium transition-colors ${isAgreed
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

