"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Modal from '@/components/Modal';
import { useModal } from '@/hooks/useModal';
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { getApiUrl, getOrFetchAccessToken } from '@/utils/api-config';
import FlowBackButton from '@/components/FlowBackButton';

// Component that uses useSearchParams
function EmergencyPageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { modalState, showSuccess, showError, hideModal } = useModal();
    
    // Edit mode state
    const [isEditMode, setIsEditMode] = useState(false);
    const [editData, setEditData] = useState<any>(null);
    const [phoneError, setPhoneError] = useState<string | null>(null);
    
    const [numeric, setNumeric] = useState('');
    const [emergencyName, setEmergencyName] = useState('');
    const [emergencyRelationship, setEmergencyRelationship] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value.replace(/\D/g, "");

        if (value.length > 13) {
            value = value.slice(0, 13);
        }

        setNumeric(value);

        if (value.length > 0 && value.length < 9) {
            setPhoneError("Nomor HP minimal 9 digit");
        } else {
            setPhoneError(null);
        }
    };

    // Check for edit mode and load data
    useEffect(() => {
        const editMode = searchParams.get('edit');
        const studentId = searchParams.get('id');
        
        if (editMode === 'true') {
            setIsEditMode(true);
            
            // Fetch data from API if studentId is available
            if (studentId) {
                const fetchData = async () => {
                    try {
                        // Get access token using cached token helper
                        const accessToken = await getOrFetchAccessToken();

                        // Fetch student data
                        const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${studentId}`, {
                            method: 'GET',
                            headers: {
                                'Content-Type': 'application/json',
                                'Accept': 'application/json',
                                'access-token': accessToken
                            },
                            mode: 'cors'
                        });

                        if (!response.ok) {
                            throw new Error('Failed to fetch student data');
                        }

                        const result = await response.json();
                        const studentData = result.statusCode === 200 ? result.data : (result.data || result);
                        
                        setEditData(studentData);
                        
                        // Pre-fill form with data from API
                        if (studentData.emergency_contact) {
                            setEmergencyName(studentData.emergency_contact);
                        }
                        if (studentData.emergency_phone) {
                            setNumeric(studentData.emergency_phone);
                        }
                        if (studentData.emergency_relationship) {
                            setEmergencyRelationship(studentData.emergency_relationship);
                        }
                    } catch (error) {
                        console.error('❌ Error fetching emergency data:', error);
                    }
                };

                fetchData();
            } else {
                // Fallback: Load edit data from localStorage if no studentId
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
        }
    }, [searchParams]);

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (numeric.length < 9 || numeric.length > 13) {
            setPhoneError("Nomor WhatsApp harus 9–13 digit");
            return;
        }
        
        try {
            // Prepare updated data for summary page
            const updatedData = {
                ...editData,
                emergency_contact: emergencyName,
                emergency_phone: numeric,
                emergency_relationship: emergencyRelationship
            };

            if (isEditMode) {
                // In edit mode, update the data to database and go back to summary
                
                try {
                    // Get access token using cached token helper
                    const accessToken = await getOrFetchAccessToken();

                    // Get student ID from editData or URL params as fallback
                    const studentId = editData?.id || searchParams.get('id') || searchParams.get('id');
                    
                    if (!studentId) {
                        throw new Error('No valid student ID found. Please go back to selection page and try again.');
                    }
                    
                    if (studentId === 'dummy-123') {
                        throw new Error('Cannot update dummy data via API. Please go back to selection page and select a real student first.');
                    }
                    
                    
                    // Prepare data for API update
                    const updateData = {
                        id: studentId, // Required field for API
                        emergency_contact: emergencyName,
                        emergency_phone: numeric,
                        emergency_relationship: emergencyRelationship
                    };


                    // Call update API with query parameter
                    const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${studentId}`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json',
                            'access-token': accessToken
                        },
                        body: JSON.stringify(updateData),
                        mode: 'cors'
                    });


                    if (!response.ok) {
                        const errorText = await response.text();
                        console.error('❌ Update API error:', errorText);
                        throw new Error(`Update API error: ${response.status} - ${errorText}`);
                    }

                    const result = await response.json();

                    // Save updated data to localStorage for summary page to pick up
                    const editDataWithTimestamp = {
                        ...updatedData,
                        editMode: true,
                        fromSummary: true,
                        editSection: 'emergency',
                        timestamp: Date.now()
                    };
                    
                    localStorage.setItem('editStudentData', JSON.stringify(editDataWithTimestamp));
                    localStorage.setItem('editStudentDataTimestamp', Date.now().toString());
                    
                    
                    // Show success message
                    showSuccess('Success', 'Emergency data updated successfully!');
                    
                    // Navigate back to summary
                    setTimeout(() => {
                        router.push(`/other?edit=true&id=${studentId}`);
                    }, 2000);
                    
                } catch (error) {
                    showError('Error', `Failed to update emergency data: ${error instanceof Error ? error.message : 'Unknown error'}`);
                }
                
            } else {
                // In post-registration mode, save data and go to next page
                const admissionId = searchParams.get('id') || sessionStorage.getItem('admissionId');
                
                if (!admissionId) {
                    throw new Error('No admission ID found');
                }
                
                const existingData = localStorage.getItem('latestStudentData');
                const parsedExisting = existingData ? JSON.parse(existingData) : {};
                
                // Save the data to localStorage for next pages
                const createdData = {
                    ...parsedExisting,  // Keep existing data
                    ...updatedData,     // Merge with new emergency data
                    editMode: false,
                    fromSummary: false,
                    timestamp: Date.now()
                };
                
                localStorage.setItem('latestStudentData', JSON.stringify(createdData));
                localStorage.setItem('latestStudentDataTimestamp', Date.now().toString());
                
                // Navigate to next page in post-registration flow
                router.push(`/other?edit=true&id=${admissionId}`);
            }
        } catch (error) {
            console.error('❌ Error in emergency form submission:', error);
        }
    };

    return (
        <>
            <Modal
                isOpen={modalState.isOpen}
                onClose={hideModal}
                title={modalState.title}
                message={modalState.message}
                type={modalState.type}
            />
            <div className="min-h-screen flex flex-col bg-white">
            {/* Top bar */}
            <header className="flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
                <FlowBackButton className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" />
                <h1 className="text-base font-medium text-gray-800">
                    Emergency Contact
                </h1>
            </header>

            {/* Main area with side gutters */}
            <main className="flex-1 grid grid-cols-1 md:grid-cols-[1fr_minmax(400px,530px)_1fr]">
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

                        <form onSubmit={handleSubmit} className="space-y-5">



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
                                {phoneError && (
                                    <p className="mt-1 text-[11px] text-red-600">
                                        {phoneError}
                                    </p>
                                )}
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
                                        className={`appearance-none w-full rounded-md border border-gray-300 ${!emergencyRelationship ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50`}
                                    >
                                        <option value="">Choose</option>
                                        <option value="Father">Father</option>
                                        <option value="Mother">Mother</option>
                                        <option value="Sibling">Sibling</option>
                                        <option value="Grandfather">Grandfather</option>
                                        <option value="Grandmother">Grandmother</option>
                                        <option value="Uncle">Uncle</option>
                                        <option value="Aunt">Aunt</option>
                                        <option value="Guardian">Guardian</option>
                                        <option value="Other">Other</option>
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
                                <Link 
                                    href={isEditMode ? `/summary?id=${editData?.id || searchParams.get('id')}` : "/parents"} 
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" 
                                    aria-label="Back"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                                        <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </Link>

                                <button
                                    type="button"
                                    onClick={async () => {
                                        if (numeric.length < 9 || numeric.length > 13) {
                                            setPhoneError("Nomor WhatsApp harus 9–13 digit");
                                            return;
                                        }
                                        try {
                                            const accessToken = await getOrFetchAccessToken();
                                            const studentId = editData?.id || searchParams.get('id');
                                            
                                            if (!studentId) {
                                                showError('Error', 'No student ID found');
                                                return;
                                            }
                                            
                                            const updateData = {
                                                id: studentId,
                                                emergency_contact: emergencyName,
                                                emergency_phone: numeric,
                                                emergency_relationship: emergencyRelationship
                                            };
                                            
                                            const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${studentId}`, {
                                                method: 'PUT',
                                                headers: {
                                                    'Content-Type': 'application/json',
                                                    'Accept': 'application/json',
                                                    'access-token': accessToken
                                                },
                                                body: JSON.stringify(updateData),
                                                mode: 'cors'
                                            });
                                            
                                            if (!response.ok) {
                                                throw new Error(`Update failed: ${response.status}`);
                                            }
                                            
                                            showSuccess('Success', 'Emergency data saved successfully!');
                                        } catch (error) {
                                            showError('Error', `Failed to save: ${error instanceof Error ? error.message : 'Unknown error'}`);
                                        }
                                    }}
                                    className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200"
                                >
                                    Save
                                </button>

                                <button
                                    type="submit"
                                    className="inline-flex px-6 h-9 items-center justify-center rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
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
        </>
    );
}

// Main component with Suspense wrapper
export default function EmergencyPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <EmergencyPageContent />
        </Suspense>
    );
}
