"use client";

import { useEffect } from "react";
import { signOut } from "next-auth/react";
import { getImageCache } from "@/utils/image-cache";

export default function LogoutPage() {
  useEffect(() => {
    const handleLogout = async () => {
      try {
        // Clear image cache
        const cache = await getImageCache();
        await cache.clearAll();
        
        // Clear localStorage
        localStorage.clear();
        
        // Clear sessionStorage
        sessionStorage.clear();
      } catch (error) {
        console.error('Error clearing cache on logout:', error);
      } finally {
        // Sign out from NextAuth
        signOut({ 
          callbackUrl: "/login"
        });
      }
    };
    
    handleLogout();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Logging out...</p>
      </div>
    </div>
  );
}
