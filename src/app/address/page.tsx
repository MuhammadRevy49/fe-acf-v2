"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Modal from '@/components/Modal';
import { useModal } from '@/hooks/useModal';
import Link from "next/link";
import { useState, useEffect, Suspense, useRef } from "react";
import { fetchProvincesDirect, fetchCitiesDirect, fetchDistrictsDirect, fetchSubdistrictsDirect, getApiUrl, getSsoToken, getOrFetchAccessToken } from '@/utils/api-config';
import FlowBackButton from '@/components/FlowBackButton';
import StepIndicator, { StepKey } from "@/components/StepIndicator";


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
        // ✅ Use cached access token
        const accessToken = await getOrFetchAccessToken();
        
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
        
        return data.data || data;
        
    } catch (error) {
        console.error('❌ Error getting student data:', error);
        return null;
    }
};

// Component that uses useSearchParams
function AddressPageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { modalState, showSuccess, showError, hideModal } = useModal();
    const currentStep: StepKey = 'address';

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
    const [editData, setEditData] = useState<any>(null);
    const isInitialLoadRef = useRef(false);
    const isFormPopulatedRef = useRef(false);
    // Check for data from summary page
    useEffect(() => {
        const fromSummary = searchParams.get('fromSummary');
        const studentDataParam = searchParams.get('studentData');
        const studentId = searchParams.get('studentId') || searchParams.get('id');

        const isEditFlow = fromSummary === 'true';

        // STOP jika CREATE dan form sudah pernah diisi
        if (!isEditFlow && isFormPopulatedRef.current) return;

            // FROM SUMMARY (URL DATA)
        if (isEditFlow && studentDataParam) {
            try {
            const studentData = JSON.parse(studentDataParam);

            if (isFormPopulatedRef.current) return;

            setIsEditMode(true);
            setEditData(studentData);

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

            if (studentData.province_id) {
                loadDropdownDataForEditMode(
                studentData.province_id.toString(),
                studentData.city_id?.toString(),
                studentData.district_id?.toString()
                );
            }

            isFormPopulatedRef.current = true;
            return;
            } catch (e) {
            console.error('Error parsing student data from summary:', e);
            }
        }

        /* =======================
            FROM SUMMARY (API)
            ======================= */
        if (isEditFlow && studentId && !isFormPopulatedRef.current) {
            setIsEditMode(true);
            setEditData({ id: studentId });

            setLoading(p => ({ ...p, loadingData: true }));
            getStudentDataById(studentId)
            .then(studentData => {
                if (!studentData || isFormPopulatedRef.current) return;

                setEditData(studentData);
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

                if (studentData.province_id) {
                loadDropdownDataForEditMode(
                    studentData.province_id.toString(),
                    studentData.city_id?.toString(),
                    studentData.district_id?.toString()
                );
                }

                isFormPopulatedRef.current = true;
            })
            .finally(() =>
                setLoading(p => ({ ...p, loadingData: false }))
            );

            return;
        }

        /* =======================
            LOCALSTORAGE (EDIT ONLY)
            ======================= */
        if (!isEditFlow) return; // CREATE TIDAK BOLEH RESTORE

        const latestData = localStorage.getItem('latestStudentData');
        const latestTimestamp = localStorage.getItem('latestStudentDataTimestamp');

        if (latestData && latestTimestamp && !isFormPopulatedRef.current) {
            const timestamp = parseInt(latestTimestamp);
            if (Date.now() - timestamp < 5 * 60 * 1000) {
            try {
                const studentData = JSON.parse(latestData);

                setIsEditMode(true);

                const formDataToSet = {
                completeAddress: studentData.address || '',
                rt: studentData.rt?.toString() || '',
                rw: studentData.rw?.toString() || '',
                zipCode: studentData.zip_code || '',
                provinceId: studentData.province_id?.toString() || '',
                cityId: studentData.city_id?.toString() || '',
                districtId: studentData.district_id?.toString() || '',
                subdistrictId: studentData.sub_district_id?.toString() || ''
                };

                setFormData(prev => ({ ...prev, ...formDataToSet }));

                if (formDataToSet.provinceId) {
                loadDropdownDataForEditMode(
                    formDataToSet.provinceId,
                    formDataToSet.cityId,
                    formDataToSet.districtId
                );
                }

                isFormPopulatedRef.current = true;
            } catch (e) {
                console.error('Error parsing localStorage data:', e);
            }
            }
        }
    }, [searchParams]);

    // Check for edit mode from localStorage and URL params
    useEffect(() => {
        const edit = searchParams.get('edit');
        const id = searchParams.get('id');
        
        if (edit === 'true' && id) {
            setIsEditMode(true);
            setEditData({ id: id });
            
            // First try to load from localStorage
            const editStudentData = localStorage.getItem('editStudentData');
            if (editStudentData) {
                try {
                    const data = JSON.parse(editStudentData);
                    setEditData(data);
                    
                    // Pre-fill form with edit data
                    setFormData(prev => ({
                        ...prev,
                        completeAddress: data.address || '',
                        rt: data.rt?.toString() || '',
                        rw: data.rw?.toString() || '',
                        zipCode: data.zip_code || '',
                        provinceId: data.province_id?.toString() || '',
                        cityId: data.city_id?.toString() || '',
                        districtId: data.district_id?.toString() || '',
                        subdistrictId: data.sub_district_id?.toString() || ''
                    }));
                    
                    // Load dropdown data after form is populated
                    if (data.province_id) {
                        loadDropdownDataForEditMode(
                            data.province_id.toString(),
                            data.city_id?.toString(),
                            data.district_id?.toString()
                        );
                    }
                } catch (error) {
                    console.error('❌ Error parsing edit data from localStorage:', error);
                    // If localStorage fails, try to fetch from API
                    setLoading(prev => ({ ...prev, loadingData: true }));
                    getStudentDataById(id).then(studentData => {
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
                            
                            // Load dropdown data after form is populated
                            if (studentData.province_id) {
                                loadDropdownDataForEditMode(
                                    studentData.province_id.toString(),
                                    studentData.city_id?.toString(),
                                    studentData.district_id?.toString()
                                );
                            }
                        }
                    }).finally(() => {
                        setLoading(prev => ({ ...prev, loadingData: false }));
                    });
                }
            } else {
                // No localStorage data, fetch from API
                setLoading(prev => ({ ...prev, loadingData: true }));
                getStudentDataById(id).then(studentData => {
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
                        
                        // Load dropdown data after form is populated
                        if (studentData.province_id) {
                            loadDropdownDataForEditMode(
                                studentData.province_id.toString(),
                                studentData.city_id?.toString(),
                                studentData.district_id?.toString()
                            );
                        }
                    }
                }).finally(() => {
                    setLoading(prev => ({ ...prev, loadingData: false }));
                });
            }
        }
    }, [searchParams]);

    // Dropdown options state
    const [provinces, setProvinces] = useState<Province[]>([]);
    const [cities, setCities] = useState<City[]>([]);
    const [districts, setDistricts] = useState<District[]>([]);
    const [subdistricts, setSubdistricts] = useState<Subdistrict[]>([]);

    // Debug logging for state changes
    useEffect(() => {
    }, [provinces]);

    useEffect(() => {
    }, [cities]);

    useEffect(() => {
    }, [districts]);

    useEffect(() => {
    }, [subdistricts]);

    useEffect(() => {
    }, [formData]);

    // Loading states
    const [loading, setLoading] = useState({
        provinces: false,
        cities: false,
        districts: false,
        subdistricts: false,
        submitting: false,
        loadingData: false
    });

    // Error state
    const [error, setError] = useState<string | null>(null);

    // Fetch provinces on component mount
    useEffect(() => {
        fetchProvinces();
    }, []);


    // Fetch cities when province changes
    useEffect(() => {
        if (formData.provinceId) {
            fetchCities(formData.provinceId);
            
            if (isFormPopulatedRef.current && !isInitialLoadRef.current) {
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
        } else {
            setCities([]);
        }
    }, [formData.provinceId]);

    // Fetch districts when city changes
    useEffect(() => {
        if (formData.cityId) {
            fetchDistricts(formData.cityId);
            
            if (isFormPopulatedRef.current && !isInitialLoadRef.current) {
                setFormData(prev => ({
                    ...prev,
                    districtId: '',
                    subdistrictId: ''
                }));
                setDistricts([]);
                setSubdistricts([]);
            }
        } else {
            setDistricts([]);
        }
    }, [formData.cityId]);

    // Fetch subdistricts when district changes
    useEffect(() => {
        if (formData.districtId) {
            fetchSubdistricts(formData.districtId);            
            if (isFormPopulatedRef.current && !isInitialLoadRef.current) {
                setFormData(prev => ({
                    ...prev,
                    subdistrictId: ''
                }));
                setSubdistricts([]);
            }
        }
    }, [formData.districtId]);

    const fetchProvinces = async () => {
        setLoading(prev => ({ ...prev, provinces: true }));
        try {
            const data = await fetchProvincesDirect();
            
            if (data && data.statusCode === 200 && data.data && Array.isArray(data.data)) {
                setProvinces(data.data);
            } else {
                setProvinces([]);
            }
        } catch (error) {
            console.error('❌ Error fetching provinces:', error);
            setProvinces([]);
        }
        setLoading(prev => ({ ...prev, provinces: false }));
    };

    const fetchCities = async (provinceId: string): Promise<void> => {
        setLoading(prev => ({ ...prev, cities: true }));
        try {
            const data = await fetchCitiesDirect(provinceId);
            
            if (data && data.statusCode === 200 && data.data && Array.isArray(data.data)) {
                
                // Apply client-side filtering to ensure correct province filtering
                const filteredCities = data.data.filter((city: any) => {
                    // Try different possible field names for province_id
                    const cityProvinceId = city.province_id || city.provinceId || city.province?.id;
                    const match = cityProvinceId == provinceId; // Use == for type coercion
                    
                    if (!match) {
                    }
                    
                    return match;
                });
                
                setCities(filteredCities);
            } else {
                setCities([]);
            }
        } catch (error) {
            console.error('❌ Error fetching cities:', error);
            setCities([]);
        }
        setLoading(prev => ({ ...prev, cities: false }));
    };

    const fetchDistricts = async (cityId: string): Promise<void> => {
        setLoading(prev => ({ ...prev, districts: true }));
        try {
            const data = await fetchDistrictsDirect(cityId);
            
            if (data && data.statusCode === 200 && data.data && Array.isArray(data.data)) {
                
                // Apply client-side filtering to ensure correct city filtering
                const filteredDistricts = data.data.filter((district: any) => {
                    // Try different possible field names for city_id
                    const districtCityId = district.city_id || district.cityId || district.city?.id;
                    const match = districtCityId == cityId; // Use == for type coercion
                    
                    if (!match) {
                    }
                    
                    return match;
                });
                
                setDistricts(filteredDistricts);
            } else {
                setDistricts([]);
            }
        } catch (error) {
            console.error('❌ Error fetching districts:', error);
            setDistricts([]);
        }
        setLoading(prev => ({ ...prev, districts: false }));
    };

    const fetchSubdistricts = async (districtId: string) => {
        setLoading(prev => ({ ...prev, subdistricts: true }));
        try {
            const data = await fetchSubdistrictsDirect(districtId);
            
            if (data && data.statusCode === 200 && data.data && Array.isArray(data.data)) {
                setSubdistricts(data.data);
            } else {
                setSubdistricts([]);
            }
        } catch (error) {
            console.error('❌ Error fetching subdistricts:', error);
            setSubdistricts([]);
        }
        setLoading(prev => ({ ...prev, subdistricts: false }));
    };

    // Function to load all dropdown data for edit mode
    const loadDropdownDataForEditMode = async (provinceId: string, cityId?: string, districtId?: string) => {
        isInitialLoadRef.current = true;
        isFormPopulatedRef.current = true;
        
        try {
            if (provinceId) {
                await fetchCities(provinceId);
                await new Promise(resolve => setTimeout(resolve, 300));
            }
            
            // Load districts for the city
            if (cityId) {
                await fetchDistricts(cityId);
                await new Promise(resolve => setTimeout(resolve, 300));
            }
            
            // Load subdistricts for the district
            if (districtId) {
                await fetchSubdistricts(districtId);
            }
            
        } catch (error) {
            console.error('❌ Error loading dropdown data for edit mode:', error);
        } finally {
            setTimeout(() => {
                isInitialLoadRef.current = false;
            }, 500);
        }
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

    const handleSave = async (e: React.MouseEvent) => {
        e.preventDefault();
        const validationErrors = validateForm();
        if (validationErrors.length > 0) {
            setError(`Please fix the following errors:\n${validationErrors.join('\n')}`);
            return;
        }
        
        try {
            setLoading(prev => ({ ...prev, submitting: true }));
            setError(null);
            const updatedData = {
                ...editData,
                address: formData.completeAddress,
                rt: parseInt(formData.rt) || 0,
                rw: parseInt(formData.rw) || 0,
                zip_code: formData.zipCode,
                province_id: parseInt(formData.provinceId) || 0,
                city_id: parseInt(formData.cityId) || 0,
                district_id: parseInt(formData.districtId) || 0,
                sub_district_id: parseInt(formData.subdistrictId) || 0,
                province: provinces.find(p => p.id === formData.provinceId)?.province || '',
                city: cities.find(c => c.id === formData.cityId)?.city || '',
                district: districts.find(d => d.id === formData.districtId)?.district || '',
                subdistrict: subdistricts.find(s => s.id === formData.subdistrictId)?.subdistrict || ''
            };

            if (isEditMode) {
                try {
                    const accessToken = await getOrFetchAccessToken();
                    const studentId = editData?.id || searchParams.get('id');
                    
                    if (!studentId) {
                        throw new Error('No valid student ID found. Please go back to selection page and try again.');
                    }

                    const updateData = {
                        address: formData.completeAddress,
                        rt: parseInt(formData.rt) || 0,
                        rw: parseInt(formData.rw) || 0,
                        zip_code: formData.zipCode,
                        province_id: parseInt(formData.provinceId) || 0,
                        city_id: parseInt(formData.cityId) || 0,
                        district_id: parseInt(formData.districtId) || 0,
                        sub_district_id: parseInt(formData.subdistrictId) || 0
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
                        throw new Error(`Update API error: ${response.status} - ${errorText}`);
                    }

                    const editDataWithTimestamp = {
                        ...updatedData,
                        editMode: true,
                        fromSummary: true,
                        editSection: 'address',
                        timestamp: Date.now()
                    };
                    
                    localStorage.setItem('editStudentData', JSON.stringify(editDataWithTimestamp));
                    localStorage.setItem('editStudentDataTimestamp', Date.now().toString());
                    
                    router.push(`/summary?id=${studentId}`);
                    
                } catch (error) {
                    showError('Error', `Failed to update address data: ${error instanceof Error ? error.message : 'Unknown error'}`);
                }
            } else {
                try {
                    const accessToken = await getOrFetchAccessToken();
                    const currentId = sessionStorage.getItem('admissionId');
                    
                    if (!currentId) {
                        throw new Error('No admission ID found. Please complete student page first.');
                    }

                    const apiUpdateData = {
                        address: formData.completeAddress,
                        rt: parseInt(formData.rt) || 0,
                        rw: parseInt(formData.rw) || 0,
                        zip_code: formData.zipCode,
                        province_id: parseInt(formData.provinceId) || 0,
                        city_id: parseInt(formData.cityId) || 0,
                        district_id: parseInt(formData.districtId) || 0,
                        sub_district_id: parseInt(formData.subdistrictId) || 0
                    };

                    const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${currentId}`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json',
                            'access-token': accessToken
                        },
                        body: JSON.stringify(apiUpdateData),
                        mode: 'cors'
                    });

                    if (!response.ok) {
                        const errorText = await response.text();
                        console.error('Address PUT API error:', errorText);
                        throw new Error(`Failed to update address: ${response.status}`);
                    }

                    const existingData = localStorage.getItem('latestStudentData');
                    const parsedExisting = existingData ? JSON.parse(existingData) : {};
                    
                    const createdData = {
                        ...parsedExisting,
                        ...updatedData,
                        timestamp: Date.now()
                    };
                    
                    localStorage.setItem('latestStudentData', JSON.stringify(createdData));
                    localStorage.setItem('latestStudentDataTimestamp', Date.now().toString());
                    router.push(`/summary?id=${currentId}`);
                } catch (error) {
                    showError('Error', `Failed to update address data: ${error instanceof Error ? error.message : 'Unknown error'}`);
                }
            }
        } catch (error) {
            setError(error instanceof Error ? error.message : 'An error occurred');
        } finally {
            setLoading(prev => ({ ...prev, submitting: false }));
        }
    };

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validate form data
        const validationErrors = validateForm();
        if (validationErrors.length > 0) {
            setError(`Please fix the following errors:\n${validationErrors.join('\n')}`);
            return;
        }
        
        try {
            setLoading(prev => ({ ...prev, submitting: true }));
            setError(null);
            // Prepare updated data for summary page
            const updatedData = {
                ...editData,
                address: formData.completeAddress,
                rt: parseInt(formData.rt) || 0,
                rw: parseInt(formData.rw) || 0,
                zip_code: formData.zipCode,
                province_id: parseInt(formData.provinceId) || 0,
                city_id: parseInt(formData.cityId) || 0,
                district_id: parseInt(formData.districtId) || 0,
                sub_district_id: parseInt(formData.subdistrictId) || 0,
                province: provinces.find(p => p.id === formData.provinceId)?.province || '',
                city: cities.find(c => c.id === formData.cityId)?.city || '',
                district: districts.find(d => d.id === formData.districtId)?.district || '',
                subdistrict: subdistricts.find(s => s.id === formData.subdistrictId)?.subdistrict || ''
            };

            if (isEditMode) {
                try {
                    const accessToken = await getOrFetchAccessToken();
                    const studentId = editData?.id || searchParams.get('id');
                    
                    if (!studentId) {
                        throw new Error('No valid student ID found. Please go back to selection page and try again.');
                    }

                    const updateData = {
                        address: formData.completeAddress,
                        rt: parseInt(formData.rt) || 0,
                        rw: parseInt(formData.rw) || 0,
                        zip_code: formData.zipCode,
                        province_id: parseInt(formData.provinceId) || 0,
                        city_id: parseInt(formData.cityId) || 0,
                        district_id: parseInt(formData.districtId) || 0,
                        sub_district_id: parseInt(formData.subdistrictId) || 0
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
                        console.error('Update API error:', errorText);
                        throw new Error(`Update API error: ${response.status} - ${errorText}`);
                    }

                    const editDataWithTimestamp = {
                        ...updatedData,
                        editMode: true,
                        fromSummary: true,
                        editSection: 'address',
                        timestamp: Date.now()
                    };
                    
                    localStorage.setItem('editStudentData', JSON.stringify(editDataWithTimestamp));
                    localStorage.setItem('editStudentDataTimestamp', Date.now().toString());
                    
                    router.push(`/parents?edit=true&section=parents&id=${studentId}`);
                    
                } catch (error) {
                    showError('Error', `Failed to update address data: ${error instanceof Error ? error.message : 'Unknown error'}`);
                }
                
            } else {
                try {
                    const accessToken = await getOrFetchAccessToken();
                    const currentId = searchParams.get("id") || sessionStorage.getItem('admissionId');
                    
                    if (!currentId) {
                        throw new Error('No admission ID found. Please complete student page first.');
                    }

                    const apiUpdateData = {
                        address: formData.completeAddress,
                        rt: parseInt(formData.rt) || 0,
                        rw: parseInt(formData.rw) || 0,
                        zip_code: formData.zipCode,
                        province_id: parseInt(formData.provinceId) || 0,
                        city_id: parseInt(formData.cityId) || 0,
                        district_id: parseInt(formData.districtId) || 0,
                        sub_district_id: parseInt(formData.subdistrictId) || 0
                    };

                    const response = await fetch(`${getApiUrl()}/api/eduhub/v1/form?id=${currentId}`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json',
                            'access-token': accessToken
                        },
                        body: JSON.stringify(apiUpdateData),
                        mode: 'cors'
                    });

                    if (!response.ok) {
                        const errorText = await response.text();
                        console.error('Address PUT API error:', errorText);
                        throw new Error(`Failed to update address: ${response.status}`);
                    }

                    const existingData = localStorage.getItem('latestStudentData');
                    const parsedExisting = existingData ? JSON.parse(existingData) : {};
                    
                    const createdData = {
                        ...parsedExisting,
                        ...updatedData,
                        timestamp: Date.now()
                    };
                    
                    localStorage.setItem('latestStudentData', JSON.stringify(createdData));
                    localStorage.setItem('latestStudentDataTimestamp', Date.now().toString());
                    router.push(`/parents?edit=true&section=parents&id=${currentId}`);
                } catch (error) {
                    showError('Error', `Failed to update address data: ${error instanceof Error ? error.message : 'Unknown error'}`);
                }
            }
        } catch (error) {
            setError(error instanceof Error ? error.message : 'An error occurred');
        } finally {
            setLoading(prev => ({ ...prev, submitting: false }));
        }
    };

    // Validate form data
    const validateForm = () => {
        const errors: string[] = [];
        
        if (!formData.rt.trim()) errors.push('RT is required');
        if (!formData.provinceId) errors.push('Province is required');
        if (!formData.cityId) errors.push('City is required');
        if (!formData.districtId) errors.push('District is required');
        if (!formData.subdistrictId) errors.push('Subdistrict is required');
        
        return errors;
    };

    const isFormValid = () => {
        return validateForm().length === 0;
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
            <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
                <FlowBackButton className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" />
                <h1 className="text-base font-medium text-gray-800">
                    Address
                </h1>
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
                        {/* Loading State for Edit Mode */}
                        {isEditMode && loading.loadingData && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                                <div className="flex items-center gap-2">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
                                    <p className="text-yellow-800 text-sm">Loading existing address data...</p>
                                </div>
                            </div>
                        )}

                        <p className="text-[13px] text-rose-500 mb-4">* Indicates required question</p>

                        {/* Error Display */}
                        {error && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                                <div className="flex items-start gap-2">
                                    <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                    </svg>
                                    <div>
                                        <p className="text-red-800 text-sm font-medium">Please fix the following errors:</p>
                                        <div className="text-red-600 text-sm mt-1">
                                            {error.split('\n').map((line, index) => (
                                                <div key={index} className="flex items-start gap-1">
                                                    <span className="text-red-500">•</span>
                                                    <span>{line}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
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
                                        className={`appearance-none w-full rounded-md border border-gray-300 ${!formData.provinceId ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100`}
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
                                        className={`appearance-none w-full rounded-md border border-gray-300 ${!formData.cityId ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100`}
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
                                        className={`appearance-none w-full rounded-md border border-gray-300 ${!formData.districtId ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100`}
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
                                        className={`appearance-none w-full rounded-md border border-gray-300 ${!formData.subdistrictId ? 'bg-gray-50' : 'bg-white'} px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:bg-gray-100`}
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
                                <Link 
                                    href={`/candidate?edit=true&section=candidate&id=${editData?.id}`} 
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" 
                                    aria-label="Back"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                                        <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </Link>

                                <button
                                    type="button"
                                    onClick={handleSave}
                                    className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200"
                                >
                                    Save
                                </button>

                                <button
                                    type="submit"
                                    disabled={!isFormValid() || loading.submitting}
                                    className={`inline-flex px-6 h-9 items-center justify-center rounded-md text-white text-sm font-medium ${
                                        (isFormValid() && !loading.submitting)
                                            ? 'bg-blue-600 hover:bg-blue-700'
                                            : 'bg-gray-400 cursor-not-allowed'
                                    }`}
                                >
                                    {loading.submitting ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                            {isEditMode ? 'Updating...' : 'Saving...'}
                                        </>
                                    ) : (
                                        'Save & Next'
                                    )}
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
export default function AddressPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AddressPageContent />
    </Suspense>
  );
}