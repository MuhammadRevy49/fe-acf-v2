/* eslint-disable react-hooks/rules-of-hooks */
"use client";

import { useState, useEffect } from 'react';
import { getApiUrl, getSsoToken, getStoredAccessToken } from '@/utils/api-config';

// WARNING: This page is for debugging purposes ONLY.
// It MUST NOT be deployed to production without robust authentication and authorization checks.
// Ideally, it should be completely removed or disabled for production builds.

interface SsoUserData {
  user: {
    id: string;
    email: string;
    name?: string;
    fullname?: string;
    // Add other relevant user properties here
  };
  // Add other properties if available in the SSO response
}

export default function DebugPage() {
  const [logs, setLogs] = useState<string[]>([]);
  const [ssoUser, setSsoUser] = useState<SsoUserData | null>(null);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `[${timestamp}] ${message}`]);
    console.log(message);
  };

  // Protect this page from production access
  if (process.env.NODE_ENV === 'production') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-100 text-red-800 text-xl font-bold">
        Access Denied in Production Environment
      </div>
    );
  }

  // Get SSO user data first
  useEffect(() => {
    const getSsoUser = async () => {
      try {
        addLog('🔥 Getting SSO session...');
        const response = await fetch('/api/auth/me');
        
        if (response.ok) {
          const userData = await response.json();
          addLog(`✅ SSO user data: ${JSON.stringify(userData)}`);
          setSsoUser(userData);
        } else {
          addLog(`❌ SSO session failed: ${response.status}`);
          setSsoUser(null);
        }
      } catch (error: any) {
        addLog(`❌ SSO error: ${error?.message || error?.toString() || 'Unknown error'}`);
        setSsoUser(null);
      }
    };

    getSsoUser();
  }, []);

  const testEverything = async () => {
    if (!ssoUser?.user) {
      addLog('❌ No SSO user found!');
      return;
    }

    setLogs([]);
    
    addLog('🔥 Testing Everything...');
    
    // Test 1: Check environment variables
    addLog('🔥 Test 1: Environment Variables');
    addLog(`API URL: ${getApiUrl()}`);
    addLog(`SSO Token: ${getSsoToken()}`);
    addLog(`Stored Token: ${getStoredAccessToken() ? getStoredAccessToken()!.substring(0, 20) + '...' : 'null'}`);
    
    // Test 2: Check localStorage
    if (typeof window !== 'undefined') {
      addLog('🔥 Test 2: localStorage Check');
      const keys = Object.keys(localStorage);
      const tokenKeys = keys.filter(key => key.includes('token') || key.includes('access'));
      addLog(`Token keys: ${tokenKeys.join(', ')}`);
      
      tokenKeys.forEach(key => {
        const value = localStorage.getItem(key);
        addLog(`${key}: ${value ? value.substring(0, 20) + '...' : 'null'}`);
      });
    }
    
    // Test 3: Test auth endpoint
    addLog('🔥 Test 3: Auth Endpoint');
    addLog(`Email: ${ssoUser.user.email}`);
    addLog(`Token: ${getSsoToken()}`);
    addLog(`API URL: ${getApiUrl()}`);
    
    try {
      const authResponse = await fetch(`${getApiUrl()}/api/eduhub/v1/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          email: ssoUser.user.email,
          token: getSsoToken()
        }),
        mode: 'cors'
      });
      
      addLog(`Auth response status: ${authResponse.status}`);
      addLog(`Auth response headers: ${JSON.stringify(Object.fromEntries(authResponse.headers.entries()))}`);
      
      if (authResponse.ok) {
        const authData = await authResponse.json();
        addLog(`✅ Auth response: ${JSON.stringify(authData)}`);
        
        if (authData.data?.token) {
          const accessToken = authData.data.token;
          addLog(`✅ Got access token: ${accessToken.substring(0, 50)}...`);
          
          // Store token temporarily in session storage, not localStorage
          // Or better yet, just use it directly without storing it
          sessionStorage.setItem('debug_test_access_token', accessToken);
          addLog('✅ Token stored temporarily in sessionStorage as debug_test_access_token');
          
          // Test 4: Test student endpoint
          addLog('🔥 Test 4: Student Endpoint');
          addLog(`Student URL: ${getApiUrl()}/api/eduhub/v1/user/student?email=${encodeURIComponent(ssoUser.user.email)}`);
          addLog(`Access Token: ${accessToken.substring(0, 20)}...`);
          
          const studentResponse = await fetch(`${getApiUrl()}/api/eduhub/v1/user/student?email=${encodeURIComponent(ssoUser.user.email)}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'access-token': accessToken
            },
            mode: 'cors'
          });
          
          addLog(`Student response status: ${studentResponse.status}`);
          addLog(`Student response headers: ${JSON.stringify(Object.fromEntries(studentResponse.headers.entries()))}`);
          
          if (studentResponse.ok) {
            const studentData = await studentResponse.json();
            addLog(`✅ Student response: ${JSON.stringify(studentData)}`);
          } else {
            const studentErrorText = await studentResponse.text();
            addLog(`❌ Student endpoint failed: ${studentResponse.status} - ${studentErrorText}`);
          }
        } else {
          addLog('❌ No access token in auth response');
          addLog(`Auth data structure: ${JSON.stringify(authData)}`);
        }
      } else {
        const authErrorText = await authResponse.text();
        addLog(`❌ Auth failed: ${authResponse.status} - ${authErrorText}`);
      }
    } catch (error: any) {
      addLog(`❌ API error: ${error?.message || error?.toString() || 'Unknown error'}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium">
                  SECURITY WARNING: Debug Page
                </h3>
                <div className="mt-2 text-sm">
                  <p>This page exposes sensitive information and should NEVER be deployed to production!</p>
                  <p>Only use this page in development environment for debugging purposes.</p>
                </div>
              </div>
            </div>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Debug Everything
          </h1>
          
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-4">SSO Status</h2>
            {ssoUser?.user ? (
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="text-green-800 font-medium mb-2">✅ SSO User Found:</h3>
                <div className="text-sm text-green-700">
                  <p><strong>Name:</strong> {ssoUser.user.name || ssoUser.user.fullname || 'N/A'}</p>
                  <p><strong>Email:</strong> {ssoUser.user.email || 'N/A'}</p>
                  <p><strong>ID:</strong> {ssoUser.user.id || 'N/A'}</p>
                </div>
              </div>
            ) : (
              <div className="bg-red-50 p-4 rounded-lg">
                <h3 className="text-red-800 font-medium mb-2">❌ No SSO Session</h3>
                <p className="text-red-700">Please login with SSO first!</p>
                <a href="/login" className="text-blue-600 hover:underline mt-2 inline-block">
                  Go to Login Page
                </a>
              </div>
            )}
          </div>
          
          <button
            onClick={testEverything}
            disabled={!ssoUser?.user}
            className="inline-flex px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed mb-6"
          >
            {!ssoUser?.user ? 'Login SSO First' : 'Test Everything'}
          </button>
          
          {logs.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold mb-4">Test Results:</h2>
              <div className="bg-gray-100 p-4 rounded-lg max-h-96 overflow-y-auto">
                {logs.map((log, index) => (
                  <div key={index} className="text-sm text-gray-700 mb-1 font-mono">
                    {log}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-medium text-yellow-800 mb-2">Test Info:</h4>
            <p className="text-sm text-yellow-700">
              • This will test everything step by step<br/>
              • Check environment variables<br/>
              • Check localStorage<br/>
              • Test auth endpoint<br/>
              • Test student endpoint<br/>
              • All results will be shown in logs
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
