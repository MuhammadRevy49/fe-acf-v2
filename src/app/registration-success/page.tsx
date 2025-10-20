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

interface UserData {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export default function RegistrationSuccessPage() {
  const { data: session, status } = useSession();
  const [tokens, setTokens] = useState<AuthTokens>({ accessToken: null, authToken: null });
  const [dbStatus, setDbStatus] = useState<DatabaseStatus>({ 
    userInserted: false, 
    tokensGenerated: false, 
    apiReady: false 
  });
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [verificationError, setVerificationError] = useState<string | null>(null);

  useEffect(() => {
    const verifyRegistration = async () => {
      if (typeof window !== 'undefined' && session?.user?.email) {
        // Ambil token dari sessionStorage untuk dikirim ke API
        const stored = {
          accessToken: sessionStorage.getItem('accessToken'),
          authToken: sessionStorage.getItem('authToken')
        };
        setTokens(stored);

        try {
          // Panggil API backend untuk verifikasi registrasi yang sebenarnya
          const response = await fetch('/api/verify-registration', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              // Token akan divalidasi di server melalui cookie HttpOnly
            },
            body: JSON.stringify({ email: session.user.email })
          });

          const data = await response.json();

          if (response.ok) {
            // Data dari server-side validation yang reliable
            setDbStatus({
              userInserted: data.userInserted,
              tokensGenerated: data.tokensGenerated,
              apiReady: data.apiReady
            });
            
            if (data.userData) {
              setUserData(data.userData);
            }
            
            setVerificationError(null);
          } else {
            // Handle error dari server
            setDbStatus({ 
              userInserted: false, 
              tokensGenerated: false, 
              apiReady: false 
            });
            setVerificationError(data.error || 'Failed to verify registration');
          }
        } catch (error) {
          setDbStatus({ 
            userInserted: false, 
            tokensGenerated: false, 
            apiReady: false 
          });
          setVerificationError('Network error during verification');
        } finally {
          setLoadingStatus(false);
        }
      } else {
        setLoadingStatus(false);
      }
    };

    if (status === 'authenticated') {
      setLoadingStatus(true);
      verifyRegistration();
    } else if (status === 'unauthenticated') {
      setLoadingStatus(false);
    }
  }, [session, status]);

  if (status === 'loading' || loadingStatus) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">
            {loadingStatus ? 'Verifying registration...' : 'Loading...'}
          </p>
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

  // Handle verification error
  if (verificationError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <strong className="font-bold">Verification Failed: </strong>
            <span className="block sm:inline">{verificationError}</span>
          </div>
          <p className="text-gray-600 mb-4">
            Unable to verify your registration status. Please try again or contact support.
          </p>
          <div className="space-x-4">
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Try Again
            </button>
            <Link
              href="/home"
              className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded inline-block"
            >
              Go to Home
            </Link>
          </div>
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
                <p><strong>Name:</strong> {userData?.name || session.user?.name || 'N/A'}</p>
                <p><strong>Email:</strong> {userData?.email || session.user?.email || 'N/A'}</p>
                <p><strong>User ID:</strong> {userData?.id || 'N/A'}</p>
                <p><strong>Registered:</strong> {userData?.createdAt ? new Date(userData.createdAt).toLocaleString() : 'N/A'}</p>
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
              <h3 className="text-purple-800 font-medium mb-2">Registration Status (Server Verified)</h3>
              <div className="space-y-1 text-sm">
                <p className={dbStatus.userInserted ? "text-green-600" : "text-red-600"}>
                  {dbStatus.userInserted ? "✅ User data verified in database" : "❌ User data not found in database"}
                </p>
                <p className={dbStatus.tokensGenerated ? "text-green-600" : "text-red-600"}>
                  {dbStatus.tokensGenerated ? "✅ Authentication tokens verified" : "❌ Authentication tokens not found"}
                </p>
                <p className={dbStatus.apiReady ? "text-green-600" : "text-red-600"}>
                  {dbStatus.apiReady ? "✅ System ready for API calls" : "❌ System not ready for API calls"}
                </p>
                <div className="mt-2 pt-2 border-t border-purple-200">
                  <p className="text-xs text-purple-600">
                    <strong>Note:</strong> All statuses are verified by server-side validation, not client-side assumptions.
                  </p>
                </div>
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
