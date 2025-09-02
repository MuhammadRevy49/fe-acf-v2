"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SelectionPage() {
  const router = useRouter();

  const students = [
    {
      name: "Lengkapi data terlebih dahulu",
      school: "Kreativa Global Secondary | Grade 7",
      hasAvatar: false
    },
    {
      name: "rizki septian",
      school: "Kreativa Global Kindergarten | Kindergarten 1",
      hasAvatar: true,
      logo: "🛡️" // Shield logo placeholder
    },
    {
      name: "rizki testing",
      school: "Kreativa Global Junior College | Grade 10",
      hasAvatar: false
    }
  ];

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
          <div className="w-sm max-w-[560px] px-6 md:px-0 mt-8 md:mt-10">
            {/* Student cards */}
            <div className="space-y-2">
              {students.map((student, index) => (
                <div 
                  key={index}
                  className="w-full rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-4 p-4">
                    {/* Avatar or Logo */}
                    <div className="h-14 w-14 rounded-full flex items-center justify-center flex-shrink-0">
                      {student.hasAvatar && student.logo ? (
                        <div className="h-14 w-14 rounded-full bg-blue-100 flex items-center justify-center">
                          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              className="h-5 w-5 text-white"
                            >
                              <path fillRule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.814 3.753 10.707 8.966 12.354a.75.75 0 00.568 0C17.997 20.457 21.75 15.564 21.75 9.75a12.74 12.74 0 00-.635-4.235.75.75 0 00-.722-.515 11.209 11.209 0 01-7.877-3.08z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                      ) : (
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
                              d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                            />
                          </svg>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-medium text-gray-800 truncate">
                        {student.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate mt-1">
                        {student.school}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* New Student button */}
            <div className="flex justify-center mt-6">
              <Link
                href="/student"
                className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-6 py-2.5 text-[15px] font-medium text-gray-800 hover:bg-gray-50 active:bg-gray-100 transition-colors"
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