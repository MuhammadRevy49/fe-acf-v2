"use client";

import { useSession, signIn } from "next-auth/react";
import { useState, useEffect } from "react";

export default function DebugLoginRegistrationPage() {
  const { data: session, status } = useSession();
  const [logs, setLogs] = useState<string[]>([]);
  const [testResult, setTestResult] = useState<any>(null);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `[${timestamp}] ${message}`]);
    console.log(`[${timestamp}] ${message}`);
  };

  const testRegistrationAPI = async () => {
    addLog('🔥 Testing registration API...');
    
    try {
      const response = await fetch('/api/eduhub/v1/user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      addLog(`🔥 API Response Status: ${response.status}`);
      
      const data = await response.json();
      addLog(`🔥 API Response Data: ${JSON.stringify(data, null, 2)}`);
      
      setTestResult(data);
      
    } catch (error) {
      addLog(`❌ API Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setTestResult({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  };

  const handleGoogleLogin = () => {
    addLog('🔥 Starting Google login...');
    signIn("google", { callbackUrl: "/debug-login-registration" });
  };

  // Monitor session changes
  useEffect(() => {
    addLog(`🔥 Session status changed: ${status}`);
    if (session) {
      addLog(`🔥 Session data: ${JSON.stringify({
        user: session.user,
        accessToken: session.accessToken ? 'Available' : 'Not available'
      }, null, 2)}`);
    }
  }, [session, status]);

  // Auto-test registration when authenticated
  useEffect(() => {
    if (status === 'authenticated' && session?.user) {
      addLog('🔥 User authenticated, testing registration in 2 seconds...');
      setTimeout(() => {
        testRegistrationAPI();
      }, 2000);
    }
  }, [status, session]);

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            Debug Login & Registration
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Status & Actions */}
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
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="text-green-800 font-medium mb-2">Actions</h3>
                <div className="space-y-3">
                  {status !== 'authenticated' ? (
                    <button
                      onClick={handleGoogleLogin}
                      className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                      Login with Google
                    </button>
                  ) : (
                    <button
                      onClick={testRegistrationAPI}
                      className="w-full bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                    >
                      Test Registration API
                    </button>
                  )}
                  
                  <button
                    onClick={() => setLogs([])}
                    className="w-full bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
                  >
                    Clear Logs
                  </button>
                </div>
              </div>

              {/* Test Result */}
              {testResult && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <h3 className="text-purple-800 font-medium mb-2">Test Result</h3>
                  <pre className="text-sm bg-purple-100 p-3 rounded overflow-auto max-h-40">
                    {JSON.stringify(testResult, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            {/* Right Column - Debug Logs */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="text-gray-800 font-medium mb-2">Debug Logs</h3>
              <div className="bg-black text-green-400 p-3 rounded font-mono text-sm h-96 overflow-y-auto">
                {logs.length === 0 ? (
                  <p className="text-gray-500">No logs yet...</p>
                ) : (
                  logs.map((log, index) => (
                    <div key={index} className="mb-1">
                      {log}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="text-yellow-800 font-medium mb-2">Instructions</h3>
            <ol className="text-yellow-700 text-sm space-y-1 list-decimal list-inside">
              <li>Click &quot;Login with Google&quot; to authenticate</li>
              <li>Watch the debug logs for session changes</li>
              <li>Registration will be tested automatically after login</li>
              <li>Check the test result to see if data was inserted</li>
              <li>Look for success response with user ID and tokens</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
