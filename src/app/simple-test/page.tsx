'use client';

import { useState } from 'react';
import { getCurrentStudentsFromSSO, submitForm } from '@/utils/api-config';

export default function SimpleTestPage() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  
  // Form test state
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    phone: '',
    info_id: '',
    message: '',
    agree: false,
    grade_id: '',
    school_id: ''
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formResult, setFormResult] = useState<any>(null);

  const testAPI = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      console.log('Testing student API endpoint...');
      const response = await fetch(`/api/eduhub/v1/user/student?email=${encodeURIComponent(email)}`);
      const data = await response.json();
      
      console.log('Student API Response:', { status: response.status, data });
      setResult({ status: response.status, data });
    } catch (error) {
      console.error('Error testing API:', error);
      setResult({ 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
    setLoading(false);
  };

  // Load SSO session data into form
  const loadSessionData = async () => {
    setLoading(true);
    try {
      const studentsData = await getCurrentStudentsFromSSO();
      
      if (studentsData.success && studentsData.ssoEmail) {
        setFormData(prev => ({
          ...prev,
          email: studentsData.ssoEmail || '',
          fullname: studentsData.students?.[0]?.student_name || 'Test User',
          phone: '081234567890', // Default phone
          info_id: '14', // Google
          message: 'Test message from form',
          grade_id: '6', // Grade 1
          school_id: '4' // SD Talenta Juara Cimahi
        }));
        
        console.log('Session data loaded into form:', studentsData);
      }
    } catch (error) {
      console.error('Error loading session data:', error);
    }
    setLoading(false);
  };

  // Test form submission
  const testFormSubmission = async () => {
    setFormLoading(true);
    setFormResult(null);
    
    try {
      const result = await submitForm(formData);
      console.log('Form submission result:', result);
      setFormResult(result);
    } catch (error) {
      console.error('Error testing form:', error);
      setFormResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
    setFormLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Student API Test</h1>
        
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Test Step by Step</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email:
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <button
              onClick={testAPI}
              disabled={loading}
              className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
            >
              {loading ? 'Testing...' : 'Test User API'}
            </button>
          </div>
        </div>

        {result && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Test Results</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">Summary:</h3>
                <div className="text-sm space-y-1">
                  <p><span className="font-medium">Status:</span> {result.status || 'Error'}</p>
                  {result.data?.success && (
                    <p className="text-green-600">✅ API call successful</p>
                  )}
                  {result.data?.step && (
                    <p><span className="font-medium">Failed step:</span> {result.data.step}</p>
                  )}
                  {result.data?.authToken && (
                    <p><span className="font-medium">Auth Token:</span> {result.data.authToken}</p>
                  )}
                  {result.data?.data && Array.isArray(result.data.data) && (
                    <p className="text-blue-600">✅ Student data received ({result.data.data.length} students)</p>
                  )}
                </div>
              </div>
              
              <div className="bg-gray-100 p-4 rounded">
                <h3 className="font-medium mb-2">Full Response:</h3>
        
                <div className="bg-gray-100 p-4 rounded">
                  <pre className="text-xs overflow-auto whitespace-pre-wrap">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </div>
                
                {result.data?.data && Array.isArray(result.data.data) && result.data.data.length > 0 && (
                  <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded">
                    <h3 className="font-medium text-green-900 mb-2">Students Found:</h3>
                    {result.data.data.map((student: any, index: number) => (
                      <div key={student.id} className="mb-3 p-3 bg-white rounded border">
                        <h4 className="font-medium text-sm mb-1">Student #{index + 1}</h4>
                        <div className="space-y-1 text-xs">
                          <p><strong>ID:</strong> {student.id}</p>
                          <p><strong>Name:</strong> {student.student_name}</p>
                          <p><strong>School:</strong> {student.school}</p>
                          <p><strong>Level:</strong> {student.level}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                {result.data?.error && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded">
                    <h3 className="font-medium text-red-900 mb-2">Error:</h3>
                    <p className="text-sm text-red-700">
                      {result.data.error}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        {/* Form Test Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Form Submission Test</h2>
          
          <div className="space-y-4">
            <div className="flex gap-4">
              <button
                onClick={loadSessionData}
                disabled={loading}
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:bg-gray-400"
              >
                {loading ? 'Loading...' : 'Load SSO Data'}
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={formData.fullname}
                  onChange={(e) => setFormData(prev => ({ ...prev, fullname: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter full name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter email"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter phone"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Info ID</label>
                <input
                  type="number"
                  value={formData.info_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, info_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter info ID"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Grade ID</label>
                <input
                  type="number"
                  value={formData.grade_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, grade_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter grade ID"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">School ID</label>
                <input
                  type="number"
                  value={formData.school_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, school_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter school ID"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter message"
                rows={3}
              />
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={formData.agree}
                onChange={(e) => setFormData(prev => ({ ...prev, agree: e.target.checked }))}
                className="mr-2"
              />
              <label className="text-sm text-gray-700">I agree to the terms</label>
            </div>
            
            <button
              onClick={testFormSubmission}
              disabled={formLoading || !formData.fullname || !formData.email}
              className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
            >
              {formLoading ? 'Submitting...' : 'Submit Form'}
            </button>
          </div>
        </div>

        {/* Form Results */}
        {formResult && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Form Submit Results</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">Result:</h3>
                <div className="text-sm space-y-1">
                  <p><span className="font-medium">Success:</span> {formResult.success ? '✅ Yes' : '❌ No'}</p>
                  {formResult.message && (
                    <p><span className="font-medium">Message:</span> {formResult.message}</p>
                  )}
                  {formResult.data && (
                    <p className="text-green-600">✅ Registration data received</p>
                  )}
                  {formResult.error && (
                    <p className="text-red-600">❌ Error: {formResult.error}</p>
                  )}
                </div>
              </div>
              
              {formResult.data && (
                <div className="p-4 bg-green-50 border border-green-200 rounded">
                  <h3 className="font-medium text-green-900 mb-2">Registration Data:</h3>
                  <div className="space-y-1 text-sm">
                    <p><strong>Registration Number:</strong> {formResult.data.registration_number}</p>
                    <p><strong>Admission ID:</strong> {formResult.data.id_admission}</p>
                    <p><strong>Fee:</strong> Rp {formResult.data.fee?.toLocaleString()}</p>
                  </div>
                </div>
              )}
              
              <div className="bg-gray-100 p-4 rounded">
                <h3 className="font-medium mb-2">Full Response:</h3>
                <pre className="text-xs overflow-auto whitespace-pre-wrap">
                  {JSON.stringify(formResult, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        )}
        
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded p-4">
          <h3 className="font-medium text-blue-900 mb-2">What this test does:</h3>
          <ol className="text-sm text-blue-800 space-y-1">
            <li>1. Calls external auth API with the email</li>
            <li>2. Gets authentication token from response</li>
            <li>3. Uses token to call external user API</li>
            <li>4. Shows the complete response</li>
            <li>5. Check server logs for detailed debugging</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
