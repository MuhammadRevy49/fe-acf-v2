"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import ImageUpload from "@/components/ImageUpload";


export default function CandidatePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Define UploadedImage interface locally to match ImageUpload expectations
  interface UploadedImage {
    file: File;
    preview: string;
    name: string;
    size: number;
    formattedSize: string;
  }

  const todayString = useMemo(() => {
    const d = new Date();
    // Format: M/D/YYYY to roughly match screenshot
    return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  }, []);

  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  const [hasAttendedSchool, setHasAttendedSchool] = useState<"yes" | "no">("no");
  const [hasSpecialNeeds, setHasSpecialNeeds] = useState<"yes" | "no">("no");
  const [hasAchievements, setHasAchievements] = useState<"yes" | "no">("no");
  const [achievementFiles, setAchievementFiles] = useState<UploadedImage[]>([]);

  // Check for edit mode and load data
  useEffect(() => {
    const editMode = searchParams.get('edit');
    const section = searchParams.get('section');
    
    if (editMode === 'true') {
      console.log('🔥 Candidate page in EDIT MODE for section:', section);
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
            console.log('✅ Loaded edit data for candidate page:', parsedData);
            
            // Pre-fill form with static data
            if (parsedData.student_gender) {
              // Set gender based on data
            }
            if (parsedData.student_place_of_birth) {
              // Set place of birth
            }
            if (parsedData.student_birth_date) {
              // Set birth date
            }
            if (parsedData.student_status) {
              // Set student status
            }
            if (parsedData.previous_school) {
              setHasAttendedSchool("yes");
            }
            if (parsedData.special_needs) {
              setHasSpecialNeeds("yes");
            }
            if (parsedData.top_awards) {
              setHasAchievements("yes");
            }
            if (parsedData.daily_language) {
              // Set daily language
            }
          } catch (error) {
            console.error('❌ Error parsing edit data:', error);
          }
        }
      }
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
        <Link href="/student" className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" aria-label="Back">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
            <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <h1 className="text-base font-medium text-gray-800">
          {isEditMode ? 'Edit Student Candidate' : 'Student Candidate'}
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
                <p className="text-xs text-blue-600 mt-1">You are editing existing student candidate data from summary page</p>
              </div>
            )}
            <form className="space-y-5">
              <p className="text-sm text-rose-500">* Indicates required question</p>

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

              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Nama Lengkap Calon Siswa</p>
                <input
                  type="text"
                  defaultValue={isEditMode && editData ? editData.fullname || editData.student_name || "rizki septian" : "rizki septian"}
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Gender <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Jenis Kelamin</p>
                <div className="relative mt-2">
                  <select 
                    defaultValue={isEditMode && editData ? editData.student_gender || "Male" : "Male"}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Place of Birth */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Place of Birth <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Tempat Lahir</p>
                <input
                  type="text"
                  defaultValue={isEditMode && editData ? editData.student_place_of_birth || "bandung" : "bandung"}
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {/* Birth Date */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Birth Date <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Tanggal Lahir</p>
                <input
                  type="date"
                  defaultValue={isEditMode && editData ? editData.student_birth_date || "" : ""}
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {/* Student Status */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Student Status <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Status Siswa</p>
                <div className="relative mt-2">
                  <select 
                    defaultValue={isEditMode && editData ? editData.student_status || "New Student" : "New Student"}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    <option value="New Student">New Student</option>
                    <option value="Transfer">Transfer</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Have Attended School */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Have Attended School <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pernah Bersekolah</p>
                <div className="mt-2 flex items-center gap-5 text-sm text-gray-800">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="attended-school"
                      value="no"
                      checked={hasAttendedSchool === "no"}
                      onChange={() => setHasAttendedSchool("no")}
                      className="h-4 w-4 text-blue-600 border-gray-300"
                    />
                    No
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="attended-school"
                      value="yes"
                      checked={hasAttendedSchool === "yes"}
                      onChange={() => setHasAttendedSchool("yes")}
                      className="h-4 w-4 text-blue-600 border-gray-300"
                    />
                    Yes
                  </label>
                </div>
                {hasAttendedSchool === "yes" && (
                  <div className="mt-3">
                    <label className="block text-xs text-gray-600">Previous School Name</label>
                    <p className="text-[11px] text-gray-500 mt-0.5">Nama Sekolah Sebelumnya</p>
                    <input
                      type="text"
                      placeholder="Your Answer"
                      className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>
                )}

                {hasAttendedSchool === "yes" && (
                  <div className="mt-3">
                    <label className="block text-xs text-gray-600">NISN</label>
                    <p className="text-[11px] text-gray-500 mt-0.5">Nomor Induk Sekolah Nasional</p>
                    <input
                      type="text"
                      placeholder="Your Answer"
                      className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>
                )}
              </div>

              {/* Special Needs */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Special Needs <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Kebutuhan Khusus</p>
                <div className="mt-2 flex items-center gap-5 text-sm text-gray-800">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="special-needs"
                      value="no"
                      checked={hasSpecialNeeds === "no"}
                      onChange={() => setHasSpecialNeeds("no")}
                      className="h-4 w-4 text-blue-600 border-gray-300"
                    />
                    No
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="special-needs"
                      value="yes"
                      checked={hasSpecialNeeds === "yes"}
                      onChange={() => setHasSpecialNeeds("yes")}
                      className="h-4 w-4 text-blue-600 border-gray-300"
                    />
                    Yes
                  </label>
                </div>
                {hasSpecialNeeds === "yes" && (
                  <div className="mt-3">
                    <label className="block text-xs text-gray-600">Specials Needs Details</label>
                    <p className="text-[11px] text-gray-500 mt-0.5">Detail Kebutuhan Khusus</p>
                    <input
                      type="text"
                      placeholder="Your Answer"
                      className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>
                )}
              </div>

              {/* Daily Language */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Daily Language <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Bahasa Sehari-hari</p>
                <div className="relative mt-2">
                  <select 
                    defaultValue={isEditMode && editData ? editData.daily_language || "Indonesia" : "Indonesia"}
                    className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    <option value="Indonesia">Indonesia</option>
                    <option value="English">English</option>
                    <option value="Arabic">Arabic</option>
                    <option value="Other">Other</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Have Achievements */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Have Achievements <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Memiliki Prestasi</p>
                <div className="mt-2 flex items-center gap-5 text-sm text-gray-800">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="achievements"
                      value="no"
                      checked={hasAchievements === "no"}
                      onChange={() => setHasAchievements("no")}
                      className="h-4 w-4 text-blue-600 border-gray-300"
                    />
                    No
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="achievements"
                      value="yes"
                      checked={hasAchievements === "yes"}
                      onChange={() => setHasAchievements("yes")}
                      className="h-4 w-4 text-blue-600 border-gray-300"
                    />
                    Yes
                  </label>
                </div>
                {hasAchievements === "yes" && (
                  <div className="mt-3">
                    <label className="block text-xs text-gray-600">Highest Achievements</label>
                    <p className="text-[11px] text-gray-500 mt-0.5">Prestasi Tertinggi</p>
                    <input
                      type="text"
                      placeholder="Your Answer"
                      className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>
                )}

                {hasAchievements === "yes" && (
                  <div className="mt-3">
                    <ImageUpload
                      title="Achievement Documents"
                      subtitle="Dokumen Prestasi"
                      onImageChange={setAchievementFiles}
                      maxImages={3}
                    />
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="pt-1 flex items-center gap-3">
              <Link href={isEditMode ? "/summary" : "/student"} className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" aria-label="Back">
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
                  href={isEditMode ? "/summary" : "/address"}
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