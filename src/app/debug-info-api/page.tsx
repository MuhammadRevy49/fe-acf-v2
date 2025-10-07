"use client";

import { useState } from 'react';

export default function DebugInfoApiPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testInfoApi = async () => {
    setLoading(true);
    try {
      console.log('🔥🔥🔥 Testing Info API directly');
      
      // Get SSO session first to get user email
      const sessionResponse = await fetch('/api/auth/me');
      if (!sessionResponse.ok) {
        throw new Error('Failed to get SSO session');
      }
      
      const sessionData = await sessionResponse.json();
      const userEmail = sessionData.user?.email;
      
      if (!userEmail) {
        throw new Error('No email found in SSO session');
      }
      
      console.log('✅ Got user email from SSO:', userEmail);
      
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api-acf-admission-v1.cinte.id';
      
      // Get auth token using SSO email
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
      
      console.log('🔥 Auth response status:', authResponse.status);
      
      if (!authResponse.ok) {
        const authErrorText = await authResponse.text();
        console.error('❌ Auth failed:', authResponse.status, authErrorText);
        throw new Error(`Auth failed: ${authResponse.status} - ${authErrorText}`);
      }
      
      const authData = await authResponse.json();
      console.log('🔥 Auth response data:', authData);
      
      const accessToken = authData.data?.token || authData.token;
      
      if (!accessToken) {
        throw new Error('No access token found');
      }
      
      console.log('✅ Got access token via SSO');
      
      // Call information sources API
      const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/info`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': accessToken
        },
        mode: 'cors'
      });
      
      console.log('🔥 Info API response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ Info API failed: ${response.status}`, errorText);
        throw new Error(`Info API failed: ${response.status} - ${errorText}`);
      }
      
      const data = await response.json();
      console.log('✅ Info API response:', data);
      
      setResult({
        success: true,
        data: data,
        status: response.status
      });
      
    } catch (error) {
      console.error('❌ Failed to test info API:', error);
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-8 bg-gray-100">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Debug Info API</h1>
        
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Test /api/eduhub/v1/info Endpoint</h2>
          
          <button
            onClick={testInfoApi}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Testing...' : 'Test Info API'}
          </button>
        </div>

        {result && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Result</h2>
            
            <div className="mb-4">
              <strong>Success:</strong> {result.success ? '✅ Yes' : '❌ No'}
            </div>
            
            {result.error && (
              <div className="mb-4">
                <strong>Error:</strong> 
                <pre className="bg-red-50 p-2 rounded text-red-800 mt-1">
                  {result.error}
                </pre>
              </div>
            )}
            
            {result.data && (
              <div className="mb-4">
                <strong>Data:</strong>
                <pre className="bg-gray-50 p-2 rounded text-gray-800 mt-1 overflow-auto max-h-96">
                  {JSON.stringify(result.data, null, 2)}
                </pre>
              </div>
            )}
            
            {result.status && (
              <div className="mb-4">
                <strong>Status Code:</strong> {result.status}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
