"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function SessionCheck() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/login") return;

    // Simple check using cookies
    const checkAuth = () => {
      const cookies = document.cookie.split(';');
      const authToken = cookies.find(cookie => 
        cookie.trim().startsWith('auth-token=')
      );
      
      if (authToken) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        // Use window.location for immediate redirect to avoid NotFound flash
        window.location.href = "/login";
      }
    };

    checkAuth();
  }, [pathname]);

  return null;
}
