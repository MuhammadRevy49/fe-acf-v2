"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function BankPage() {
  const router = useRouter();

  const methods = [
    { key: "cash", label: "Cash Payment at School", hint: "" },
    { key: "permata", label: "VA Permata", hint: "" },
    { key: "maybank", label: "VA Maybank", hint: "" },
    { key: "mandiri", label: "VA Mandiri", hint: "" },
    { key: "cimb", label: "VA CIMB", hint: "" },
    { key: "bri", label: "VA BRI", hint: "" },
    { key: "bni", label: "VA BNI", hint: "" },
    { key: "ovo", label: "OVO", hint: "" },
    { key: "muamalat", label: "Bank Muamalat", hint: "" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top bar */}
      <header className="flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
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

      <main className="flex-1 grid grid-cols-1 md:grid-cols-3">
        <div className="hidden md:block bg-[#F4F6FA]" />

        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6">
            <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
              {methods.map((m, idx) => (
                <Link
                  key={m.key}
                  href="#"
                  className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-50 ${
                    idx < methods.length - 1 ? "border-b border-gray-100" : ""
                  }`}
                >
                  {/* Simple logo placeholder */}
                  <div className="h-6 w-6 rounded-sm border border-gray-300 flex items-center justify-center text-[10px] text-gray-600 bg-white">
                    {m.label.split(" ")[0].slice(0, 2)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{m.label}</p>
                    {m.hint ? (
                      <p className="text-xs text-gray-500">{m.hint}</p>
                    ) : null}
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
