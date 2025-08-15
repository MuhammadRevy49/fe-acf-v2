"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

export default function AddressPage() {
    const router = useRouter();
    const [hasAttendedSchool, setHasAttendedSchool] = useState<"yes" | "no">("no");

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
                <h1 className="text-base font-medium text-gray-800">Basic Data</h1>
            </header>


            {/* Main area with side gutters */}
            <main className="flex-1 grid grid-cols-1 md:grid-cols-3">
                <div className="hidden md:block bg-[#F4F6FA]" />

                <section className="flex justify-center">
                    <div className="w-full max-w-[560px] px-5 py-6">
                        <p className="text-[13px] text-rose-500 mb-4">* Indicates required question</p>

                        <form className="space-y-5">
                            {/*  Medical Conditions */}
                            <div>
                                <label className="block text-sm font-medium text-gray-800">Medical Conditions</label>
                                <p className="text-[11px] text-gray-500 mt-0.5">Kondisi Medis</p>
                                <textarea
                                    rows={4}
                                    placeholder="Your answer"
                                    className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                />
                            </div>

                            {/*  Allergy Details */}
                            <div>
                                <label className="block text-sm font-medium text-gray-800">Allergy Details</label>
                                <p className="text-[11px] text-gray-500 mt-0.5">Detail Alergi</p>
                                <textarea
                                    rows={4}
                                    placeholder="Your answer"
                                    className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                />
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
                                    href="/summary"
                                    className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200"
                                >
                                    Save
                                </Link>

                                {/* <button
                                    type="button"
                                    className="inline-flex px-6 h-9 items-center justify-center rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
                                >
                                    Save & Next
                                </button> */}
                            </div>
                        </form>
                    </div>
                </section>

                <div className="hidden md:block bg-[#F4F6FA]" />
            </main>
        </div>
    );
}
