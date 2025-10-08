"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { fetchJobsDirect, fetchIncomesDirect, fetchEducationsDirect } from '@/utils/api-config';

interface Job {
  id: string;
  job: string;
}

interface Income {
  id: string;
  income: string;
}

interface Education {
  id: string;
  education: string;
}

export default function ParentsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  // State untuk data guardian
  const [guardianName, setGuardianName] = useState("");
  const [guardianJob, setGuardianJob] = useState("");
  const [guardianEducation, setGuardianEducation] = useState("");
  const [guardianIncome, setGuardianIncome] = useState("");
  const [guardianRelationship, setGuardianRelationship] = useState("Father/Ayah");

  // State untuk data father
  const [fatherName, setFatherName] = useState("");
  const [fatherJob, setFatherJob] = useState("");
  const [fatherEducation, setFatherEducation] = useState("");
  const [fatherIncome, setFatherIncome] = useState("");
  const [fatherStatus, setFatherStatus] = useState("Living");

  // State untuk data mother
  const [motherName, setMotherName] = useState("");
  const [motherJob, setMotherJob] = useState("");
  const [motherEducation, setMotherEducation] = useState("");
  const [motherIncome, setMotherIncome] = useState("");
  const [motherStatus, setMotherStatus] = useState("Living");

  // State untuk data job, income, dan education
  const [jobs, setJobs] = useState<Job[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [educations, setEducations] = useState<Education[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [loadingIncomes, setLoadingIncomes] = useState(false);
  const [loadingEducations, setLoadingEducations] = useState(false);

  const todayString = useMemo(() => {
    const d = new Date();
    return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  }, []);

  // Check for edit mode and load data
  useEffect(() => {
    const editMode = searchParams.get('edit');
    const section = searchParams.get('section');
    
    if (editMode === 'true') {
      console.log('🔥 Parents page in EDIT MODE for section:', section);
      setIsEditMode(true);
      
      // Load edit data from localStorage
      const storedEditData = localStorage.getItem('editStudentData');
      const storedTimestamp = localStorage.getItem('editStudentDataTimestamp');
      
      if (storedEditData && storedTimestamp) {
        const timestamp = parseInt(storedTimestamp);
        const now = Date.now();
        // Use data if it's less than 10 minutes old
        if (now - timestamp < 10 * 60 * 1000) {
          try {
            const parsedData = JSON.parse(storedEditData);
            setEditData(parsedData);
            console.log('✅ Loaded edit data for parents page:', parsedData);
            
            // Pre-fill form with static data
            if (parsedData.guardian_name) {
              setGuardianName(parsedData.guardian_name);
            }
            if (parsedData.guardian_job) {
              setGuardianJob(parsedData.guardian_job);
            }
            if (parsedData.guardian_education) {
              setGuardianEducation(parsedData.guardian_education);
            }
            if (parsedData.guardian_income) {
              setGuardianIncome(parsedData.guardian_income);
            }
            if (parsedData.guardian_relationship) {
              setGuardianRelationship(parsedData.guardian_relationship);
            }
            if (parsedData.father_name) {
              setFatherName(parsedData.father_name);
            }
            if (parsedData.father_job) {
              setFatherJob(parsedData.father_job);
            }
            if (parsedData.father_education) {
              setFatherEducation(parsedData.father_education);
            }
            if (parsedData.father_income) {
              setFatherIncome(parsedData.father_income);
            }
            if (parsedData.father_status) {
              setFatherStatus(parsedData.father_status);
            }
            if (parsedData.mother_name) {
              setMotherName(parsedData.mother_name);
            }
            if (parsedData.mother_job) {
              setMotherJob(parsedData.mother_job);
            }
            if (parsedData.mother_education) {
              setMotherEducation(parsedData.mother_education);
            }
            if (parsedData.mother_income) {
              setMotherIncome(parsedData.mother_income);
            }
            if (parsedData.mother_status) {
              setMotherStatus(parsedData.mother_status);
            }
          } catch (error) {
            console.error('❌ Error parsing edit data:', error);
          }
        }
      }
    }
  }, [searchParams]);

  // Fetch jobs, incomes, and educations on component mount
  useEffect(() => {
    fetchJobs();
    fetchIncomes();
    fetchEducations();
  }, []);

  const fetchJobs = async () => {
    setLoadingJobs(true);
    try {
      const data = await fetchJobsDirect();
      if (data.statusCode === 200 && data.data) {
        setJobs(data.data);
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
    setLoadingJobs(false);
  };

  const fetchIncomes = async () => {
    setLoadingIncomes(true);
    try {
      const data = await fetchIncomesDirect();
      if (data.statusCode === 200 && data.data) {
        setIncomes(data.data);
      }
    } catch (error) {
      console.error('Error fetching incomes:', error);
    }
    setLoadingIncomes(false);
  };

  const fetchEducations = async () => {
    setLoadingEducations(true);
    try {
      const data = await fetchEducationsDirect();
      if (data.statusCode === 200 && data.data) {
        setEducations(data.data);
      }
    } catch (error) {
      console.error('Error fetching educations:', error);
    }
    setLoadingEducations(false);
  };

  // Effect untuk auto-fill data berdasarkan relationship guardian
  useEffect(() => {
    if (guardianRelationship === "Father/Ayah") {
      setFatherName(guardianName);
      setFatherJob(guardianJob);
      setFatherEducation(guardianEducation);
      setFatherIncome(guardianIncome);
    } else if (guardianRelationship === "Mother/Ibu") {
      setMotherName(guardianName);
      setMotherJob(guardianJob);
      setMotherEducation(guardianEducation);
      setMotherIncome(guardianIncome);
    }
  }, [guardianName, guardianJob, guardianEducation, guardianIncome, guardianRelationship]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
        <Link href={isEditMode ? "/summary" : "/candidate"} className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" aria-label="Back">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
            <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <h1 className="text-base font-medium text-gray-800">
          {isEditMode ? 'Edit Parents Data' : 'Parents'}
        </h1>
      </header>

      {/* Main area with side gutters */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 pt-16">
        <div className="hidden md:block bg-[#F4F6FA]" />

        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6">
            {isEditMode && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <div className="flex items-center">
                  <svg className="w-4 h-4 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                  </svg>
                  <span className="text-sm text-blue-800 font-medium">Edit Mode</span>
                </div>
                <p className="text-xs text-blue-600 mt-1">You are editing existing parents data from summary page</p>
              </div>
            )}
            <form className="space-y-5">
              {/* Registration Date */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Registration Date <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Tanggal Daftar</p>
                <div className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900">
                  {todayString}
                </div>
              </div>

              {/* Relationship to Guardian */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Relationship to Guardian <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Hubungan dengan Wali</p>
                <div className="relative mt-2">
                  <select 
                    value={guardianRelationship}
                    onChange={(e) => setGuardianRelationship(e.target.value)}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    <option>Father/Ayah</option>
                    <option>Mother/Ibu</option>
                    <option>Brother/Sister</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Father Section */}
              <div className="mb-6">
                <div className="flex items-center gap-2">
                  <h2 className="mt-2 text-[20px] font-semibold text-gray-900">Father Info</h2>
                  {guardianRelationship === "Father/Ayah" && (
                    <span className="mt-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-md font-medium">
                      Auto-filled from Guardian
                    </span>
                  )}
                </div>
                <div className="mt-2 h-[2px] w-full bg-gray-200" />
              </div>

              {/* Father name */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Father Name <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Nama Ayah</p>
                <input
                  type="text"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  placeholder="Nama ayah"
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {/* Father Job */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Father Job <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pekerjaan Ayah</p>
                <div className="relative mt-2">
                  <select 
                    value={fatherJob}
                    onChange={(e) => setFatherJob(e.target.value)}
                    disabled={loadingJobs}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100"
                  >
                    <option value="">
                      {loadingJobs ? 'Loading jobs...' : 'Choose Job'}
                    </option>
                    {jobs.map((job) => (
                      <option key={job.id} value={job.job}>
                        {job.job}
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

              {/* Father Education */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Father Education <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pendidikan Ayah</p>
                <div className="relative mt-2">
                  <select 
                    value={fatherEducation}
                    onChange={(e) => setFatherEducation(e.target.value)}
                    disabled={loadingEducations}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100"
                  >
                    <option value="">
                      {loadingEducations ? 'Loading educations...' : 'Choose Education'}
                    </option>
                    {educations.map((education) => (
                      <option key={education.id} value={education.education}>
                        {education.education}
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

              {/* Father Income Per Month */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Income Per Month <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pendapatan Per Bulan</p>
                <div className="relative mt-2">
                  <select 
                    value={fatherIncome}
                    onChange={(e) => setFatherIncome(e.target.value)}
                    disabled={loadingIncomes}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100"
                  >
                    <option value="">
                      {loadingIncomes ? 'Loading incomes...' : 'Choose Income'}
                    </option>
                    {incomes.map((income) => (
                      <option key={income.id} value={income.income}>
                        {income.income}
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

              {/* Father Status */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Father Status <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Status Ayah</p>
                <div className="relative mt-2">
                  <select 
                    value={fatherStatus}
                    onChange={(e) => setFatherStatus(e.target.value)}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    <option>Living</option>
                    <option>Deceased</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Mother Section */}
              <div className="mb-6">
                <div className="flex items-center gap-2">
                  <h2 className="mt-2 text-[20px] font-semibold text-gray-900">Mother Info</h2>
                  {guardianRelationship === "Mother/Ibu" && (
                    <span className="mt-2 px-2 py-1 bg-pink-100 text-pink-800 text-xs rounded-md font-medium">
                      Auto-filled from Guardian
                    </span>
                  )}
                </div>
                <div className="mt-2 h-[2px] w-full bg-gray-200" />
              </div>

              {/* Mother name */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Mother Name <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Nama Ibu</p>
                <input
                  type="text"
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  placeholder="Nama ibu"
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {/* Mother Job */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Mother Job <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pekerjaan Ibu</p>
                <div className="relative mt-2">
                  <select 
                    value={motherJob}
                    onChange={(e) => setMotherJob(e.target.value)}
                    disabled={loadingJobs}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100"
                  >
                    <option value="">
                      {loadingJobs ? 'Loading jobs...' : 'Choose Job'}
                    </option>
                    {jobs.map((job) => (
                      <option key={job.id} value={job.job}>
                        {job.job}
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

              {/* Mother Education */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Mother Education <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pendidikan Ibu</p>
                <div className="relative mt-2">
                  <select 
                    value={motherEducation}
                    onChange={(e) => setMotherEducation(e.target.value)}
                    disabled={loadingEducations}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100"
                  >
                    <option value="">
                      {loadingEducations ? 'Loading educations...' : 'Choose Education'}
                    </option>
                    {educations.map((education) => (
                      <option key={education.id} value={education.education}>
                        {education.education}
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

              {/* Mother Income Per Month */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Income Per Month <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pendapatan Per Bulan</p>
                <div className="relative mt-2">
                  <select 
                    value={motherIncome}
                    onChange={(e) => setMotherIncome(e.target.value)}
                    disabled={loadingIncomes}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100"
                  >
                    <option value="">
                      {loadingIncomes ? 'Loading incomes...' : 'Choose Income'}
                    </option>
                    {incomes.map((income) => (
                      <option key={income.id} value={income.income}>
                        {income.income}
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

              {/* Mother Status */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Mother Status <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Status Ibu</p>
                <div className="relative mt-2">
                  <select 
                    value={motherStatus}
                    onChange={(e) => setMotherStatus(e.target.value)}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    <option>Living</option>
                    <option>Deceased</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Guardian Section */}
              <div className="mb-6">
                <p className="text-sm text-rose-500">* Indicates required question</p>
                <h2 className="mt-2 text-[20px] font-semibold text-gray-900">Guardian Info</h2>
                <div className="mt-2 h-[2px] w-full bg-gray-200" />
              </div>

              {/* Guardian name */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Guardian Name <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Nama Wali</p>
                <input
                  type="text"
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  placeholder="Masukkan nama wali"
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {/* Guardian Job */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Guardian Job <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pekerjaan Wali</p>
                <div className="relative mt-2">
                  <select 
                    value={guardianJob}
                    onChange={(e) => setGuardianJob(e.target.value)}
                    disabled={loadingJobs}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100"
                  >
                    <option value="">
                      {loadingJobs ? 'Loading jobs...' : 'Choose Job'}
                    </option>
                    {jobs.map((job) => (
                      <option key={job.id} value={job.job}>
                        {job.job}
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

              {/* Guardian Education */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Guardian Education <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pendidikan Wali</p>
                <div className="relative mt-2">
                  <select 
                    value={guardianEducation}
                    onChange={(e) => setGuardianEducation(e.target.value)}
                    disabled={loadingEducations}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100"
                  >
                    <option value="">
                      {loadingEducations ? 'Loading educations...' : 'Choose Education'}
                    </option>
                    {educations.map((education) => (
                      <option key={education.id} value={education.education}>
                        {education.education}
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

              {/* Guardian Income Per Month */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Income Per Month <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pendapatan Per Bulan</p>
                <div className="relative mt-2">
                  <select 
                    value={guardianIncome}
                    onChange={(e) => setGuardianIncome(e.target.value)}
                    disabled={loadingIncomes}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100"
                  >
                    <option value="">
                      {loadingIncomes ? 'Loading incomes...' : 'Choose Income'}
                    </option>
                    {incomes.map((income) => (
                      <option key={income.id} value={income.income}>
                        {income.income}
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

              {/* Actions */}
              <div className="pt-1 flex items-center gap-3">
                <Link href="/address" className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" aria-label="Back">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                    <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>

                <Link
                  href="/address"
                  className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200"
                >
                  Save
                </Link>

                <Link
                  href={isEditMode ? "/summary" : "/summary"}
                  className="inline-flex px-6 h-9 items-center justify-center rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
                >
                  {isEditMode ? 'Save & Back to Summary' : 'Save & Next'}
                </Link>
              </div>
            </form>
          </div>
        </section>

        <div className="hidden md:block bg-[#F4F6FA]" />
      </main>
    </div>
  );
}