"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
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

// Component that uses useSearchParams
function AddressPageContent() {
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
    const [editData, setEditData] = useState<any>(null);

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
                setEditData(studentData);
                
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
            setEditData({ id: studentId });
            
            setLoading(prev => ({ ...prev, loadingData: true }));
            getStudentDataById(studentId).then(studentData => {
                if (studentData) {
                    console.log('🔥 Loaded student data from API:', studentData);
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
                    
                    // Load dropdown data after form is populated
                    if (studentData.province_id) {
                        loadDropdownDataForEditMode(
                            studentData.province_id.toString(),
                            studentData.city_id?.toString(),
                            studentData.district_id?.toString()
                        );
                    }
                } else {
                    console.log('❌ No student data available from API');
                }
            }).finally(() => {
                setLoading(prev => ({ ...prev, loadingData: false }));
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
                    
                    console.log('🔥 Setting form data for edit mode:', formDataToSet);
                    setFormData(prev => ({
                        ...prev,
                        ...formDataToSet
                    }));
                    
                    // Load dropdown data after form is populated
                    if (formDataToSet.provinceId) {
                        loadDropdownDataForEditMode(
                            formDataToSet.provinceId,
                            formDataToSet.cityId,
                            formDataToSet.districtId
                        );
                    }
                } catch (error) {
                    console.error('❌ Error parsing localStorage data:', error);
                }
            }
        }
    }, [searchParams]);

    // Check for edit mode from localStorage and URL params
    useEffect(() => {
        const edit = searchParams.get('edit');
        const id = searchParams.get('id');
        
        if (edit === 'true' && id) {
            console.log('🔥 Edit mode detected from URL params, ID:', id);
            setIsEditMode(true);
            setEditData({ id: id });
            
            // First try to load from localStorage
            const editStudentData = localStorage.getItem('editStudentData');
            if (editStudentData) {
                try {
                    const data = JSON.parse(editStudentData);
                    setEditData(data);
                    console.log('🔥 Edit mode - loaded data from localStorage:', data);
                    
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
                    console.log('🔥 Trying to fetch from API as fallback...');
                    setLoading(prev => ({ ...prev, loadingData: true }));
                    getStudentDataById(id).then(studentData => {
                        if (studentData) {
                            console.log('🔥 Loaded student data from API as fallback:', studentData);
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
                console.log('🔥 No localStorage data, fetching from API...');
                setLoading(prev => ({ ...prev, loadingData: true }));
                getStudentDataById(id).then(studentData => {
                    if (studentData) {
                        console.log('🔥 Loaded student data from API:', studentData);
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
        console.log('🔥 Provinces state updated:', provinces);
    }, [provinces]);

    useEffect(() => {
        console.log('🔥 Cities state updated:', cities);
    }, [cities]);

    useEffect(() => {
        console.log('🔥 Districts state updated:', districts);
    }, [districts]);

    useEffect(() => {
        console.log('🔥 Subdistricts state updated:', subdistricts);
    }, [subdistricts]);

    useEffect(() => {
        console.log('🔥 FormData state updated:', formData);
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

    // Load dropdown data when form data is populated in edit mode
    useEffect(() => {
        if (isEditMode && formData.provinceId && !loading.loadingData) {
            console.log('🔥 Loading cities for edit mode with province:', formData.provinceId);
            fetchCities(formData.provinceId);
        }
    }, [isEditMode, formData.provinceId, loading.loadingData]);

    useEffect(() => {
        if (isEditMode && formData.cityId && !loading.loadingData && !loading.cities) {
            console.log('🔥 Loading districts for edit mode with city:', formData.cityId);
            fetchDistricts(formData.cityId);
        }
    }, [isEditMode, formData.cityId, loading.loadingData, loading.cities]);

    useEffect(() => {
        if (isEditMode && formData.districtId && !loading.loadingData && !loading.districts) {
            console.log('🔥 Loading subdistricts for edit mode with district:', formData.districtId);
            fetchSubdistricts(formData.districtId);
        }
    }, [isEditMode, formData.districtId, loading.loadingData, loading.districts]);

    // Fetch cities when province changes
    useEffect(() => {
        if (formData.provinceId) {
            console.log('🔥🔥🔥 PROVINCE CHANGED - Fetching cities for province:', formData.provinceId);
            console.log('🔥 Province ID type:', typeof formData.provinceId);
            console.log('🔥 Province ID value:', formData.provinceId);
            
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
        } else {
            console.log('🔥 No province ID selected, clearing cities');
            setCities([]);
        }
    }, [formData.provinceId]);

    // Fetch districts when city changes
    useEffect(() => {
        if (formData.cityId) {
            console.log('🔥🔥🔥 CITY CHANGED - Fetching districts for city:', formData.cityId);
            console.log('🔥 City ID type:', typeof formData.cityId);
            console.log('🔥 City ID value:', formData.cityId);
            
            fetchDistricts(formData.cityId);
            
            // Reset dependent dropdowns
            setFormData(prev => ({
                ...prev,
                districtId: '',
                subdistrictId: ''
            }));
            setDistricts([]);
            setSubdistricts([]);
        } else {
            console.log('🔥 No city ID selected, clearing districts');
            setDistricts([]);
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
            console.log('🔥 Fetching provinces...');
            const data = await fetchProvincesDirect();
            console.log('🔥 Provinces API response:', data);
            
            if (data && data.statusCode === 200 && data.data && Array.isArray(data.data)) {
                console.log('✅ Setting provinces data:', data.data);
                setProvinces(data.data);
            } else {
                console.log('⚠️ Invalid provinces response:', data);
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
            console.log('🔥 Fetching cities for province:', provinceId);
            const data = await fetchCitiesDirect(provinceId);
            console.log('🔥 Cities API response:', data);
            
            if (data && data.statusCode === 200 && data.data && Array.isArray(data.data)) {
                console.log('✅ Raw cities data:', data.data);
                
                // Apply client-side filtering to ensure correct province filtering
                const filteredCities = data.data.filter((city: any) => {
                    // Try different possible field names for province_id
                    const cityProvinceId = city.province_id || city.provinceId || city.province?.id;
                    const match = cityProvinceId == provinceId; // Use == for type coercion
                    
                    if (!match) {
                        console.log('🔥 Filtering out city:', city.city, 'province_id:', cityProvinceId, 'expected:', provinceId);
                    }
                    
                    return match;
                });
                
                console.log('✅ Filtered cities for province', provinceId, ':', filteredCities);
                setCities(filteredCities);
            } else {
                console.log('⚠️ Invalid cities response:', data);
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
            console.log('🔥 Fetching districts for city:', cityId);
            const data = await fetchDistrictsDirect(cityId);
            console.log('🔥 Districts API response:', data);
            
            if (data && data.statusCode === 200 && data.data && Array.isArray(data.data)) {
                console.log('✅ Raw districts data:', data.data);
                
                // Apply client-side filtering to ensure correct city filtering
                const filteredDistricts = data.data.filter((district: any) => {
                    // Try different possible field names for city_id
                    const districtCityId = district.city_id || district.cityId || district.city?.id;
                    const match = districtCityId == cityId; // Use == for type coercion
                    
                    if (!match) {
                        console.log('🔥 Filtering out district:', district.district, 'city_id:', districtCityId, 'expected:', cityId);
                    }
                    
                    return match;
                });
                
                console.log('✅ Filtered districts for city', cityId, ':', filteredDistricts);
                setDistricts(filteredDistricts);
            } else {
                console.log('⚠️ Invalid districts response:', data);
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
            console.log('🔥 Fetching subdistricts for district:', districtId);
            const data = await fetchSubdistrictsDirect(districtId);
            console.log('🔥 Subdistricts API response:', data);
            
            if (data && data.statusCode === 200 && data.data && Array.isArray(data.data)) {
                console.log('✅ Setting subdistricts data:', data.data);
                setSubdistricts(data.data);
            } else {
                console.log('⚠️ Invalid subdistricts response:', data);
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
        console.log('🔥 Loading dropdown data for edit mode:', { provinceId, cityId, districtId });
        
        try {
            // Load cities for the province first
            if (provinceId) {
                console.log('🔥 Step 1: Loading cities for province:', provinceId);
                await fetchCities(provinceId);
                
                // Wait a bit for cities to load
                await new Promise(resolve => setTimeout(resolve, 500));
            }
            
            // Load districts for the city
            if (cityId) {
                console.log('🔥 Step 2: Loading districts for city:', cityId);
                await fetchDistricts(cityId);
                
                // Wait a bit for districts to load
                await new Promise(resolve => setTimeout(resolve, 500));
            }
            
            // Load subdistricts for the district
            if (districtId) {
                console.log('🔥 Step 3: Loading subdistricts for district:', districtId);
                await fetchSubdistricts(districtId);
            }
            
            console.log('✅ All dropdown data loaded for edit mode');
        } catch (error) {
            console.error('❌ Error loading dropdown data for edit mode:', error);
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

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log('🔥 Address form submitted');
        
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
                // Add province, city, district, subdistrict names from selected options
                province: provinces.find(p => p.id === formData.provinceId)?.province || '',
                city: cities.find(c => c.id === formData.cityId)?.city || '',
                district: districts.find(d => d.id === formData.districtId)?.district || '',
                subdistrict: subdistricts.find(s => s.id === formData.subdistrictId)?.subdistrict || ''
            };

            if (isEditMode) {
                // In edit mode, update the data to database and go back to summary
                console.log('🔥 Edit mode - updating address data to database and returning to summary');
                
                try {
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

                    // Get student ID from editData or URL params as fallback
                    const studentId = editData?.id || searchParams.get('id');
                    
                    if (!studentId) {
                        throw new Error('No valid student ID found. Please go back to selection page and try again.');
                    }
                    
                    if (studentId === 'dummy-123') {
                        throw new Error('Cannot update dummy data via API. Please go back to selection page and select a real student first.');
                    }
                    
                    console.log('🔥 ADDRESS - Using student ID:', studentId);
                    
                    // Prepare data for API update
                    const updateData = {
                        id: studentId, // Required field for API
                        address: formData.completeAddress,
                        rt: parseInt(formData.rt) || 0,
                        rw: parseInt(formData.rw) || 0,
                        zip_code: formData.zipCode,
                        province_id: parseInt(formData.provinceId) || 0,
                        city_id: parseInt(formData.cityId) || 0,
                        district_id: parseInt(formData.districtId) || 0,
                        sub_district_id: parseInt(formData.subdistrictId) || 0
                    };

                    console.log('🔥 Sending address update data to API:', updateData);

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

                    console.log('🔥 Update API response status:', response.status);

                    if (!response.ok) {
                        const errorText = await response.text();
                        console.error('❌ Update API error:', errorText);
                        throw new Error(`Update API error: ${response.status} - ${errorText}`);
                    }

                    const result = await response.json();
                    console.log('✅ Address data updated successfully:', result);

                    // Save updated data to localStorage for summary page to pick up
                    const editDataWithTimestamp = {
                        ...updatedData,
                        editMode: true,
                        fromSummary: true,
                        editSection: 'address',
                        timestamp: Date.now()
                    };
                    
                    localStorage.setItem('editStudentData', JSON.stringify(editDataWithTimestamp));
                    localStorage.setItem('editStudentDataTimestamp', Date.now().toString());
                    
                    console.log('✅ Updated address data saved to localStorage');
                    
                    // Show success message
                    alert('Address data updated successfully!');
                    
                    // Navigate back to summary with timestamp to force refresh
                    router.push(`/summary?id=${studentId}&refresh=${Date.now()}`);
                    
                } catch (error) {
                    console.error('❌ Error updating address data:', error);
                    alert(`Failed to update address data: ${error instanceof Error ? error.message : 'Unknown error'}`);
                }
                
            } else {
                // In create mode, save data and go to next page
                console.log('🔥 Create mode - saving address data and going to next page');
                
                // For create mode, we still save to localStorage since address is part of the complete student form
                // The actual API submission happens at the student page level
                const createdData = {
                    ...updatedData,
                    editMode: false,
                    fromSummary: false,
                    timestamp: Date.now()
                };
                
                localStorage.setItem('latestStudentData', JSON.stringify(createdData));
                localStorage.setItem('latestStudentDataTimestamp', Date.now().toString());
                
                // Navigate to next page
                router.push('/parents');
            }
        } catch (error) {
            console.error('❌ Error in address form submission:', error);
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
        <div className="min-h-screen flex flex-col bg-white">
            {/* Top bar */}
            <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
                <Link 
                    href={isEditMode ? `/summary?id=${editData?.id}` : "/candidate"} 
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" 
                    aria-label="Back"
                >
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
                        {/* Loading State for Edit Mode */}
                        {isEditMode && loading.loadingData && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                                <div className="flex items-center gap-2">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
                                    <p className="text-yellow-800 text-sm">Loading existing address data...</p>
                                </div>
                            </div>
                        )}

                        {/* Edit Mode Info */}
                        {isEditMode && !loading.loadingData && (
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
                                <Link 
                                    href={isEditMode ? `/summary?id=${editData?.id}` : "/candidate"} 
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" 
                                    aria-label="Back"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                                        <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </Link>

                                <button
                                    type="button"
                                    onClick={() => {
                                        const currentId = editData?.id || searchParams.get('id');
                                        router.push(isEditMode ? `/summary?id=${currentId}` : '/candidate');
                                    }}
                                    className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200"
                                >
                                    {isEditMode ? 'Update Address' : 'Save'}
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
                                        isEditMode ? 'Save & Back to Summary' : 'Save & Next'
                                    )}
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

// Main component with Suspense wrapper
export default function AddressPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AddressPageContent />
    </Suspense>
  );
}