"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SelectionPage() {
  const router = useRouter();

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
        <h1 className="text-base font-medium text-gray-800">Selection Student</h1>
      </header>


      {/* Content area with 3 columns */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 pt-16">
        {/* Left panel */}
        <div className="hidden md:block bg-[#F4F6FA]" />

        {/* Center column */}
        <section className="flex flex-col items-center">
          <div className="w-full max-w-[560px] px-6 md:px-0 mt-8 md:mt-10">
            {/* Student card */}
            <div className="w-full rounded-lg border border-gray-200">
              <div className="flex items-center gap-4 p-4">
                {/* Avatar placeholder */}
                <div className="h-14 w-14 rounded-full border-2 border-gray-300 flex items-center justify-center text-gray-400">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="h-8 w-8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 12a5 5 0 100-10 5 5 0 000 10zM4 20a8 8 0 1116 0v1.5H4V20z"
                    />
                  </svg>
                </div>

                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-gray-800 truncate">
                    Lengkapi data terlebih dahulu
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    Kreativa Global Secondary | Grade 7
                  </p>
                </div>
              </div>
            </div>

            {/* New Student button */}
            <div className="flex justify-center mt-5">
              <Link
                href="/student"
                className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-6 py-2.5 text-[15px] font-medium text-gray-800 hover:bg-gray-50 active:bg-gray-100"
              >
                New Student
              </Link>
            </div>
          </div>
        </section>

        {/* Right panel */}
        <div className="hidden md:block bg-[#F4F6FA]" />
      </main>
    </div>
  );
}
