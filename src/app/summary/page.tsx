"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function SummaryPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-4 border-b border-gray-200 bg-white">
                <Link href="/other" className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200" aria-label="Back">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                    <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
        <h1 className="text-base font-medium text-gray-800">Summary</h1>
      </header>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 pt-16">
        <div className="hidden md:block bg-[#F4F6FA]" />

        {/* Center Column */}
        <section className="flex justify-center">
          <div className="w-full max-w-[560px] px-5 py-6 space-y-4">
            {/* Helper to render a section */}
            <SummarySection title="School Information" actionLabel="Edit">
              <SummaryRow label="School" value="Kreativa Global Kindergarten" />
              <SummaryRow label="Interested Grade Level" value="Kindergarten 1" />
              <SummaryRow label="Academic Year" value="2022/2023" />
              <SummaryRow label="Registered By" value="Rizky Septian" />
            </SummarySection>

            <SummarySection title="Student Candidate" actionLabel="Edit">
              <SummaryRow label="Full Name" value="rizki septian" />
              <SummaryRow label="Gender" value="Male" />
              <SummaryRow label="Place of Birth" value="bandung" />
              <SummaryRow label="Birth Date" value="12/8/2025" />
              <SummaryRow label="Student Status" value="New Student" />
              <SummaryRow label="Domicile" value="PARALARING" />
              <SummaryRow label="Subdistrict" value="KERTAJAYA" />
              <SummaryRow label="Special Needs" value="-" />
              <SummaryRow label="Daily Language" value="Indonesia" />
              <SummaryRow label="Top Awards" value="-" />
            </SummarySection>

            <SummarySection title="Address" actionLabel="Edit">
              <SummaryRow label="Complete Address" value="jl simpang" />
              <SummaryRow label="RT / RW" value="3 / 8" />
              <SummaryRow label="Zip Code" value="40551" />
              <SummaryRow label="Province" value="JAWA BARAT" />
              <SummaryRow label="City" value="KAB. BANDUNG BARAT" />
              <SummaryRow label="District" value="PARALARING" />
              <SummaryRow label="Subdistrict" value="KERTAJAYA" />
            </SummarySection>

            <SummarySection title="Parents Data" actionLabel="Edit">
              <SummaryRow label="Guardian" value="-" />
              <SummaryRow label="Guardian Name" value="n/a" />
              <SummaryRow label="Guardian Job" value="PNS/BUMN/BUMD" />
              <SummaryRow label="Guardian Education" value="Master's Degree / S2" />
              <SummaryRow label="Guardian Income" value="10.000.000" />
              <SummaryRow label="Guardian Relationship" value="Father" />
              <SummaryRow label="Guardian Residency" value="Father" />
              <SummaryRow label="Father Name" value="asd" />
              <SummaryRow label="Father Job" value="PNS/BUMN/BUMD" />
              <SummaryRow label="Father Education" value="Bachelor's Degree / S1" />
              <SummaryRow label="Father Income" value="10.000.000" />
              <SummaryRow label="Father Status" value="Living" />
              <SummaryRow label="Mother Name" value="n/a" />
              <SummaryRow label="Mother Job" value="PNS/BUMN/BUMD" />
              <SummaryRow label="Mother Education" value="Elementary School / SD" />
              <SummaryRow label="Mother Income" value="0" />
              <SummaryRow label="Mother Status" value="Living" />
            </SummarySection>

            <SummarySection title="Registration Fee" actionLabel="View">
              <SummaryRow label="Admission Fee" value="Rp1,000,000" />
              <SummaryRow label="Payment Method" value="-" />
              <SummaryRow label="Payment Status" value="Incomplete" valueClass="text-rose-500" />
            </SummarySection>

            <SummarySection title="Selection Result" actionLabel="Show">
              <SummaryRow label="Psychology Test" value="Complete" valueClass="text-emerald-600" />
              <SummaryRow label="Parent Interview" value="Incomplete" valueClass="text-rose-500" />
              <SummaryRow label="Acceptance Status" value="On Progress" valueClass="text-amber-600" />
            </SummarySection>

            <SummarySection title="Document" actionLabel="Edit">
              <div className="grid grid-cols-3 gap-3 px-4 py-2 text-sm">
                <div className="col-span-1 text-gray-500">Student Picture :</div>
                <div className="col-span-2 flex items-center justify-end">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    <Image
                      src="/acfff.webp"
                      alt="Student Picture"
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 px-4 py-2 text-sm">
                <div className="col-span-1 text-gray-500">Birth Certificate :</div>
                <div className="col-span-2 flex items-center justify-end">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    <Image
                      src="/acfff.webp"
                      alt="Birth Certificate"
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-3 px-4 py-2 text-sm">
                <div className="col-span-1 text-gray-500">Family Card :</div>
                <div className="col-span-2 flex items-center justify-end">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    <Image
                      src="/acfff.webp"
                      alt="Family Card"
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 px-4 py-2 text-sm">
                <div className="col-span-1 text-gray-500">Letter of Consent :</div>
                <div className="col-span-2 flex items-center justify-end">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    <Image
                      src="/acfff.webp"
                      alt="Letter of Consent"
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </SummarySection>

            <SummarySection title="Emergency Contact" actionLabel="Edit">
              <SummaryRow label="Name:" value="Complete" valueClass="text-emerald-600" />
              <SummaryRow label="Phone:" value="Incomplete" valueClass="text-rose-500" />
              <SummaryRow label="Relationship:" value="On Progress" valueClass="text-amber-600" />
            </SummarySection>

            <SummarySection title="Other" actionLabel="Edit">
              <SummaryRow label="Medical Conditions:" value="Complete" valueClass="text-emerald-600" />
              <SummaryRow label="Allergy Details:" value="Incomplete" valueClass="text-rose-500" />
              <SummaryRow label="Pickup Service:" value="On Progress" valueClass="text-amber-600" />
            </SummarySection>


            {/* Footer actions */}
            <div className="pt-2 flex items-center gap-3">
            <Link href="/parents" className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-50" aria-label="Back">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
                  <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>

              <Link
                href="/home"
                className="inline-flex px-6 h-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200"
              >
                Save
              </Link>

              <Link
                href="/registration"
                className="inline-flex px-6 h-9 items-center justify-center rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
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

function SummarySection({
  title,
  actionLabel,
  children,
}: {
  title: string;
  actionLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
        <h2 className="text-sm font-medium text-gray-900">{title}</h2>
        {actionLabel ? (
          <button className="text-xs text-blue-600 hover:underline">{actionLabel}</button>
        ) : null}
      </div>
      <div className="divide-y divide-gray-100">
        {children}
      </div>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="grid grid-cols-3 gap-3 px-4 py-2 text-sm">
      <div className="col-span-1 text-gray-500">{label}</div>
      <div className={`col-span-2 text-gray-900 ${valueClass ?? ""}`}>{value}</div>
    </div>
  );
}
