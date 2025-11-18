"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import FlowBackButton from '@/components/FlowBackButton';
import { getApiUrl, getOrFetchAccessToken } from "@/utils/api-config";

function BankPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [failedImages, setFailedImages] = useState(new Set());
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  
  // Get all important params
  const urlId = searchParams.get("id");
  const editMode = searchParams.get("edit");
  const section = searchParams.get("section");
  const sessionId = typeof window !== 'undefined' ? sessionStorage.getItem('admissionId') : null;
  const studentId = urlId || sessionId || '';

  // Fetch student data to get school_id
  useEffect(() => {
    const fetchStudentData = async () => {
      if (!studentId) {
        setIsLoading(false);
        return;
      }

      // Try to use cached data first
      try {
        const cachedData = localStorage.getItem('cachedStudentData');
        const cachedTimestamp = localStorage.getItem('cachedStudentDataTimestamp');
        
        if (cachedData && cachedTimestamp) {
          const now = Date.now();
          const cacheAge = now - parseInt(cachedTimestamp);
          const MAX_CACHE_AGE = 5 * 60 * 1000; // 5 minutes
          
          if (cacheAge < MAX_CACHE_AGE) {
            const studentData = JSON.parse(cachedData);
            if (studentData?.school_id) {
              console.log('✅ Using cached student data');
              setSchoolId(studentData.school_id.toString());
              return;
            }
          }
        }
      } catch (error) {
        console.log('Cache read failed, fetching from API');
      }

      // Fallback: fetch from API if no valid cache
      try {
        const accessToken = await getOrFetchAccessToken();
        const response = await fetch(
          `${getApiUrl()}/api/eduhub/v1/form?id=${encodeURIComponent(studentId)}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'access-token': accessToken
            },
            mode: 'cors'
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        const studentData = result.statusCode === 200 ? result.data : (result.data || result);
        
        if (studentData?.school_id) {
          setSchoolId(studentData.school_id.toString());
          // Cache the data for future use
          localStorage.setItem('cachedStudentData', JSON.stringify(studentData));
          localStorage.setItem('cachedStudentDataTimestamp', Date.now().toString());
        }
      } catch (error) {
        console.error('❌ Error fetching student data:', error);
      }
    };

    fetchStudentData();
  }, [studentId]);

  // Fetch payment methods from API based on school_id
  useEffect(() => {
    const fetchPaymentMethods = async () => {
      if (!schoolId) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const accessToken = await getOrFetchAccessToken();
        const response = await fetch(
          `${getApiUrl()}/api/eduhub/v1/payment_method?school_ids=${schoolId}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'access-token': accessToken
            },
            mode: 'cors'
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        const methods = result.data || result;
        
        if (Array.isArray(methods)) {
          setPaymentMethods(methods);
        }
      } catch (error) {
        console.error('❌ Error fetching payment methods:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPaymentMethods();
  }, [schoolId]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
                <FlowBackButton className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" />
        <h1 className="text-base font-medium text-gray-800">Payment Method</h1>
      </header>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 pt-16">
        <div className="hidden md:block bg-[#F4F6FA]" />

        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6">
            <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
              {paymentMethods.map((m, idx) => {
                // Handle API structure
                const methodKey = m.id || m.name?.toLowerCase().replace(/\s+/g, '_');
                const methodLabel = m.payment_method || m.name;
                // Use url_logo from API (url_logo field from payment method table)
                const methodLogo = m.url_logo || null;
                
                const params = new URLSearchParams();
                params.set('payment', methodKey);
                params.set('method', methodLabel);
                if (m.id) params.set('payment_method_id', m.id.toString());
                
                if (studentId) params.set('id', studentId);
                
                if (editMode) params.set('edit', editMode);
                if (section) params.set('section', section);
                
                const targetUrl = `/registration?${params.toString()}`;                
                return (
                <Link
                  key={methodKey}
                  href={targetUrl}
                  className={`flex items-center gap-5 px-4 py-5 hover:bg-gray-50 ${
                    idx < paymentMethods.length - 1 ? "border-b border-gray-100" : ""
                  }`}
                >
                  {/* Bank logo image */}
                  <div className="h-16 w-20 rounded-sm border border-gray-200 overflow-hidden bg-white flex items-center justify-center">
                    {methodLogo && !failedImages.has(methodKey) ? (
                      <img
                        src={methodLogo}
                        alt={`${methodLabel} logo`}
                        className="w-full h-full object-contain"
                        onError={() => {
                          setFailedImages(prev => new Set([...prev, methodKey]));
                        }}
                      />
                    ) : (
                      // Fallback text
                      <div className="h-full w-full flex items-center justify-center text-sm text-gray-600 bg-gray-50">
                        {methodLabel.split(" ")[0].slice(0, 2)}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{methodLabel}</p>
                    {m.description && (
                      <p className="text-xs text-gray-500">{m.description}</p>
                    )}
                  </div>
                </Link>
                );
              })}
            </div>
          </div>
        </section>

        <div className="hidden md:block bg-[#F4F6FA]" />
      </main>
    </div>
  );
}

export default function BankPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    }>
      <BankPageContent />
    </Suspense>
  );
}