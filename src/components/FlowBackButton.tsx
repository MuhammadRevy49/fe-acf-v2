"use client";

import { useRouter } from "next/navigation";
import { getPreviousPath } from "@/utils/flow";

interface FlowBackButtonProps {
  className?: string;
}

export default function FlowBackButton({ className = "" }: FlowBackButtonProps) {
  const router = useRouter();

  const handleBack = () => {
    // Include query params to detect edit mode
    const currentPath = window.location.pathname + window.location.search;
    const prevPath = getPreviousPath(currentPath);
    if (prevPath) {
      router.push(prevPath);
    } else {
      router.push("/home");
    }
  };

  return (
    <button
      aria-label="Back"
      onClick={handleBack}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors ${className}`}
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-gray-700">
        <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}