"use client";

import { useState } from "react";
import { getApiUrl, getSsoToken } from '@/utils/api-config';

export default function TestRegistrationPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const testDirectAPI = async () => {
    try {
      setLoading(true);
      setError(null);
      setResult(null);
      
      console.log('🔥 Testing direct external API call...');
      
      // Test direct call to external API with system token
      const SYSTEM_CREDENTIALS = {
        email: 'system@cnt.id',
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzaWQiOjEyLCJlbWFpbCI6InN5c3RlbUBjbnQuaWQiLCJpcCI6IjEyNy4wLjAuMSJ9.LhHqGxvhI6G8LwNpUQH-6kXcUZR_7S5tV7QyGpA_ZN5o'
      };

      const testUserData = {
        fullname: "Test User Registration",
        email: "test.registration@example.com",
        phone: "6285156203279",
        id_google: "test_google_id_" + Date.now(),
        picture_url: "https://example.com/test.jpg"
      };

      console.log('🔥 Test user data:', testUserData);

      // Step 1: Get fresh access token
      console.log('🔥 Step 1: Getting fresh access token...');
      const authResponse = await fetch(`${API_CONFIG.BASE_URL}/api/eduhub/v1/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': SYSTEM_CREDENTIALS.token
        },
        body: JSON.stringify({
          email: SYSTEM_CREDENTIALS.email,
          token: SYSTEM_CREDENTIALS.token
        })
      });

      console.log('🔥 Auth response status:', authResponse.status);
      
      if (!authResponse.ok) {
        const authError = await authResponse.text();
        throw new Error(`Auth failed: ${authResponse.status} - ${authError}`);
      }

      const authData = await authResponse.json();
      console.log('🔥 Auth response:', authData);

      const freshAccessToken = authData.data?.access_token || 
                               authData.access_token || 
                               authData.data?.token || 
                               authData.token;

      if (!freshAccessToken) {
        throw new Error('No access_token found in auth response');
      }

      console.log('✅ Got fresh access token:', freshAccessToken.substring(0, 30) + '...');

      // Step 2: Register user
      console.log('🔥 Step 2: Registering user...');
      const userResponse = await fetch(`${API_CONFIG.BASE_URL}/api/eduhub/v1/user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': freshAccessToken
        },
        body: JSON.stringify(testUserData)
      });

      console.log('🔥 User registration response status:', userResponse.status);
      
      if (!userResponse.ok) {
        const userError = await userResponse.text();
        throw new Error(`User registration failed: ${userResponse.status} - ${userError}`);
      }

      const userData = await userResponse.json();
      console.log('✅ User registration successful:', userData);

      setResult({
        success: true,
        user: userData.data || userData,
        accessToken: freshAccessToken,
        authToken: SYSTEM_CREDENTIALS.token,
        message: 'Direct API test successful'
      });

    } catch (error) {
      console.error('❌ Test failed:', error);
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Test User Registration (Direct API)
          </h1>
          
          <div className="space-y-4">
            <button
              onClick={testDirectAPI}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Testing Registration...' : 'Test Direct API Registration'}
            </button>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="text-red-800 font-medium">Error:</h3>
                <p className="text-red-700">{error}</p>
              </div>
            )}

            {result && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="text-green-800 font-medium">Success:</h3>
                <div className="mt-2">
                  <h4 className="text-green-700 font-medium">User Data:</h4>
                  <pre className="text-sm text-green-600 bg-green-100 p-2 rounded mt-1 overflow-auto">
                    {JSON.stringify(result.user, null, 2)}
                  </pre>
                  
                  <h4 className="text-green-700 font-medium mt-3">Access Token:</h4>
                  <p className="text-sm text-green-600 bg-green-100 p-2 rounded mt-1 font-mono break-all">
                    {result.accessToken ? result.accessToken.substring(0, 50) + '...' : 'No access token'}
                  </p>
                  
                  <h4 className="text-green-700 font-medium mt-3">Message:</h4>
                  <p className="text-sm text-green-600">{result.message}</p>
                </div>
              </div>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-blue-800 font-medium">Test Info:</h3>
              <ul className="text-blue-700 text-sm mt-2 space-y-1">
                <li>• Tests direct API call to external endpoint</li>
                <li>• Uses system token for authentication</li>
                <li>• Creates test user with unique email</li>
                <li>• Shows if data enters database successfully</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
