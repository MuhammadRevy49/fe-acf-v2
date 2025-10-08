"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";
import { fetchProvincesDirect, fetchCitiesDirect, fetchDistrictsDirect, fetchSubdistrictsDirect, getApiUrl, getSsoToken } from '@/utils/api-config';


interface City {
    id: string;
    province_id: number;
    city: string;
}

interface District {
    id: string;
    city_id: number;
    district: string;
}

interface Subdistrict {
    id: string;
    district_id: number;
    subdistrict: string;
}

interface Province {
    id: string;
    province: string;
    description: string;
}

interface FormData {
    completeAddress: string;
    rt: string;
    rw: string;
    zipCode: string;
    provinceId: string;
    cityId: string;
    districtId: string;
    subdistrictId: string;
}

// Function to get student data from API by ID
const getStudentDataById = async (studentId: string) => {
    try {
        console.log('🔥 Getting student data by ID:', studentId);
        
        // Get SSO session first
        const sessionResponse = await fetch('/api/auth/me');
        if (!sessionResponse.ok) {
            throw new Error('Failed to get SSO session');
        }
        
        const sessionData = await sessionResponse.json();
        const userEmail = sessionData.user?.email;
        
        if (!userEmail) {
            throw new Error('No email found in SSO session');
        }
        
        // Get auth token
        const authResponse = await fetch(`${getApiUrl()}/api/eduhub/v1/auth`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                email: userEmail,
                token: getSsoToken()
            }),
            mode: 'cors'
        });
        
        if (!authResponse.ok) {
            throw new Error(`Auth failed: ${authResponse.status}`);
        }
        
        const authData = await authResponse.json();
        const accessToken = authData.data?.token || authData.token;
        
        if (!accessToken) {
            throw new Error('No access token found');
        }
        
        // Get student data by ID
        const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${encodeURIComponent(studentId)}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'access-token': accessToken
            },
            mode: 'cors'
        });
        
        if (!response.ok) {
            throw new Error(`API failed: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('✅ Got student data from API:', data);
        
        return data.data || data;
        
    } catch (error) {
        console.error('❌ Error getting student data:', error);
        return null;
    }
};

export default function AddressPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Form data state
    const [formData, setFormData] = useState<FormData>({
        completeAddress: '',
        rt: '',
        rw: '',
        zipCode: '',
        provinceId: '',
        cityId: '',
        districtId: '',
        subdistrictId: ''
    });

    // Edit mode state
    const [isEditMode, setIsEditMode] = useState(false);

    // Check for data from summary page
    useEffect(() => {
        const fromSummary = searchParams.get('fromSummary');
        const studentDataParam = searchParams.get('studentData');
        const studentId = searchParams.get('studentId');
        
        if (fromSummary === 'true' && studentDataParam) {
            try {
                const studentData = JSON.parse(studentDataParam);
                console.log('🔥 Received data from summary - EDIT MODE:', studentData);
                
                // Set edit mode
                setIsEditMode(true);
                
                // Pre-fill form with data from summary
                setFormData(prev => ({
                    ...prev,
                    completeAddress: studentData.address || '',
                    rt: studentData.rt?.toString() || '',
                    rw: studentData.rw?.toString() || '',
                    zipCode: studentData.zip_code || '',
                    provinceId: studentData.province_id?.toString() || '',
                    cityId: studentData.city_id?.toString() || '',
                    districtId: studentData.district_id?.toString() || '',
                    subdistrictId: studentData.sub_district_id?.toString() || ''
                }));
                
                console.log('✅ Form pre-filled with summary data - EDIT MODE');
            } catch (error) {
                console.error('❌ Error parsing student data from summary:', error);
            }
        } else if (fromSummary === 'true' && studentId) {
            // If no data in URL but have studentId, fetch from API
            console.log('🔥 No data in URL, fetching from API with studentId:', studentId);
            setIsEditMode(true);
            
            getStudentDataById(studentId).then(studentData => {
                if (studentData) {
                    setFormData(prev => ({
                        ...prev,
                        completeAddress: studentData.address || '',
                        rt: studentData.rt?.toString() || '',
                        rw: studentData.rw?.toString() || '',
                        zipCode: studentData.zip_code || '',
                        provinceId: studentData.province_id?.toString() || '',
                        cityId: studentData.city_id?.toString() || '',
                        districtId: studentData.district_id?.toString() || '',
                        subdistrictId: studentData.sub_district_id?.toString() || ''
                    }));
                    console.log('✅ Form pre-filled with API data - EDIT MODE');
                } else {
                    console.log('❌ No student data available from API');
                }
            });
        }
        
        // Also check localStorage as backup
        const latestData = localStorage.getItem('latestStudentData');
        const latestTimestamp = localStorage.getItem('latestStudentDataTimestamp');
        
        if (latestData && latestTimestamp) {
            const timestamp = parseInt(latestTimestamp);
            const now = Date.now();
            // Use localStorage data if it's less than 5 minutes old
            if (now - timestamp < 5 * 60 * 1000) {
                try {
                    const studentData = JSON.parse(latestData);
                    console.log('🔥 Using localStorage data - EDIT MODE:', studentData);
                    
                    // Set edit mode
                    setIsEditMode(true);
                    
                    setFormData(prev => ({
                        ...prev,
                        completeAddress: studentData.address || '',
                        rt: studentData.rt?.toString() || '',
                        rw: studentData.rw?.toString() || '',
                        zipCode: studentData.zip_code || '',
                        provinceId: studentData.province_id?.toString() || '',
                        cityId: studentData.city_id?.toString() || '',
                        districtId: studentData.district_id?.toString() || '',
                        subdistrictId: studentData.sub_district_id?.toString() || ''
                    }));
                } catch (error) {
                    console.error('❌ Error parsing localStorage data:', error);
                }
            }
        }
    }, [searchParams]);

    // Dropdown options state
    const [provinces, setProvinces] = useState<Province[]>([]);
    const [cities, setCities] = useState<City[]>([]);
    const [districts, setDistricts] = useState<District[]>([]);
    const [subdistricts, setSubdistricts] = useState<Subdistrict[]>([]);

    // Loading states
    const [loading, setLoading] = useState({
        provinces: false,
        cities: false,
        districts: false,
        subdistricts: false
    });

    // Fetch provinces on component mount
    useEffect(() => {
        fetchProvinces();
    }, []);

    // Fetch cities when province changes
    useEffect(() => {
        if (formData.provinceId) {
            fetchCities(formData.provinceId);
            // Reset dependent dropdowns
            setFormData(prev => ({
                ...prev,
                cityId: '',
                districtId: '',
                subdistrictId: ''
            }));
            setCities([]);
            setDistricts([]);
            setSubdistricts([]);
        }
    }, [formData.provinceId]);

    // Fetch districts when city changes
    useEffect(() => {
        if (formData.cityId) {
            fetchDistricts(formData.cityId);
            // Reset dependent dropdowns
            setFormData(prev => ({
                ...prev,
                districtId: '',
                subdistrictId: ''
            }));
            setDistricts([]);
            setSubdistricts([]);
        }
    }, [formData.cityId]);

    // Fetch subdistricts when district changes
    useEffect(() => {
        if (formData.districtId) {
            fetchSubdistricts(formData.districtId);
            // Reset dependent dropdown
            setFormData(prev => ({
                ...prev,
                subdistrictId: ''
            }));
            setSubdistricts([]);
        }
    }, [formData.districtId]);

    const fetchProvinces = async () => {
        setLoading(prev => ({ ...prev, provinces: true }));
        try {
            const data = await fetchProvincesDirect();
            if (data.statusCode === 200 && data.data) {
                setProvinces(data.data);
            }
        } catch (error) {
            console.error('Error fetching provinces:', error);
        }
        setLoading(prev => ({ ...prev, provinces: false }));
    };

    const fetchCities = async (provinceId: string) => {
        setLoading(prev => ({ ...prev, cities: true }));
        try {
            console.log('🔥 Fetching cities for province:', provinceId);
            
            // Check if provinceId is valid
            if (!provinceId || provinceId.trim() === '') {
                console.log('⚠️ Invalid provinceId, skipping cities fetch');
                setCities([]);
                return;
            }
            
            const data = await fetchCitiesDirect(provinceId);
            console.log('🔥 Cities API response:', data);
            
            if (data && data.statusCode === 200 && data.data && Array.isArray(data.data)) {
                // Filter cities by province_id as fallback
                const filteredCities = data.data.filter((city: City) => {
                    const cityProvinceId = city.province_id?.toString();
                    const matches = cityProvinceId === provinceId;
                    console.log(`🔥 City ${city.city} (province_id: ${cityProvinceId}) matches ${provinceId}: ${matches}`);
                    return matches;
                });
                
                console.log('🔥 Filtered cities:', filteredCities);
                setCities(filteredCities);
            } else if (data && data.statusCode === 500) {
                console.log('⚠️ Cities API returned 500 error, setting empty array');
                console.log('⚠️ Error details:', data.message || data.error);
                setCities([]);
            } else {
                console.log('⚠️ Invalid cities API response, setting empty array');
                console.log('⚠️ Response data:', data);
                setCities([]);
            }
        } catch (error) {
            console.error('❌ Error fetching cities:', error);
            console.log('⚠️ Setting empty cities array due to error');
            setCities([]);
        }
        setLoading(prev => ({ ...prev, cities: false }));
    };

    const fetchDistricts = async (cityId: string) => {
        setLoading(prev => ({ ...prev, districts: true }));
        try {
            console.log('🔥 Fetching districts for city:', cityId);
            
            // Check if cityId is valid
            if (!cityId || cityId.trim() === '') {
                console.log('⚠️ Invalid cityId, skipping districts fetch');
                setDistricts([]);
                return;
            }
            
            const data = await fetchDistrictsDirect(cityId);
            console.log('🔥 Districts API response:', data);
            
            if (data && data.statusCode === 200 && data.data && Array.isArray(data.data)) {
                // Filter districts by city_id as fallback
                const filteredDistricts = data.data.filter((district: District) => {
                    const districtCityId = district.city_id?.toString();
                    const matches = districtCityId === cityId;
                    console.log(`🔥 District ${district.district} (city_id: ${districtCityId}) matches ${cityId}: ${matches}`);
                    return matches;
                });
                
                console.log('🔥 Filtered districts:', filteredDistricts);
                setDistricts(filteredDistricts);
            } else if (data && data.statusCode === 500) {
                console.log('⚠️ Districts API returned 500 error, setting empty array');
                console.log('⚠️ Error details:', data.message || data.error);
                setDistricts([]);
            } else {
                console.log('⚠️ Invalid districts API response, setting empty array');
                console.log('⚠️ Response data:', data);
                setDistricts([]);
            }
        } catch (error) {
            console.error('❌ Error fetching districts:', error);
            console.log('⚠️ Setting empty districts array due to error');
            setDistricts([]);
        }
        setLoading(prev => ({ ...prev, districts: false }));
    };

    const fetchSubdistricts = async (districtId: string) => {
        setLoading(prev => ({ ...prev, subdistricts: true }));
        try {
            console.log('🔥 Fetching subdistricts for district:', districtId);
            
            // Check if districtId is valid
            if (!districtId || districtId.trim() === '') {
                console.log('⚠️ Invalid districtId, skipping subdistricts fetch');
                setSubdistricts([]);
                return;
            }
            
            const data = await fetchSubdistrictsDirect(districtId);
            console.log('🔥 Subdistricts API response:', data);
            
            if (data && data.statusCode === 200 && data.data && Array.isArray(data.data)) {
                // Filter subdistricts by district_id as fallback
                const filteredSubdistricts = data.data.filter((subdistrict: Subdistrict) => {
                    const subdistrictDistrictId = subdistrict.district_id?.toString();
                    const matches = subdistrictDistrictId === districtId;
                    console.log(`🔥 Subdistrict ${subdistrict.subdistrict} (district_id: ${subdistrictDistrictId}) matches ${districtId}: ${matches}`);
                    return matches;
                });
                
                console.log('🔥 Filtered subdistricts:', filteredSubdistricts);
                setSubdistricts(filteredSubdistricts);
            } else if (data && data.statusCode === 500) {
                console.log('⚠️ Subdistricts API returned 500 error, setting empty array');
                console.log('⚠️ Error details:', data.message || data.error);
                setSubdistricts([]);
            } else {
                console.log('⚠️ Invalid subdistricts API response, setting empty array');
                console.log('⚠️ Response data:', data);
                setSubdistricts([]);
            }
        } catch (error) {
            console.error('❌ Error fetching subdistricts:', error);
            console.log('⚠️ Setting empty subdistricts array due to error');
            setSubdistricts([]);
        }
        setLoading(prev => ({ ...prev, subdistricts: false }));
    };


    const handleInputChange = (field: keyof FormData, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleNumericChange = (field: keyof FormData, e: React.ChangeEvent<HTMLInputElement>) => {
        const filteredValue = e.target.value.replace(/[^0-9]/g, '');
        handleInputChange(field, filteredValue);
    };

    const handleSave = async () => {
        try {
            // Simulate API call untuk save data
            console.log('Saving form data:', formData);
            alert('Data berhasil disimpan!');
        } catch (error) {
            console.error('Error saving data:', error);
            alert('Terjadi kesalahan saat menyimpan data');
        }
    };

    const isFormValid = () => {
        return formData.rt && formData.provinceId && formData.cityId &&
            formData.districtId && formData.subdistrictId;
    };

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
                    {isEditMode ? 'Edit Address' : 'Address'}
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
                                <p className="text-xs text-blue-600 mt-1">You are editing existing address data from summary page</p>
                            </div>
                        )}
                        <p className="text-[13px] text-rose-500 mb-4">* Indicates required question</p>

                        <form className="space-y-5">
                            {/* Complete Address */}
                            <div>
                                <label className="block text-sm font-medium text-gray-800">Complete Address</label>
                                <p className="text-[11px] text-gray-500 mt-0.5">Alamat Lengkap</p>
                                <textarea
                                    rows={4}
                                    placeholder="Your answer"
                                    value={formData.completeAddress}
                                    onChange={(e) => handleInputChange('completeAddress', e.target.value)}
                                    className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                />
                            </div>

                            {/* RT */}
                            <div>
                                <label className="block text-sm font-medium text-gray-800">
                                    RT <span className="text-rose-500">*</span>
                                </label>
                                <p className="text-[11px] text-gray-500 mt-0.5">RT</p>
                                <input
                                    type="tel"
                                    placeholder="0x"
                                    value={formData.rt}
                                    onChange={(e) => handleNumericChange('rt', e)}
                                    className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                />
                            </div>

                            {/* RW */}
                            <div>
                                <label className="block text-sm font-medium text-gray-800">RW</label>
                                <p className="text-[11px] text-gray-500 mt-0.5">RW</p>
                                <input
                                    type="tel"
                                    placeholder="0x"
                                    value={formData.rw}
                                    onChange={(e) => handleNumericChange('rw', e)}
                                    className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                />
                            </div>

                            {/* Zip Code */}
                            <div>
                                <label className="block text-sm font-medium text-gray-800">Zip Code</label>
                                <p className="text-[11px] text-gray-500 mt-0.5">Kode Pos</p>
                                <input
                                    type="tel"
                                    placeholder="0x"
                                    value={formData.zipCode}
                                    onChange={(e) => handleNumericChange('zipCode', e)}
                                    className="mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                />
                            </div>

                            {/* Province */}
                            <div>
                                <label className="block text-sm font-medium text-gray-800">
                                    Province <span className="text-rose-500">*</span>
                                </label>
                                <p className="text-[11px] text-gray-500 mt-0.5">Provinsi</p>
                                <div className="relative mt-2">
                                    <select
                                        value={formData.provinceId}
                                        onChange={(e) => handleInputChange('provinceId', e.target.value)}
                                        disabled={loading.provinces}
                                        className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100"
                                    >
                                        <option value="">
                                            {loading.provinces ? 'Loading...' : 'Choose Province'}
                                        </option>
                                        {provinces.map((province) => (
                                            <option key={province.id} value={province.id}>
                                                {province.province}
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

                            {/* City */}
                            <div>
                                <label className="block text-sm font-medium text-gray-800">
                                    City <span className="text-rose-500">*</span>
                                </label>
                                <p className="text-[11px] text-gray-500 mt-0.5">Kota</p>
                                <div className="relative mt-2">
                                    <select
                                        value={formData.cityId}
                                        onChange={(e) => handleInputChange('cityId', e.target.value)}
                                        disabled={!formData.provinceId || loading.cities}
                                        className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100"
                                    >
                                        <option value="">
                                            {loading.cities ? 'Loading...' : !formData.provinceId ? 'Choose Province First' : 'Choose City'}
                                        </option>
                                        {cities.map((city) => (
                                            <option key={city.id} value={city.id}>
                                                {city.city}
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

                            {/* District */}
                            <div>
                                <label className="block text-sm font-medium text-gray-800">
                                    District <span className="text-rose-500">*</span>
                                </label>
                                <p className="text-[11px] text-gray-500 mt-0.5">Kecamatan</p>
                                <div className="relative mt-2">
                                    <select
                                        value={formData.districtId}
                                        onChange={(e) => handleInputChange('districtId', e.target.value)}
                                        disabled={!formData.cityId || loading.districts}
                                        className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100"
                                    >
                                        <option value="">
                                            {loading.districts ? 'Loading...' : !formData.cityId ? 'Choose City First' : 'Choose District'}
                                        </option>
                                        {districts.map((district) => (
                                            <option key={district.id} value={district.id}>
                                                {district.district}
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

                            {/* SubDistrict */}
                            <div>
                                <label className="block text-sm font-medium text-gray-800">
                                    SubDistrict <span className="text-rose-500">*</span>
                                </label>
                                <p className="text-[11px] text-gray-500 mt-0.5">Desa</p>
                                <div className="relative mt-2">
                                    <select
                                        value={formData.subdistrictId}
                                        onChange={(e) => handleInputChange('subdistrictId', e.target.value)}
                                        disabled={!formData.districtId || loading.subdistricts}
                                        className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100"
                                    >
                                        <option value="">
                                            {loading.subdistricts ? 'Loading...' : !formData.districtId ? 'Choose District First' : 'Choose SubDistrict'}
                                        </option>
                                        {subdistricts.map((subdistrict) => (
                                            <option key={subdistrict.id} value={subdistrict.id}>
                                                {subdistrict.subdistrict}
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
                                <Link href={isEditMode ? "/summary" : "/candidate"} className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" aria-label="Back">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                                        <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </Link>

                                <button
                                    type="button"
                                    onClick={handleSave}
                                    className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200"
                                >
                                    {isEditMode ? 'Update Address' : 'Save'}
                                </button>

                                <Link
                                    href={isEditMode ? "/summary" : "/parents"}
                                    className={`inline-flex px-6 h-9 items-center justify-center rounded-md text-white text-sm font-medium ${isFormValid()
                                            ? 'bg-blue-600 hover:bg-blue-700'
                                            : 'bg-gray-400 cursor-not-allowed'
                                        }`}
                                    onClick={(e) => {
                                        if (!isFormValid()) {
                                            e.preventDefault();
                                            alert('Mohon lengkapi semua field yang wajib diisi');
                                        }
                                    }}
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