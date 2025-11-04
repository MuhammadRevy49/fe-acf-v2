"use client";

import { useEffect, useRef } from 'react';
import { getApiUrl, getSsoToken } from '@/utils/api-config';

// Global flag untuk mencegah multiple simultaneous calls
let isGloballyFetching = false;
let globalTokenPromise: Promise<void> | null = null;

// Hook untuk otomatis menyimpan token setelah login SSO
export const useAutoTokenStorage = () => {
  // Pake useRef biar gak terlalu sering ngecek localStorage
  const hasCheckedToken = useRef(false);

  useEffect(() => {
    // Kalo udah pernah ngecek token, ya udah gak usah ngecek lagi
    if (hasCheckedToken.current) return;
    
    // Jika ada proses fetching yang sedang berjalan, tunggu itu selesai
    if (isGloballyFetching && globalTokenPromise) {
      globalTokenPromise.then(() => {
        hasCheckedToken.current = true;
      });
      return;
    }

    const storeTokenAfterLogin = async () => {
      // Double check untuk mencegah race condition
      if (isGloballyFetching) return;
      
      isGloballyFetching = true;
      
      try {
        if (process.env.NODE_ENV === 'development') {
          console.log('🔥 Auto token storage - Checking SSO session...');
        }
        
        // Cek dulu apakah token sudah ada dan valid (misal, belum expired)
        const existingToken = localStorage.getItem('app_access_token');
        const tokenTimestamp = localStorage.getItem('app_access_token_timestamp');

        if (existingToken && tokenTimestamp) {
          const now = new Date();
          const storedTime = new Date(tokenTimestamp);
          // Token expired dalam 1 jam
          const EXPIRATION_THRESHOLD_MS = 60 * 60 * 1000; // 1 jam

          if (now.getTime() - storedTime.getTime() < EXPIRATION_THRESHOLD_MS) {
            if (process.env.NODE_ENV === 'development') {
              console.log('✅ Auto token storage - Token already exists and is valid');
            }
            hasCheckedToken.current = true;
            return;
          } else {
            if (process.env.NODE_ENV === 'development') {
              console.log('⚠️ Auto token storage - Token might be expired, attempting refresh');
            }
            // Clear expired token
            localStorage.removeItem('app_access_token');
            localStorage.removeItem('app_access_token_timestamp');
          }
        }
        
        // Get SSO session
        const response = await fetch('/api/auth/me');
        if (!response.ok) {
          if (process.env.NODE_ENV === 'development') {
            console.error('❌ Auto token storage - No SSO session found, status:', response.status);
          }
          return;
        }
        
        const userData = await response.json();
        const userEmail = userData.user?.email;
        
        if (!userEmail) {
          if (process.env.NODE_ENV === 'development') {
            console.error('❌ Auto token storage - No email in SSO session');
          }
          return;
        }
        
        if (process.env.NODE_ENV === 'development') {
          console.log('✅ Auto token storage - SSO email found:', userEmail);
        }
        
        // Get new token
        if (process.env.NODE_ENV === 'development') {
          console.log('🔥 Auto token storage - Getting new token...');
        }
        const authResponse = await fetch(`${getApiUrl()}/api/eduhub/v1/auth`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            email: userEmail,
            token: getSsoToken()
          }),
          mode: 'cors'
        });
        
        if (authResponse.ok) {
          const authData = await authResponse.json();
          if (authData.data?.token) {
            const accessToken = authData.data.token;
            
            // Log ini hanya di development
            if (process.env.NODE_ENV === 'development') {
              console.log('✅ Auto token storage - Got access token:', accessToken.substring(0, 20) + '...');
            }
            
            // Store token pake nama key yang lebih proper
            localStorage.setItem('app_access_token', accessToken);
            localStorage.setItem('app_access_token_timestamp', new Date().toISOString());
            
            if (process.env.NODE_ENV === 'development') {
              console.log('✅ Auto token storage - Token stored successfully');
            }
            
            hasCheckedToken.current = true;
          } else {
            if (process.env.NODE_ENV === 'development') {
              console.error('❌ Auto token storage - No access token in response:', authData);
            }
          }
        } else {
          const errorText = await authResponse.text();
          if (process.env.NODE_ENV === 'development') {
            console.error('❌ Auto token storage - Auth failed:', authResponse.status, errorText);
          }
        }
      } catch (error) {
        if (process.env.NODE_ENV === 'development') {
          console.error('❌ Auto token storage - Error:', error);
        }
      } finally {
        isGloballyFetching = false;
        globalTokenPromise = null;
      }
    };
    
    // Simpan promise agar component lain bisa menunggu
    globalTokenPromise = storeTokenAfterLogin();
    
    // Coba langsung tanpa delay
    globalTokenPromise.then(() => {
      hasCheckedToken.current = true;
    });

    return () => {
      // Cleanup tidak perlu cancel promise karena sudah ada global flag
    };
  }, []); // Cukup sekali jalan aja pas component mount
};
