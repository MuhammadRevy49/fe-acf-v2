"use client";

import { useSession, signIn } from "next-auth/react";
import { useState, useEffect } from "react";

export default function TestSSORegistrationPage() {
  const { data: session, status } = useSession();
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [registrationAttempted, setRegistrationAttempted] = useState(false);

  const handleSSORegistration = async () => {
    setLoading(true);
    setResult(null);
    setRegistrationAttempted(true);
    
    try {
      console.log('🔥🔥🔥 SSO TEST - Starting SSO registration test...');
      console.log('🔥🔥🔥 SSO TEST - Session:', session);
      console.log('🔥🔥🔥 SSO TEST - Status:', status);
      
      if (!session?.user?.email) {
        throw new Error('No email found in session');
      }
      
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api-acf-admission-v1.cinte.id';
      
      // Get auth token using SSO email
      const authResponse = await fetch(`${API_BASE_URL}/api/eduhub/v1/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          email: session.user.email,
          token: 'sso-token'
        }),
        mode: 'cors'
      });
      
      console.log('🔥🔥🔥 SSO TEST - Auth response status:', authResponse.status);
      
      if (!authResponse.ok) {
        const errorText = await authResponse.text();
        console.error('🔥🔥🔥 SSO TEST - Auth error:', errorText);
        throw new Error(`Auth failed: ${authResponse.status} - ${errorText}`);
      }
      
      const authData = await authResponse.json();
      const accessToken = authData.data?.token || authData.token;
      
      if (!accessToken) {
        throw new Error('No access token found');
      }
      
      console.log('✅ Got access token via SSO');
      
      // Call user registration API directly
      const response = await fetch(`${API_BASE_URL}/api/eduhub/v1/user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'access-token': accessToken
        },
        mode: 'cors'
      });
      
      console.log('🔥🔥🔥 SSO TEST - Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('🔥🔥🔥 SSO TEST - Error response:', errorText);
        setResult({
          success: false,
          error: `HTTP ${response.status}: ${errorText}`
        });
        return;
      }
      
      const data = await response.json();
      console.log('🔥🔥🔥 SSO TEST - Response data:', data);
      
      setResult({
        success: data.success,
        data: data.data,
        accessToken: accessToken,
        authToken: authData,
        message: data.message,
        error: data.error
      });
      
    } catch (error) {
      console.error('🔥🔥🔥 SSO TEST - Exception:', error);
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setLoading(false);
    }
  };

  // Auto-trigger registration when user is authenticated
  useEffect(() => {
    if (status === 'authenticated' && session?.user && !registrationAttempted && !loading) {
      console.log('🔥🔥🔥 SSO TEST - User authenticated, auto-triggering registration...');
      handleSSORegistration();
    }
  }, [status, session, registrationAttempted, loading]);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Test SSO Registration
          </h1>
          
          <div className="space-y-6">
            {/* Session Status */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-blue-800 font-medium mb-2">Session Status</h3>
              <div className="text-sm space-y-1">
                <p><strong>Status:</strong> 
                  <span className={`ml-2 px-2 py-1 rounded text-xs ${
                    status === 'authenticated' ? 'bg-green-100 text-green-800' : 
                    status === 'loading' ? 'bg-yellow-100 text-yellow-800' : 
                    'bg-red-100 text-red-800'
                  }`}>
                    {status}
                  </span>
                </p>
                {session?.user && (
                  <>
                    <p><strong>Name:</strong> {session.user.name}</p>
                    <p><strong>Email:</strong> {session.user.email}</p>
                     <p><strong>Google ID:</strong> Not available</p>
                    <p><strong>Access Token:</strong> {session.accessToken ? 'Available' : 'Not available'}</p>
                  </>
                )}
              </div>
            </div>

            {/* Actions */}
            {status === 'authenticated' ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="text-green-800 font-medium mb-2">Ready to Test</h3>
                <p className="text-green-700 text-sm mb-3">
                  You&apos;re authenticated! Registration will be triggered automatically, or you can click the button below.
                </p>
                <button
                  onClick={handleSSORegistration}
                  disabled={loading}
                  className="bg-green-600 text-white px-6 py-3 rounded-lg shadow hover:bg-green-700 disabled:opacity-50"
                >
                  {loading ? 'Testing Registration...' : 'Test SSO Registration'}
                </button>
              </div>
            ) : status === 'loading' ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="text-yellow-800 font-medium mb-2">Loading Session</h3>
                <p className="text-yellow-700 text-sm">Please wait while we check your authentication status...</p>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="text-red-800 font-medium mb-2">Not Authenticated</h3>
                <p className="text-red-700 text-sm mb-3">
                  Please login with Google SSO first to test registration.
                </p>
                <button
                  onClick={() => signIn("google", { callbackUrl: "/test-sso-registration" })}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg shadow hover:bg-blue-700"
                >
                  Login with Google SSO
                </button>
              </div>
            )}

            {/* Results */}
            {result && (
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h3 className="text-purple-800 font-medium mb-2">Registration Result</h3>
                {result.success ? (
                  <div className="text-green-700">
                    <p className="font-medium">✅ Success!</p>
                    <p className="mt-2">Message: {result.message}</p>
                    
                    {result.data && (
                      <>
                        <h4 className="font-medium mt-3">User Data (from database):</h4>
                        <pre className="text-sm bg-green-100 p-3 rounded mt-1 overflow-auto max-h-40">
                          {JSON.stringify(result.data, null, 2)}
                        </pre>
                      </>
                    )}
                    
                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                      {result.accessToken && (
                        <div>
                          <h4 className="font-medium">Access Token:</h4>
                          <p className="text-sm bg-green-100 p-2 rounded mt-1 font-mono break-all">
                            {result.accessToken.substring(0, 30)}...
                          </p>
                        </div>
                      )}
                      
                      {result.authToken && (
                        <div>
                          <h4 className="font-medium">Auth Token:</h4>
                          <p className="text-sm bg-green-100 p-2 rounded mt-1 font-mono break-all">
                            {result.authToken.substring(0, 30)}...
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-red-700">
                    <p className="font-medium">❌ Failed!</p>
                    <p className="mt-2">Error: {result.error}</p>
                  </div>
                )}
              </div>
            )}

            {/* Instructions */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="text-gray-800 font-medium mb-2">Instructions</h3>
              <ol className="text-gray-700 text-sm space-y-1 list-decimal list-inside">
                <li>Click &quot;Login with Google SSO&quot; if not authenticated</li>
                <li>Registration will be triggered automatically after login</li>
                <li>Or manually click &quot;Test SSO Registration&quot; button</li>
                <li>Check console logs for detailed debugging info</li>
                <li>Verify that user data is inserted into database</li>
                <li>Check that access token and auth token are received</li>
              </ol>
            </div>

            {/* Navigation */}
            <div className="flex space-x-4">
              <a 
                href="/login" 
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
              >
                Go to Login
              </a>
              <a 
                href="/debug-session" 
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors"
              >
                Debug Session
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
