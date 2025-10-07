"use client";

import { useState } from 'react';
import { getApiUrl, getSsoToken } from '@/utils/api-config';

export default function SimpleInfoTestPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testWithSystemToken = async () => {
    setLoading(true);
    try {
      console.log('🔥 Testing Info API with System Token');
      
      const API_BASE_URL = getApiUrl();
      
      // Step 1: Get auth token with system credentials
      console.log('Step 1: Getting auth token...');
      const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': 'system-token'
        },
        body: JSON.stringify({
          email: 'system@cnt.id',
          token: getSsoToken()
        }),
        mode: 'cors'
      });
      
      console.log('Auth response status:', authResponse.status);
      
      if (!authResponse.ok) {
        const errorText = await authResponse.text();
        throw new Error(`Auth failed: ${authResponse.status} - ${errorText}`);
      }
      
      const authData = await authResponse.json();
      console.log('Auth data:', authData);
      
      const accessToken = authData.data?.token || authData.token || 'system-token';
      console.log('Access token:', accessToken);
      
      // Step 2: Call info endpoint
      console.log('Step 2: Calling info endpoint...');
      const infoResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/info`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': accessToken
        },
        mode: 'cors'
      });
      
      console.log('Info response status:', infoResponse.status);
      console.log('Info response headers:', Object.fromEntries(infoResponse.headers.entries()));
      
      if (!infoResponse.ok) {
        const errorText = await infoResponse.text();
        throw new Error(`Info API failed: ${infoResponse.status} - ${errorText}`);
      }
      
      const infoData = await infoResponse.json();
      console.log('Info data:', infoData);
      
      setResult({
        success: true,
        authData: authData,
        infoData: infoData,
        status: infoResponse.status
      });
      
    } catch (error) {
      console.error('Error:', error);
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setLoading(false);
    }
  };

  const testDirectCall = async () => {
    setLoading(true);
    try {
      console.log('🔥 Testing Info API with Direct Call (no auth)');
      
import { API_CONFIG } from '@/utils/env-config';
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/eduhub/v1/info`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        mode: 'cors'
      });
      
      console.log('Direct response status:', response.status);
      console.log('Direct response headers:', Object.fromEntries(response.headers.entries()));
      
      const data = response.ok ? await response.json() : await response.text();
      console.log('Direct response data:', data);
      
      setResult({
        success: response.ok,
        data: data,
        status: response.status,
        method: 'direct'
      });
      
    } catch (error) {
      console.error('Direct call error:', error);
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        method: 'direct'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-8 bg-gray-100">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Simple Info API Test</h1>
        
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Test /api/eduhub/v1/info Endpoint</h2>
          
          <div className="flex gap-4 mb-4">
            <button
              onClick={testWithSystemToken}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Testing...' : 'Test with System Token'}
            </button>
            
            <button
              onClick={testDirectCall}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400"
            >
              {loading ? 'Testing...' : 'Test Direct Call'}
            </button>
          </div>
          
          <div className="text-sm text-gray-600">
            <p>This will test the info endpoint with different authentication methods:</p>
            <ul className="list-disc list-inside ml-4">
              <li><strong>System Token:</strong> Uses system@cnt.id with system-token</li>
              <li><strong>Direct Call:</strong> No authentication (to see if endpoint is accessible)</li>
            </ul>
          </div>
        </div>

        {result && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Result</h2>
            
            <div className="mb-4">
              <strong>Success:</strong> {result.success ? '✅ Yes' : '❌ No'}
            </div>
            
            {result.method && (
              <div className="mb-4">
                <strong>Method:</strong> {result.method}
              </div>
            )}
            
            {result.status && (
              <div className="mb-4">
                <strong>Status Code:</strong> {result.status}
              </div>
            )}
            
            {result.error && (
              <div className="mb-4">
                <strong>Error:</strong> 
                <pre className="bg-red-50 p-2 rounded text-red-800 mt-1">
                  {result.error}
                </pre>
              </div>
            )}
            
            {result.authData && (
              <div className="mb-4">
                <strong>Auth Data:</strong>
                <pre className="bg-gray-50 p-2 rounded text-gray-800 mt-1 overflow-auto max-h-48">
                  {JSON.stringify(result.authData, null, 2)}
                </pre>
              </div>
            )}
            
            {result.infoData && (
              <div className="mb-4">
                <strong>Info Data:</strong>
                <pre className="bg-gray-50 p-2 rounded text-gray-800 mt-1 overflow-auto max-h-96">
                  {JSON.stringify(result.infoData, null, 2)}
                </pre>
              </div>
            )}
            
            {result.data && (
              <div className="mb-4">
                <strong>Response Data:</strong>
                <pre className="bg-gray-50 p-2 rounded text-gray-800 mt-1 overflow-auto max-h-96">
                  {JSON.stringify(result.data, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
