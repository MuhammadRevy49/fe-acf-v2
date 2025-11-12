"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  email: string;
  name: string;
  image?: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    isLoading: true,
    error: null
  });
  
  const router = useRouter();

  useEffect(() => {
    const validateToken = async () => {
      try {
        setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
        
        const response = await fetch('/api/auth/validate', {
          method: 'GET',
          credentials: 'include', // Include cookies
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();

        if (response.ok && data.isValid) {
          setAuthState({
            isAuthenticated: true,
            user: data.user,
            isLoading: false,
            error: null
          });
        } else {
          setAuthState({
            isAuthenticated: false,
            user: null,
            isLoading: false,
            error: data.message || 'Authentication failed'
          });
          
          // Redirect to login if not already there
          if (window.location.pathname !== '/login') {
            router.push('/login');
          }
        }
      } catch (error) {
        setAuthState({
          isAuthenticated: false,
          user: null,
          isLoading: false,
          error: 'Network error during authentication'
        });
        
        // Redirect to login on error
        if (window.location.pathname !== '/login') {
          router.push('/login');
        }
      }
    };

    validateToken();
  }, [router]);

  const logout = async () => {
    try {
      // Clear image cache before logout
      const { getImageCache } = await import('@/utils/image-cache');
      const cache = await getImageCache();
      await cache.clearAll();
      
      // Clear localStorage
      localStorage.clear();
      
      // Clear sessionStorage
      sessionStorage.clear();
      
      // Call logout API to clear server-side session
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      // Clear local state and redirect
      setAuthState({
        isAuthenticated: false,
        user: null,
        isLoading: false,
        error: null
      });
      router.push('/login');
    }
  };

  const refreshAuth = async () => {
    const validateToken = async () => {
      try {
        const response = await fetch('/api/auth/validate', {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();

        if (response.ok && data.isValid) {
          setAuthState({
            isAuthenticated: true,
            user: data.user,
            isLoading: false,
            error: null
          });
          return true;
        } else {
          setAuthState({
            isAuthenticated: false,
            user: null,
            isLoading: false,
            error: data.message || 'Authentication failed'
          });
          return false;
        }
      } catch (error) {
        setAuthState({
          isAuthenticated: false,
          user: null,
          isLoading: false,
          error: 'Network error during authentication'
        });
        return false;
      }
    };

    return await validateToken();
  };

  return {
    ...authState,
    logout,
    refreshAuth
  };
}
