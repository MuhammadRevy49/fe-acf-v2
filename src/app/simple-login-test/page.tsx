"use client";

import { useSession, signIn } from "next-auth/react";
import { useState } from "react";

export default function SimpleLoginTestPage() {
  const { data: session, status } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [registrationResult, setRegistrationResult] = useState<any>(null);

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      await signIn("google", { callbackUrl: "/simple-login-test" });
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const testRegistration = async () => {
    setIsLoading(true);
    setRegistrationResult(null);
    
    try {
      console.log('🔥 Testing registration with current session...');
      const response = await fetch('/api/eduhub/v1/user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      const data = await response.json();
      console.log('🔥 Registration response:', data);
      setRegistrationResult(data);
      
    } catch (error) {
      console.error('Registration error:', error);
      setRegistrationResult({ error: error instanceof Error ? error.message : 'Unknown error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Simple Login & Registration Test
          </h1>

          {/* Current Status */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="text-blue-800 font-medium mb-2">Current Status</h3>
            <div className="text-sm space-y-1">
              <p><strong>Status:</strong> {status}</p>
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
          <div className="space-y-4">
            {status !== 'authenticated' ? (
              <button
                onClick={handleLogin}
                disabled={isLoading}
                className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? 'Logging in...' : 'Login with Google'}
              </button>
            ) : (
              <div className="space-y-4">
                <div className="bg-green-100 border border-green-300 rounded-lg p-3">
                  <p className="text-green-800 text-sm">
                    ✅ You are logged in! Now you can test registration.
                  </p>
                </div>
                
                <button
                  onClick={testRegistration}
                  disabled={isLoading}
                  className="w-full bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {isLoading ? 'Testing Registration...' : 'Test Registration'}
                </button>
              </div>
            )}
          </div>

          {/* Results */}
          {registrationResult && (
            <div className="mt-6 bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h3 className="text-purple-800 font-medium mb-2">Registration Result</h3>
              {registrationResult.success ? (
                <div className="text-green-700">
                  <p className="font-medium">✅ Success!</p>
                  <p className="mt-2">Message: {registrationResult.message}</p>
                  
                  {registrationResult.data && (
                    <>
                      <h4 className="font-medium mt-3">User Data:</h4>
                      <div className="bg-green-100 p-3 rounded mt-1">
                        <p><strong>ID:</strong> {registrationResult.data.id}</p>
                        <p><strong>Name:</strong> {registrationResult.data.fullname}</p>
                        <p><strong>Email:</strong> {registrationResult.data.email}</p>
                        <p><strong>Active:</strong> {registrationResult.data.is_active ? 'Yes' : 'No'}</p>
                        <p><strong>Created:</strong> {new Date(registrationResult.data.created_at).toLocaleString()}</p>
                      </div>
                    </>
                  )}
                  
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                    {registrationResult.accessToken && (
                      <div>
                        <h4 className="font-medium">Access Token:</h4>
                        <p className="text-sm bg-green-100 p-2 rounded mt-1 font-mono break-all">
                          {registrationResult.accessToken.substring(0, 30)}...
                        </p>
                      </div>
                    )}
                    
                    {registrationResult.authToken && (
                      <div>
                        <h4 className="font-medium">Auth Token:</h4>
                        <p className="text-sm bg-green-100 p-2 rounded mt-1 font-mono break-all">
                          {registrationResult.authToken.substring(0, 30)}...
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-red-700">
                  <p className="font-medium">❌ Failed!</p>
                  <p className="mt-2">Error: {registrationResult.error}</p>
                </div>
              )}
            </div>
          )}

          {/* Instructions */}
          <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h3 className="text-gray-800 font-medium mb-2">What to do:</h3>
            <ol className="text-gray-700 text-sm space-y-1 list-decimal list-inside">
              <li>Click &quot;Login with Google&quot; to authenticate</li>
              <li>Complete Google OAuth flow</li>
              <li>You&apos;ll be redirected back to this page</li>
              <li>Click &quot;Test Registration&quot; to insert data into database</li>
              <li>Check the result to confirm data was saved</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
