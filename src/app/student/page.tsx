"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from 'next/link';

interface School {
  id: number;
  name: string;
  location: string;
  level: string;
}

interface AcademicYear {
  id: number;
  year: string;
  status: 'active' | 'upcoming' | 'past';
  startDate: string;
  endDate: string;
}

interface InformationSource {
  id: number;
  name: string;
  category: 'digital' | 'social' | 'referral' | 'traditional' | 'other';
  description?: string;
}

interface FormData {
  registeredBy: string;
  email: string;
  whatsapp: string;
  schoolId: string;
  academicYearId: string;
  informationSourceId: string;
  message: string;
}

export default function StudentPage() {
  const router = useRouter();

  // Form states
  const [isAgreed, setIsAgreed] = useState(false);
  const [showError, setShowError] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    registeredBy: 'Rizky Septian',
    email: 'rizky@cnt.id',
    whatsapp: '',
    schoolId: '',
    academicYearId: '',
    informationSourceId: '',
    message: ''
  });

  // Dropdown data states
  const [schools, setSchools] = useState<School[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [informationSources, setInformationSources] = useState<InformationSource[]>([]);

  // Loading states
  const [loading, setLoading] = useState({
    schools: false,
    academicYears: false,
    informationSources: false
  });

  // Fetch data on component mount
  useEffect(() => {
    fetchAllData();
  }, []);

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
      const response = await fetch('/api/schools');
      const data = await response.json();
      if (data.success) {
        setSchools(data.data);
      }
    } catch (error) {
      console.error('Error fetching schools:', error);
    }
    setLoading(prev => ({ ...prev, schools: false }));
  };

  const fetchAcademicYears = async () => {
    setLoading(prev => ({ ...prev, academicYears: true }));
    try {
      const response = await fetch('/api/academic-years');
      const data = await response.json();
      if (data.success) {
        setAcademicYears(data.data);
      }
    } catch (error) {
      console.error('Error fetching academic years:', error);
    }
    setLoading(prev => ({ ...prev, academicYears: false }));
  };

  const fetchInformationSources = async () => {
    setLoading(prev => ({ ...prev, informationSources: true }));
    try {
      const response = await fetch('/api/information-sources');
      const data = await response.json();
      if (data.success) {
        setInformationSources(data.data);
      }
    } catch (error) {
      console.error('Error fetching information sources:', error);
    }
    setLoading(prev => ({ ...prev, informationSources: false }));
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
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

  const handleSaveAndNext = async (e: React.MouseEvent) => {
    e.preventDefault();

    if (!isFormValid()) {
      setShowError(true);
      const firstInvalid = document.querySelector('[data-invalid="true"]') || document.getElementById('agree');
      if (firstInvalid) {
        (firstInvalid as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    try {
      // Simulate API call for save
      console.log('Saving form data:', formData);
      // If successful, proceed to next page
      router.push("/candidate");
    } catch (error) {
      console.error('Error saving data:', error);
      alert('Terjadi kesalahan saat menyimpan data');
    }
  };

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      // Save without validation (draft save)
      console.log('Saving draft:', formData);
      alert('Draft berhasil disimpan!');
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('Terjadi kesalahan saat menyimpan draft');
    }
  };

  const isFormValid = () => {
    return formData.registeredBy && formData.email && formData.schoolId &&
      formData.academicYearId && formData.informationSourceId && isAgreed;
  };

  const areRequiredFieldsFilledExcludingAgreement = () => {
    return Boolean(
      formData.registeredBy &&
      formData.email &&
      formData.schoolId &&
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
                        {school.name}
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
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    <option>Choose</option>
                    <option>level 1</option>
                    <option>level 2</option>
                    <option>level 3</option>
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
                        {year.year} {year.status === 'active' && '(Current)'} {year.status === 'upcoming' && '(Upcoming)'}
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
                    {informationSources.map((source) => (
                      <option key={source.id} value={source.id}>
                        {source.name}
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
                  Save
                </button>

                <button
                  type="button"
                  onClick={handleSaveAndNext}
                  disabled={!isFormValid()}
                  className={`inline-flex px-6 h-9 items-center justify-center rounded-md text-sm font-medium transition-colors ${isFormValid()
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