'use client';

import { useState } from 'react';
import { testConnectivity, testSubdistrictEndpoint, testMultipleDistrictIds, testAuthEndpoint, testStudentEndpoint } from '@/utils/api-config';

export default function DebugApiPage() {
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  // Removed testEmail as user tests are removed

  const runConnectivityTest = async () => {
    setLoading(true);
    const result = await testConnectivity();
    setResults({ type: 'connectivity', ...result });
    setLoading(false);
  };

  const runAuthTest = async () => {
    setLoading(true);
    const result = await testAuthEndpoint();
    setResults({ type: 'auth', ...result });
    setLoading(false);
  };

  const runSubdistrictTest = async () => {
    setLoading(true);
    const result = await testSubdistrictEndpoint(27556);
    setResults({ type: 'subdistrict', ...result });
    setLoading(false);
  };

  const runMultipleDistrictTest = async () => {
    setLoading(true);
    const result = await testMultipleDistrictIds();
    setResults({ type: 'multiple-districts', results: result });
    setLoading(false);
  };

  const runStudentTest = async () => {
    setLoading(true);
    const result = await testStudentEndpoint('risepkasep123@gmail.com');
    setResults({ type: 'student', ...result });
    setLoading(false);
  };

  // Removed user tests as functions no longer exist

  // testDirectDatabase removed as eduhub routes no longer exist

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">API Debug Tool</h1>
        
        <div className="grid grid-cols-2 gap-4 mb-8">
          <button
            onClick={runConnectivityTest}
            disabled={loading}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
          >
            Test Connectivity
          </button>
          
          <button
            onClick={runAuthTest}
            disabled={loading}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:bg-gray-400"
          >
            Test Auth Endpoint
          </button>
          
          <button
            onClick={runStudentTest}
            disabled={loading}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 disabled:bg-gray-400"
          >
            Test Student Endpoint
          </button>
          
          <button
            onClick={runSubdistrictTest}
            disabled={loading}
            className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 disabled:bg-gray-400"
          >
            Test Subdistrict (27556)
          </button>
          
          <button
            onClick={runMultipleDistrictTest}
            disabled={loading}
            className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 disabled:bg-gray-400"
          >
            Test Multiple Districts
          </button>
        </div>

        {/* User endpoint tests removed as functions no longer exist */}

        {/* Direct database test removed as eduhub routes no longer exist */}

        {loading && (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded mb-4">
            Testing API endpoints...
          </div>
        )}

        {results && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Test Results: {results.type}</h2>
            <pre className="bg-gray-100 p-4 rounded overflow-auto text-sm">
              {JSON.stringify(results, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
