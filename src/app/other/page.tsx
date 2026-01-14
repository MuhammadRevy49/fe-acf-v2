"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Modal from "@/components/Modal";
import { useModal } from "@/hooks/useModal";
import { useState, Suspense, useEffect } from "react";
import Link from "next/link";
import FlowBackButton from '@/components/FlowBackButton';
import { getApiUrl, getOrFetchAccessToken } from '@/utils/api-config';
import StepIndicator, { StepKey } from "@/components/StepIndicator";

function OtherPageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [medicalConditions, setMedicalConditions] = useState("");
    const [allergyDetails, setAllergyDetails] = useState("");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const { modalState, showSuccess, showError, hideModal } = useModal();
    const currentStep: StepKey = 'other';
    
    const studentId = searchParams.get('id');
    const isEditMode = searchParams.get('edit') === 'true';

    // Load existing data if in edit mode
    useEffect(() => {
        if (!studentId || !isEditMode) return;

        const loadData = async () => {
            try {
                setLoading(true);
                
                // Get access token using cached token helper
                const accessToken = await getOrFetchAccessToken();
                const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${studentId}`, {
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'access-token': accessToken
                    },
                    mode: 'cors'
                });

                if (response.ok) {
                    const result = await response.json();
                    if (result.statusCode === 200 && result.data) {
                        setMedicalConditions(result.data.medical_conditions || '');
                        setAllergyDetails(result.data.allergy_details || '');
                    }
                }
            } catch (error) {
                console.error('Error loading data:', error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [studentId, isEditMode]);

    const handleSave = async (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();

        if (!studentId) {
            showError('Error', 'No student ID found');
            return;
        }

        try {
            setSaving(true);
            
            // Get access token using cached token helper
            const accessToken = await getOrFetchAccessToken();
            
            const updateData = {
                medical_conditions: medicalConditions,
                allergy_details: allergyDetails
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
                const errorText = await response.text();
                throw new Error(`Failed to save data: ${response.status} - ${errorText}`);
            }

            const result = await response.json();

            // Navigate back to summary
            router.push(`/summary?id=${studentId}`);
        } catch (error: any) {
            showError('Error', `Failed to save data: ${error.message || 'Please try again.'}`);

        } finally {
            setSaving(false);
        }
    };

    const handleSaveAndNext = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();

        if (!studentId) {
            showError('Error', 'No student ID found');
            return;
        }

        try {
            setSaving(true);
            const accessToken = await getOrFetchAccessToken();
            
            const updateData = {
                medical_conditions: medicalConditions,
                allergy_details: allergyDetails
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
                const errorText = await response.text();
                throw new Error(`Failed to save data: ${response.status} - ${errorText}`);
            }

            const result = await response.json();

            router.push(`/registration?edit=true&section=registration&id=${studentId}`);
        } catch (error: any) {
            showError('Error', `Failed to save data: ${error.message || 'Please try again.'}`);

        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-white">
            <Modal
            isOpen={modalState.isOpen}
            onClose={hideModal}
            title={modalState.title}
            message={modalState.message}
            type={modalState.type}
            />
            {/* Top bar */}
            <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
                <FlowBackButton className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" />
                <h1 className="text-base font-medium text-gray-800">Other</h1>
            </header>

            <div className="sticky top-16 z-40">
                <div className="grid grid-cols-1 md:grid-cols-[1fr_minmax(400px,530px)_1fr]">
                    <div className="hidden md:block bg-[#F4F6FA]"/>
                    {/* CENTER COLUMN */}
                    <div className="flex justify-center pt-3 px-2 bg-white">
                        <StepIndicator activeKey={currentStep} />
                    </div>
                    <div className="hidden md:block bg-[#F4F6FA]"/>
                </div>
            </div>

            {/* Main area with side gutters */}
            <main className="flex-1 grid grid-cols-1 md:grid-cols-[1fr_minmax(400px,530px)_1fr] pt-16">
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
                                    placeholder="Masukan kondisi medis"
                                    value={medicalConditions}
                                    onChange={(e) => setMedicalConditions(e.target.value)}
                                    disabled={loading || saving}
                                    className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-50"
                                />
                            </div>

                            {/*  Allergy Details */}
                            <div>
                                <label className="block text-sm font-medium text-gray-800">Allergy Details</label>
                                <p className="text-[11px] text-gray-500 mt-0.5">Detail Alergi</p>
                                <textarea
                                    rows={4}
                                    placeholder="Masukan detail alergi"
                                    value={allergyDetails}
                                    onChange={(e) => setAllergyDetails(e.target.value)}
                                    disabled={loading || saving}
                                    className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-50"
                                />
                            </div>

                            {/* Actions */}
                            <div className="pt-1 flex items-center gap-3">
                                <Link 
                                    href={isEditMode ? `/emergency?edit=true&section=emergency&id=${searchParams.get('id')}` : "/emergency"} 
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" 
                                    aria-label="Back"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                                        <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </Link>
                                <Link
                                    href="#"
                                    onClick={handleSave}
                                    className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200 disabled:opacity-50"
                                >
                                    {saving ? 'Saving...' : 'Save'}
                                </Link>
                                <button
                                type="button"
                                onClick={handleSaveAndNext}
                                className="inline-flex px-6 h-9 items-center justify-center rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed hover:cursor-pointer"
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

export default function OtherPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        }>
            <OtherPageContent />
        </Suspense>
    );
}
