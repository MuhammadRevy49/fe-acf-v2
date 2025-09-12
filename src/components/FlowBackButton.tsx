"use client";

import { usePathname, useRouter } from "next/navigation";
import { getPreviousPath } from "@/utils/flow";

export default function FlowBackButton({
  className = "inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200",
  ariaLabel = "Back",
}: {
  className?: string;
  ariaLabel?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const handleBack = () => {
    const current = pathname || "";
    const prev = getPreviousPath(current);
    
    // Debug logging
    console.log('FlowBackButton - Current:', current, 'Previous:', prev);
    
    // Force navigation - always go somewhere
    if (prev && prev !== current) {
      console.log('Navigating to:', prev);
      try {
        router.push(prev);
        // Fallback: if router.push doesn't work, use window.location
        setTimeout(() => {
          if (window.location.pathname === current) {
            console.log('Router.push failed, using window.location');
            window.location.href = prev;
          }
        }, 100);
      } catch (error) {
        console.error('Router push error:', error);
        window.location.href = prev;
      }
    } else {
      console.log('Fallback navigation to /registration');
      try {
        router.push("/registration");
        setTimeout(() => {
          if (window.location.pathname === current) {
            console.log('Router.push failed, using window.location');
            window.location.href = "/registration";
          }
        }, 100);
      } catch (error) {
        console.error('Router push error:', error);
        window.location.href = "/registration";
      }
    }
  };

  return (
    <button
      aria-label={ariaLabel}
      onClick={handleBack}
      className={className}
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
  );
}


