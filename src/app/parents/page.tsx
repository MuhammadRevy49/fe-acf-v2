"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import Link from "next/link";


export default function ParentsPage() {
  const router = useRouter();

  const todayString = useMemo(() => {
    const d = new Date();
    // Format: M/D/YYYY to roughly match screenshot
    return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  }, []);

  const [hasAttendedSchool, setHasAttendedSchool] = useState<"yes" | "no">("no");
  const [hasSpecialNeeds, setHasSpecialNeeds] = useState<"yes" | "no">("no");
  const [hasAchievements, setHasAchievements] = useState<"yes" | "no">("no");

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top bar */}
      <header className="flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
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
        <h1 className="text-base font-medium text-gray-800 ">Student Candidate</h1>
      </header>

      {/* Main area with side gutters */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3">
        <div className="hidden md:block bg-[#F4F6FA]" />

        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6">
            {/* Section title */}
            <div className="mb-6">
              <p className="text-sm text-rose-500">* Indicates required question</p>
              <h2 className="mt-2 text-[20px] font-semibold text-gray-900">Guardian Info</h2>
              <div className="mt-2 h-[2px] w-full bg-gray-200" />
            </div>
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

              {/* Guardiant name */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                  Guardian Name <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Nama Wali</p>
                <input
                  type="text"
                  defaultValue="rizki septian"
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
                  <select className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option>PNS</option>
                    <option>TNI</option>
                    <option>Pensiunan</option>
                    <option>Lainnya</option>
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
                  <select className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option>SD</option>
                    <option>SMP</option>
                    <option>SMA</option>
                    <option>S1</option>
                    <option>S2</option>
                    <option>S3</option>
                    <option>Lainnya</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Income Per Month */} 
              <div>
                <label className="block text-sm font-medium text-gray-800">
                 Income Per Month <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pendapatan Per Bulan</p>
                <div className="relative mt-2">
                  <select className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option>Rp. 0 - Rp. 1.000.000</option>
                    <option>Rp. 1.000.000 - Rp. 2.000.000</option>
                    <option>Rp. 2.000.000 - Rp. 3.000.000</option>
                    <option>Rp. 3.000.000 - Rp. 4.000.000</option>
                    <option>Rp. 4.000.000 - Rp. 5.000.000</option>
                    <option>Rp. 5.000.000 - Rp. 6.000.000</option>
                    <option>Rp. 6.000.000 - Rp. 7.000.000</option>
                    <option>Lainnya</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Relationship to Guardian * */} 
              <div>
                <label className="block text-sm font-medium text-gray-800">
                Relationship to Guardian * <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Hubungan dengan Wali</p>
                <div className="relative mt-2">
                  <select className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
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


              {/* Father */}

              {/* Section title */}
            <div className="mb-6">
              {/* <p className="text-sm text-rose-500">* Indicates required question</p> */}
              <h2 className="mt-2 text-[20px] font-semibold text-gray-900">Father Info</h2>
              <div className="mt-2 h-[2px] w-full bg-gray-200" />
            </div>
            {/* <form className="space-y-5"></form> */}

              {/* Father name */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                Father Name <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Nama Ayah</p>
                <input
                  type="text"
                  defaultValue="rizki septian"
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
                  <select className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option>PNS</option>
                    <option>TNI</option>
                    <option>Pensiunan</option>
                    <option>Lainnya</option>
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
                <p className="text-[11px] text-gray-500 mt-0.5">Pendidikan Father</p>
                <div className="relative mt-2">
                  <select className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option>SD</option>
                    <option>SMP</option>
                    <option>SMA</option>
                    <option>S1</option>
                    <option>S2</option>
                    <option>S3</option>
                    <option>Lainnya</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Income Per Month */} 
              <div>
                <label className="block text-sm font-medium text-gray-800">
                 Income Per Month <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pendapatan Per Bulan</p>
                <div className="relative mt-2">
                  <select className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option>Rp. 0 - Rp. 1.000.000</option>
                    <option>Rp. 1.000.000 - Rp. 2.000.000</option>
                    <option>Rp. 2.000.000 - Rp. 3.000.000</option>
                    <option>Rp. 3.000.000 - Rp. 4.000.000</option>
                    <option>Rp. 4.000.000 - Rp. 5.000.000</option>
                    <option>Rp. 5.000.000 - Rp. 6.000.000</option>
                    <option>Rp. 6.000.000 - Rp. 7.000.000</option>
                    <option>Lainnya</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Father Status * */} 
              <div>
                <label className="block text-sm font-medium text-gray-800">
                Father Status <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Status Ayah</p>
                <div className="relative mt-2">
                  <select className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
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

              {/* mother */}

              {/* Section title */}
            <div className="mb-6">
              {/* <p className="text-sm text-rose-500">* Indicates required question</p> */}
              <h2 className="mt-2 text-[20px] font-semibold text-gray-900">Mother Info</h2>
              <div className="mt-2 h-[2px] w-full bg-gray-200" />
            </div>
            {/* <form className="space-y-5"></form> */}

              {/* Mother name */}
              <div>
                <label className="block text-sm font-medium text-gray-800">
                Mother Name <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Nama Ibu</p>
                <input
                  type="text"
                  defaultValue="rizki septian"
                  className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              {/* Mother Job */} 
              <div>
                <label className="block text-sm font-medium text-gray-800">
                Mother Job <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pekerjaan Mother</p>
                <div className="relative mt-2">
                  <select className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option>PNS</option>
                    <option>TNI</option>
                    <option>Pensiunan</option>
                    <option>Lainnya</option>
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
                <p className="text-[11px] text-gray-500 mt-0.5">Pendidikan Mother</p>
                <div className="relative mt-2">
                  <select className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option>SD</option>
                    <option>SMP</option>
                    <option>SMA</option>
                    <option>S1</option>
                    <option>S2</option>
                    <option>S3</option>
                    <option>Lainnya</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Income Per Month */} 
              <div>
                <label className="block text-sm font-medium text-gray-800">
                 Income Per Month <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Pendapatan Per Bulan</p>
                <div className="relative mt-2">
                  <select className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option>Rp. 0 - Rp. 1.000.000</option>
                    <option>Rp. 1.000.000 - Rp. 2.000.000</option>
                    <option>Rp. 2.000.000 - Rp. 3.000.000</option>
                    <option>Rp. 3.000.000 - Rp. 4.000.000</option>
                    <option>Rp. 4.000.000 - Rp. 5.000.000</option>
                    <option>Rp. 5.000.000 - Rp. 6.000.000</option>
                    <option>Rp. 6.000.000 - Rp. 7.000.000</option>
                    <option>Lainnya</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Relationship to Mother * */} 
              <div>
                <label className="block text-sm font-medium text-gray-800">
                Mother Status <span className="text-rose-500">*</span>
                </label>
                <p className="text-[11px] text-gray-500 mt-0.5">Status Ibu</p>
                <div className="relative mt-2">
                  <select className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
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

                <Link
                  href="/address"
                  className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200"
                >
                  Save
                </Link>

                <Link
                  href="/summary"
                  className="inline-flex px-6 h-9 items-center justify-center rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
                >
                  Save & Next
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
