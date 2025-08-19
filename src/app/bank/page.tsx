"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useState } from "react";

export default function BankPage() {
  const router = useRouter();
  const [failedImages, setFailedImages] = useState(new Set());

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
        <h1 className="text-base font-medium text-gray-800">Payment Method</h1>
      </header>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 pt-16">
        <div className="hidden md:block bg-[#F4F6FA]" />

        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6">
            <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
              {methods.map((m, idx) => (
                <Link
                  key={m.key}
                  href={`/registration?payment=${m.key}&method=${m.label}`}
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
              ))}
            </div>
          </div>
        </section>

        <div className="hidden md:block bg-[#F4F6FA]" />
      </main>
    </div>
  );
}