"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";

interface DropdownOption {
    id: number;
    name: string;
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

export default function AddressPage() {
    const router = useRouter();
    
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

    // Dropdown options state
    const [provinces, setProvinces] = useState<DropdownOption[]>([]);
    const [cities, setCities] = useState<DropdownOption[]>([]);
    const [districts, setDistricts] = useState<DropdownOption[]>([]);
    const [subdistricts, setSubdistricts] = useState<DropdownOption[]>([]);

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
            const response = await fetch('/api/provinces');
            const data = await response.json();
            if (data.success) {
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
            const response = await fetch(`/api/cities?province_id=${provinceId}`);
            const data = await response.json();
            if (data.success) {
                setCities(data.data);
            }
        } catch (error) {
            console.error('Error fetching cities:', error);
        }
        setLoading(prev => ({ ...prev, cities: false }));
    };

    const fetchDistricts = async (cityId: string) => {
        setLoading(prev => ({ ...prev, districts: true }));
        try {
            const response = await fetch(`/api/districts?city_id=${cityId}`);
            const data = await response.json();
            if (data.success) {
                setDistricts(data.data);
            }
        } catch (error) {
            console.error('Error fetching districts:', error);
        }
        setLoading(prev => ({ ...prev, districts: false }));
    };

    const fetchSubdistricts = async (districtId: string) => {
        setLoading(prev => ({ ...prev, subdistricts: true }));
        try {
            const response = await fetch(`/api/subdistricts?district_id=${districtId}`);
            const data = await response.json();
            if (data.success) {
                setSubdistricts(data.data);
            }
        } catch (error) {
            console.error('Error fetching subdistricts:', error);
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
                <h1 className="text-base font-medium text-gray-800">Address</h1>
            </header>

            {/* Main area with side gutters */}
            <main className="flex-1 grid grid-cols-1 md:grid-cols-3 pt-16">
                <div className="hidden md:block bg-[#F4F6FA]" />

                <section className="flex justify-center">
                    <div className="w-full max-w-[560px] px-5 py-6">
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
                                                {province.name}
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
                                                {city.name}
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
                                                {district.name}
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
                                                {subdistrict.name}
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

                                <button
                                    type="button"
                                    onClick={handleSave}
                                    className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200"
                                >
                                    Save
                                </button>

                                <Link
                                    href="/parents"
                                    className={`inline-flex px-6 h-9 items-center justify-center rounded-md text-white text-sm font-medium ${
                                        isFormValid() 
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