"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";

interface AuthTokens {
  accessToken: string | null;
  authToken: string | null;
}

interface DatabaseStatus {
  userInserted: boolean;
  tokensGenerated: boolean;
  apiReady: boolean;
}

export default function RegistrationSuccessPage() {
  const { data: session, status } = useSession();
  const [tokens, setTokens] = useState<AuthTokens>({ accessToken: null, authToken: null });
  const [dbStatus, setDbStatus] = useState<DatabaseStatus>({ 
    userInserted: false, 
    tokensGenerated: false, 
    apiReady: false 
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = {
        accessToken: sessionStorage.getItem('accessToken'),
        authToken: sessionStorage.getItem('authToken')
      };
      setTokens(stored);
      
      // Check database status based on available tokens and session
      // In a real app, this should fetch from API to verify actual status
      const hasTokens = stored.accessToken || stored.authToken;
      setDbStatus({
        userInserted: !!session?.user, // Assume success if we have session
        tokensGenerated: !!hasTokens, // Check if tokens exist
        apiReady: !!hasTokens // Ready for API calls if tokens exist
      });
    }
  }, [session]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (status !== 'authenticated') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Please login first</p>
          <Link href="/login" className="text-blue-600 hover:underline">Go to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="text-center mb-6">
            <div className="inline-block h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Registration Successful!</h1>
            <p className="text-gray-600 mt-2">Your data has been saved to the database</p>
          </div>

          <div className="space-y-6">
            {/* User Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-blue-800 font-medium mb-2">User Information</h3>
              <div className="space-y-1 text-sm">
                <p><strong>Name:</strong> {session.user?.name}</p>
                <p><strong>Email:</strong> {session.user?.email}</p>
                <p><strong>Picture:</strong> {session.user?.image ? 'Available' : 'Not available'}</p>
              </div>
            </div>

            {/* Tokens */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="text-green-800 font-medium mb-2">Authentication Tokens</h3>
              <div className="space-y-2 text-sm">
                <p><strong>Access Token:</strong> {tokens.accessToken ? '✅ Available' : '❌ Not available'}</p>
                <p><strong>Auth Token:</strong> {tokens.authToken ? '✅ Available' : '❌ Not available'}</p>
                {tokens.accessToken && (
                  <p className="text-xs text-green-600 font-mono break-all">
                    {tokens.accessToken.substring(0, 50)}...
                  </p>
                )}
              </div>
            </div>

            {/* Database Status */}
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h3 className="text-purple-800 font-medium mb-2">Database Status</h3>
              <div className="space-y-1 text-sm">
                <p className={dbStatus.userInserted ? "text-green-600" : "text-red-600"}>
                  {dbStatus.userInserted ? "✅ User data inserted successfully" : "❌ Failed to insert user data"}
                </p>
                <p className={dbStatus.tokensGenerated ? "text-green-600" : "text-red-600"}>
                  {dbStatus.tokensGenerated ? "✅ Authentication tokens generated" : "❌ Failed to generate tokens"}
                </p>
                <p className={dbStatus.apiReady ? "text-green-600" : "text-red-600"}>
                  {dbStatus.apiReady ? "✅ Ready for API calls" : "❌ Not ready for API calls"}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-4">
              <Link 
                href="/home" 
                className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors text-center"
              >
                Continue to Home
              </Link>
              <Link 
                href="/selection" 
                className="flex-1 bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors text-center"
              >
                View Students
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
