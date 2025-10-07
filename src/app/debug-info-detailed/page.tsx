"use client";

import { useState } from 'react';

export default function DebugInfoDetailedPage() {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const addResult = (test: string, result: any) => {
    setResults(prev => [...prev, { test, result, timestamp: new Date().toISOString() }]);
  };

  const testSSOSession = async () => {
    try {
      console.log('🔥 Testing SSO Session...');
      const sessionResponse = await fetch('/api/auth/me');
      
      addResult('SSO Session Test', {
        status: sessionResponse.status,
        ok: sessionResponse.ok,
        data: sessionResponse.ok ? await sessionResponse.json() : await sessionResponse.text()
      });
      
      return sessionResponse.ok ? await sessionResponse.json() : null;
    } catch (error) {
      addResult('SSO Session Test', { error: error instanceof Error ? error.message : 'Unknown error' });
      return null;
    }
  };

  const testAuthEndpoint = async (userEmail: string) => {
    try {
      console.log('🔥 Testing Auth Endpoint...');
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api-acf-admission-v1.cinte.id';
      
      const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          email: userEmail,
          token: 'sso-token'
        }),
        mode: 'cors'
      });
      
      const authData = authResponse.ok ? await authResponse.json() : await authResponse.text();
      
      addResult('Auth Endpoint Test', {
        status: authResponse.status,
        ok: authResponse.ok,
        data: authData
      });
      
      return authResponse.ok ? authData : null;
    } catch (error) {
      addResult('Auth Endpoint Test', { error: error instanceof Error ? error.message : 'Unknown error' });
      return null;
    }
  };

  const testInfoEndpoint = async (accessToken: string) => {
    try {
      console.log('🔥 Testing Info Endpoint...');
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api-acf-admission-v1.cinte.id';
      
      const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/info`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': accessToken
        },
        mode: 'cors'
      });
      
      const data = response.ok ? await response.json() : await response.text();
      
      addResult('Info Endpoint Test', {
        status: response.status,
        ok: response.ok,
        headers: Object.fromEntries(response.headers.entries()),
        data: data
      });
      
      return response.ok ? data : null;
    } catch (error) {
      addResult('Info Endpoint Test', { error: error instanceof Error ? error.message : 'Unknown error' });
      return null;
    }
  };

  const testSystemToken = async () => {
    try {
      console.log('🔥 Testing with System Token...');
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api-acf-admission-v1.cinte.id';
      
      // Test with system token
      const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': 'system-token'
        },
        body: JSON.stringify({
          email: 'system@cnt.id',
          token: 'system-token'
        }),
        mode: 'cors'
      });
      
      const authData = authResponse.ok ? await authResponse.json() : await authResponse.text();
      
      addResult('System Token Auth Test', {
        status: authResponse.status,
        ok: authResponse.ok,
        data: authData
      });
      
      if (authResponse.ok) {
        const accessToken = authData.data?.token || authData.token || 'system-token';
        
        // Test info endpoint with system token
        const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/info`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'access-token': accessToken
          },
          mode: 'cors'
        });
        
        const data = response.ok ? await response.json() : await response.text();
        
        addResult('System Token Info Test', {
          status: response.status,
          ok: response.ok,
          headers: Object.fromEntries(response.headers.entries()),
          data: data
        });
      }
      
    } catch (error) {
      addResult('System Token Test', { error: error instanceof Error ? error.message : 'Unknown error' });
    }
  };

  const runAllTests = async () => {
    setLoading(true);
    setResults([]);
    
    try {
      // Test 1: SSO Session
      const sessionData = await testSSOSession();
      
      if (sessionData?.user?.email) {
        // Test 2: Auth with SSO
        const authData = await testAuthEndpoint(sessionData.user.email);
        
        if (authData) {
          const accessToken = authData.data?.token || authData.token;
          if (accessToken) {
            // Test 3: Info endpoint with SSO token
            await testInfoEndpoint(accessToken);
          }
        }
      }
      
      // Test 4: System token (fallback)
      await testSystemToken();
      
    } catch (error) {
      addResult('Overall Test', { error: error instanceof Error ? error.message : 'Unknown error' });
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setResults([]);
  };

  return (
    <div className="min-h-screen p-8 bg-gray-100">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Debug Info API - Detailed Testing</h1>
        
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Test /api/eduhub/v1/info Endpoint</h2>
          
          <div className="flex gap-4 mb-4">
            <button
              onClick={runAllTests}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Testing...' : 'Run All Tests'}
            </button>
            
            <button
              onClick={clearResults}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Clear Results
            </button>
          </div>
          
          <div className="text-sm text-gray-600">
            <p>This will test:</p>
            <ul className="list-disc list-inside ml-4">
              <li>SSO Session availability</li>
              <li>Auth endpoint with SSO email</li>
              <li>Info endpoint with SSO token</li>
              <li>System token fallback</li>
            </ul>
          </div>
        </div>

        {results.length > 0 && (
          <div className="space-y-4">
            {results.map((result, index) => (
              <div key={index} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">{result.test}</h3>
                  <span className="text-sm text-gray-500">{result.timestamp}</span>
                </div>
                
                <div className="bg-gray-50 p-4 rounded">
                  <pre className="text-sm overflow-auto max-h-96">
                    {JSON.stringify(result.result, null, 2)}
                  </pre>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
