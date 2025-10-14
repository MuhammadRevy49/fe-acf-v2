"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { getApiUrl, getSsoToken, loginUserNew } from "@/utils/api-config";

export default function Home() {
  const { data: session, status } = useSession();
  
  // Auto create user after SSO login
  useEffect(() => {
    // Only proceed if user is authenticated
    if (status !== 'authenticated' || !session?.user) {
      return;
    }
    
    const createUserAfterLogin = async () => {
      try {
        const user = session.user;
        
        if (!user?.email) {
          return;
        }
        
        // Check if user already exists in localStorage
        const existingUser = localStorage.getItem('debug_user_data');
        if (existingUser) {
          return;
        }
        
        // Create new user with SSO data
        const userCreateData = {
          fullname: user.name || 'User',
          email: user.email,
          phone: '628123456789', // Default phone number
          id_google: user.id || `google_${Date.now()}`, // Generate ID if not available
          picture_url: user.image || ''
        };
        
        const result = await loginUserNew(userCreateData);
        
        if (result.success) {
          if (result.existingUser) {
            // Silent handling for existing user - no logs needed
          } else {
            console.log('✅ New user created successfully');
          }
          // User exists or created successfully - access token already logged in loginUserNew
        }
      } catch (error) {
        // Silent error handling
      }
    };
    
    // Run after a short delay to ensure SSO session is ready
    const timeoutId = setTimeout(createUserAfterLogin, 1000);
    
    return () => clearTimeout(timeoutId);
  }, [status, session]);

  return (
    <div className="min-h-screen flex-col bg-gray-50">
      {/* Header dengan logo dan Welcome - full width */}
      <div className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-3 border-b border-gray-200 bg-white">
        <div className="h-8 flex items-center">
          <Image
            src="/acf1.png"
            alt="ACF Logo"
            width={250}
            height={50}
            className="h-12 w-auto object-contain"
            priority
          />
        </div>
        <h1 className="text-lg font-medium text-gray-800">Welcome</h1>
      </div>

      {/* Main content - centered with max width */}
      <div className="flex justify-center px-4 pt-16">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-t-2xl shadow-sm border border-gray-100 border-b-0 overflow-hidden min-h-screen">

            {/* Profile section */}
            <div className="p-5">
              <div className="mb-6">
                {/* Profile image - foto pria berkacamata full width */}
                <div className="w-full h-48 bg-gray-200 rounded-lg overflow-hidden">
                  <Image
                    src="/acfff.webp"
                    alt="M. Yarga Permana, PhD - Chairman of the Board"
                    width={400}
                    height={200}
                    className="w-full h-full object-cover"
                    priority
                  />
                </div>
              </div>

              {/* Main heading */}
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Indonesia Juara Admission
              </h2>

              {/* Description */}
              <div className="space-y-3 mb-6">
                <p className="text-sm text-gray-700 leading-relaxed">
                  The Indonesia Juara Foundation oversees Juara School and Kreativa Global School. Our vision: fostering a generation of excellence, creativity, and global competitiveness. Sekolah Juara is a bilingual Islamic school with core values of the quran, character, and academics. Likewise, Kreativa Global School is an international school emphasizing spirituality, academics excellence, and strong character. Come and join us!
                </p>

                <p className="text-xs text-gray-500 italic leading-relaxed">
                  Yayasan Indonesia Juara menaungi Sekolah Juara dan Kreativa Global School. Visi kami mencetak generasi yang unggul, kreatif, dan berdaya saing global. Sekolah Juara adalah sekolah Islam bilingual dengan nilai-nilai al-quran, akhlaq, dan akademik. Sedangkan Kreativa Global School merupakan sekolah internasional dengan fokus pada nilai-nilai spiritualitas, akademik, dan pembentukan karakter yang kuat. Ayo bergabung bersama kami!
                </p>
              </div>
            </div>

            {/* Note section */}
            <div className="border-t border-gray-100 px-5 py-4 pb-8">
              <h3 className="text-base font-medium text-gray-900 mb-2">Note</h3>
              <p className="text-sm text-gray-600 mb-5 leading-relaxed">
                If you have difficulty filling in this form below, please contact whatsapp{" "}
                <Link href="https://wa.me/6283879936397" className="font-medium text-blue-600">083879936397</Link>.
              </p>

              {/* Buttons */}
              <div className="flex gap-3">
                <Link href="/logout" className="flex-1 py-2.5 bg-gray-100 text-center  hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors">
                  Logout
                </Link>
                <Link href="/selection" className="flex-1 inline-flex items-center justify-center py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium tracking-wide text-center transition-colors">
                  Next
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}