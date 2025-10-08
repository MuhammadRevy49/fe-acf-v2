"use client";

import Image from "next/image";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { useEffect } from "react";
import { loginUserNew, getApiUrl, getSsoToken } from "@/utils/api-config";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Handle user creation and access token after SSO login
  useEffect(() => {
    // If user is already logged in, redirect to home
    if (status === 'authenticated' && session?.user) {
      router.push('/home');
      return;
    }
    
    // Don't do anything if still loading or not authenticated
    if (status === 'loading' || status === 'unauthenticated') {
      return;
    }
  }, [status, session, router]);

  return (
    <div className="relative min-h-screen">
      {/* Split background */}
      <div aria-hidden className="absolute inset-0 grid grid-cols-2">
        <div className="bg-[#f9ae86]" />
        <div className="bg-[#b79de1]" />
      </div>

      {/* Corner logos */}
      <div className="absolute  top-6 z-50">
        <Link
          href="https://talentajuara.sch.id/id/beranda/"
          target="_blank"
          rel="noopener noreferrer"
          className="block hover:opacity-80 transition-opacity"
        >
          <Image
            src="/sjk1.png"
            alt="Right logo"
            width={100}
            height={100}
            priority
            className="cursor-pointer"
          />
        </Link>
      </div>
      <div className="absolute right-1 top-6 z-50">
        <Image
          src="/acf1.png"
          alt="Right logo"
          width={100}
          height={100}
          priority
          className="cursor-pointer"
          unoptimized
        />
      </div>

      {/* Centered card */}
      <div className="relative z-10 flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl sm:p-8">
          <p className="text-sm text-gray-600">Welcome to Admission</p>
          <h1 className="mt-1 text-3xl font-semibold text-gray-900">Sign in</h1>
          <p className="mt-3 text-sm text-gray-400">Enter your email address</p>

          <button
            onClick={() => signIn("google", { callbackUrl: "/home" })}
            className="mt-6 inline-flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-700 shadow-sm transition hover:border-gray-300 hover:bg-gray-50 active:bg-gray-100"
          >
            <Image src="/google.svg" alt="Google" width={40} height={40} />
            <span className="font-medium">Login with Google</span>
          </button>
        </div>
      </div>

      {/* Powered by */}
      <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2">
        <div className="flex items-center gap-3 text-white/90">
          <span className="text-sm">Powered by</span>
          <Image src="/ij.png" alt="IJ logo" width={40} height={40} />
        </div>
      </div>

    </div>
  );
}
