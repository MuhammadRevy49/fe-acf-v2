"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { useState, Suspense } from "react";
import FlowBackButton from '@/components/FlowBackButton';

function BankPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [failedImages, setFailedImages] = useState(new Set());
  
  // Get all important params
  const urlId = searchParams.get("id");
  const editMode = searchParams.get("edit");
  const section = searchParams.get("section");
  const sessionId = typeof window !== 'undefined' ? sessionStorage.getItem('admissionId') : null;
  const studentId = urlId || sessionId || '';

  const methods = [
    { 
      key: "cash", 
      label: "Cash Payment at School", 
      hint: null,
      logo: "/image/bank/cashhh.png" // atau bisa pakai icon generic
    },
    { 
      key: "permata", 
      label: "VA Permata", 
      hint: null,
      logo: "/image/bank/permat.png"
    },
    { 
      key: "maybank", 
      label: "VA Maybank", 
      hint: null,
      logo: "/image/bank/maybank.png"
    },
    { 
      key: "mandiri", 
      label: "VA Mandiri", 
      hint: null,
      logo: "/image/bank/mandiri.png"
    },
    { 
      key: "cimb", 
      label: "VA CIMB", 
      hint: null,
      logo: "/image/bank/cimb.png"
    },
    { 
      key: "bri", 
      label: "VA BRI", 
      hint: null,
      logo: "/image/bank/bri.png"
    },
    { 
      key: "bni", 
      label: "VA BNI", 
      hint: null,
      logo: "/image/bank/bni.png"
    },
    { 
      key: "ovo", 
      label: "OVO", 
      hint: null,
      logo: "/image/bank/ovo.jpeg"
    },
    { 
      key: "muamalat", 
      label: "Bank Muamalat", 
      hint: null,
      logo: "/image/bank/muamalat.jpeg"
    },
  ];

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
              {methods.map((m, idx) => {
                const params = new URLSearchParams();
                params.set('payment', m.key);
                params.set('method', m.label);
                
                if (studentId) params.set('id', studentId);
                
                if (editMode) params.set('edit', editMode);
                if (section) params.set('section', section);
                
                const targetUrl = `/registration?${params.toString()}`;                
                return (
                <Link
                  key={m.key}
                  href={targetUrl}
                  className={`flex items-center gap-5 px-4 py-5 hover:bg-gray-50 ${
                    idx < methods.length - 1 ? "border-b border-gray-100" : ""
                  }`}
                >
                  {/* Bank logo image */}
                  <div className="h-16 w-20 rounded-sm border border-gray-200 overflow-hidden bg-white flex items-center justify-center">
                    {m.logo && !failedImages.has(m.key) ? (
                      <Image
                        src={m.logo}
                        alt={`${m.label} logo`}
                        width={72}
                        height={56}
                        className="object-contain"
                        onError={() => {
                          setFailedImages(prev => new Set([...prev, m.key]));
                        }}
                      />
                    ) : (
                      // Fallback text
                      <div className="h-full w-full flex items-center justify-center text-sm text-gray-600 bg-gray-50">
                        {m.label.split(" ")[0].slice(0, 2)}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{m.label}</p>
                    {m.hint && (
                      <p className="text-xs text-gray-500">{m.hint}</p>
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