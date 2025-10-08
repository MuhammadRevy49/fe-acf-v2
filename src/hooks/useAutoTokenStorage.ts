"use client";

import { useEffect } from 'react';
import { getApiUrl, getSsoToken } from '@/utils/api-config';

// Hook untuk otomatis menyimpan token setelah login SSO
export const useAutoTokenStorage = () => {
  useEffect(() => {
    const storeTokenAfterLogin = async () => {
      try {
        console.log('🔥 Auto token storage - Checking SSO session...');
        
        // Get SSO session
        const response = await fetch('/api/auth/me');
        if (!response.ok) {
          console.log('❌ Auto token storage - No SSO session found');
          return;
        }
        
        const userData = await response.json();
        const userEmail = userData.user?.email;
        
        if (!userEmail) {
          console.log('❌ Auto token storage - No email in SSO session');
          return;
        }
        
        console.log('✅ Auto token storage - SSO email found:', userEmail);
        
        // Check if token already exists
        const existingToken = localStorage.getItem('debug_selection_access_token');
        if (existingToken) {
          console.log('✅ Auto token storage - Token already exists');
          return;
        }
        
        // Get new token
        console.log('🔥 Auto token storage - Getting new token...');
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
            console.log('✅ Auto token storage - Got access token:', accessToken.substring(0, 20) + '...');
            
            // Store token
            localStorage.setItem('debug_selection_access_token', accessToken);
            localStorage.setItem('debug_selection_access_token_timestamp', new Date().toISOString());
            console.log('✅ Auto token storage - Token stored successfully');
          } else {
            console.log('❌ Auto token storage - No access token in response');
          }
        } else {
          console.log('❌ Auto token storage - Auth failed:', authResponse.status);
        }
      } catch (error) {
        console.log('❌ Auto token storage - Error:', error);
      }
    };
    
    // Run after a short delay to ensure SSO session is ready
    const timeoutId = setTimeout(storeTokenAfterLogin, 1000);
    
    return () => clearTimeout(timeoutId);
  }, []);
};
