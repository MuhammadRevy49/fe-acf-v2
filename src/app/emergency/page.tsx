"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";

// const router = useRouter();
export default function EmergencyPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    
    // Edit mode state
    const [isEditMode, setIsEditMode] = useState(false);
    const [editData, setEditData] = useState<any>(null);
    
    const [numeric, setNumeric] = useState('');
    const [emergencyName, setEmergencyName] = useState('');
    const [emergencyRelationship, setEmergencyRelationship] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const filteredValue = e.target.value.replace(/[^0-9]/g, '');
        setNumeric(filteredValue);
    };

    // Check for edit mode and load data
    useEffect(() => {
        const editMode = searchParams.get('edit');
        const section = searchParams.get('section');
        
        if (editMode === 'true') {
            console.log('🔥 Emergency page in EDIT MODE for section:', section);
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
                        console.log('✅ Loaded edit data for emergency page:', parsedData);
                        
                        // Pre-fill form with static data
                        if (parsedData.emergency_contact) {
                            setEmergencyName(parsedData.emergency_contact);
                        }
                        if (parsedData.emergency_phone) {
                            setNumeric(parsedData.emergency_phone);
                        }
                        if (parsedData.emergency_relationship) {
                            setEmergencyRelationship(parsedData.emergency_relationship);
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
            <header className="flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
                <Link href={isEditMode ? "/summary" : "/parents"} className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" aria-label="Back">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                        <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </Link>
                <h1 className="text-base font-medium text-gray-800">
                    {isEditMode ? 'Edit Emergency Contact' : 'Emergency Contact'}
                </h1>
            </header>

            {/* Main area with side gutters */}
            <main className="flex-1 grid grid-cols-1 md:grid-cols-3">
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
                                <p className="text-xs text-blue-600 mt-1">You are editing existing emergency contact data from summary page</p>
                            </div>
                        )}
                        <p className="text-[13px] text-rose-500 mb-4">* Indicates required question</p>

                        <form className="space-y-5">



                            {/* Nama */}
                            <div>
                                <label className="block text-sm font-medium text-gray-800">
                                    Name <span className="text-rose-500">*</span>
                                </label>
                                <p className="text-[11px] text-gray-500 mt-0.5">Nama</p>
                                <input
                                    type="text"
                                    value={emergencyName}
                                    onChange={(e) => setEmergencyName(e.target.value)}
                                    placeholder="Your answer"
                                    className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                />
                            </div>

                            {/* Whatsapp */}
                            <div>
                                <label className="block text-sm font-medium text-gray-800">Whatsapp</label>
                                <p className="text-[11px] text-gray-500 mt-0.5">Handphone with country code</p>
                                <input
                                    type="tel"
                                    placeholder="0x"
                                    value={numeric}
                                    onChange={handleChange}
                                    className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                />
                            </div>


                            {/* Relationship */}
                            <div>
                                <label className="block text-sm font-medium text-gray-800">
                                    Relationship <span className="text-rose-500">*</span>
                                </label>
                                <p className="text-[11px] text-gray-500 mt-0.5">Hubungan</p>
                                <div className="relative mt-2">
                                    <select 
                                        value={emergencyRelationship}
                                        onChange={(e) => setEmergencyRelationship(e.target.value)}
                                        className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    >
                                        <option value="">Choose</option>
                                        <option value="saudara kandung">saudara kandung</option>
                                        <option value="Ayah ibu">Ayah ibu</option>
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
                                <Link href="/document" className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" aria-label="Back">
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

                                <Link
                                    href={isEditMode ? "/summary" : "/other"}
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
