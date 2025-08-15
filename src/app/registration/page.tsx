"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegistrationFeePage() {
  const router = useRouter();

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
        <h1 className="text-base font-medium text-gray-800">Registration Fee</h1>
      </header>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-3">
        <div className="hidden md:block bg-[#F4F6FA]" />

        {/* Center column */}
        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6 space-y-5">
            {/* Summary list */}
            <div className="bg-white rounded-md border border-gray-200 divide-y divide-gray-200">
              <SummaryLine label="Registration Number" value="null" />
              <SummaryLine label="Student Candidate Name" value="null" />
              <SummaryLine label="Father's / Guardian's Name" value="null" />
              <div className="flex items-center justify-between px-3 py-2 text-sm">
                <span className="text-gray-700">Admission Fee</span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-900">Rp0</span>
                  <button
                    type="button"
                    className="text-xs text-blue-600 hover:underline"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText("Rp0");
                      } catch {
                        /* noop */
                      }
                    }}
                  >
                    copy
                  </button>
                </div>
              </div>
              <SummaryLine label="Payment Status" valueNode={<span className="text-rose-500">Incomplete</span>} />
            </div>

            {/* Important Information */}
            <div className="rounded-md border border-amber-300 bg-amber-50">
              <div className="px-4 py-2 border-b border-amber-200">
                <p className="text-[13px] font-semibold text-amber-700">Important Information</p>
              </div>
              <div className="px-4 py-3 text-[12px] leading-relaxed text-amber-800">
                <p>
                  Applicants are declared valid and will be processed if they
                  have made payment of admission fee. For cash payments through
                  the Administration, service hours are open Monday - Friday
                  08:00 AM - 04:00 PM. For payment by transfer, please transfer
                  to the account number that will be informed on the following
                  page.
                </p>
                <p className="mt-3 font-medium">
                  Registration and psychological test fees Rp0
                </p>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-sm font-medium text-gray-800">
                Payment Method
              </label>
              <p className="text-[11px] text-gray-500 mt-0.5">Metode Pembayaran</p>
              <div className="relative mt-2">
                <select
                  className="appearance-none w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "transfer" || value === "virtual") {
                      router.push("/bank");
                    }
                  }}
                >
                  <option value="">Choose</option>
                  <option value="cash">Cash</option>
                  <option value="transfer">Bank Transfer</option>
                  <option value="virtual">Virtual Account</option>
                </select>
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                    <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
            </div>

            {/* Help box */}
            <div className="rounded-md border border-blue-200 bg-blue-50 px-4 py-3">
              <p className="text-[12px] text-gray-800 font-medium mb-1">Butuh Bantuan ?</p>
              <p className="text-[12px] text-gray-600">
                Jika mengalami kendala, hubungi wa
              </p>
              <p className="text-[12px] text-blue-700 underline">085186689140</p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => router.back()}
                className="inline-flex px-5 h-9 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-800 text-sm font-medium hover:bg-gray-50"
              >
                Back
              </button>
              <Link
                href="/document"
                className="inline-flex px-5 h-9 items-center justify-center rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                Next
              </Link>
            </div>
          </div>
        </section>

        <div className="hidden md:block bg-[#F4F6FA]" />
      </main>
    </div>
  );
}

function SummaryLine({
  label,
  value,
  valueNode,
}: {
  label: string;
  value?: string;
  valueNode?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between px-3 py-2 text-sm">
      <span className="text-gray-700">{label}</span>
      <span className="text-gray-900">{valueNode ?? value}</span>
    </div>
  );
}
