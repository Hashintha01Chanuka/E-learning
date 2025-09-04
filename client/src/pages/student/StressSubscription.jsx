import React, { useState, useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

const StressSubscription = () => {
  const [loading, setLoading] = useState(false);
  const { backendUrl, getToken } = useContext(AppContext);

  const handleSubscribe = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      
      const response = await axios.post(
        `${backendUrl}/api/stress-subscription/create-session`,
        {},
        {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.url) {
        window.location.href = response.data.url;
      }
    } catch (error) {
      toast.error('Failed to process subscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Back Navigation */}
        <div className="mb-8">
          <Link 
            to="/stress-predictor" 
            className="inline-flex items-center text-purple-600 hover:text-purple-700"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            Back to Basic Assessment
          </Link>
        </div>

        {/* Existing Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Upgrade to Stress Predictor Pro
          </h1>
          <p className="text-lg text-gray-600">
            Get access to advanced stress analysis and personalized recommendations
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="p-8">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-purple-900">Pro Features Include:</h2>
              <ul className="mt-4 space-y-3">
                {[
                  'Advanced 10-factor stress analysis',
                  'Personalized stress management recommendations',
                  'Interactive stress relief games and exercises',
                  'Weekly progress tracking',
                  'Priority access to new features'
                ].map((feature, index) => (
                  <li key={index} className="flex items-center text-gray-700">
                    <svg className="w-5 h-5 text-purple-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-gray-100 pt-8">
              <div className="text-center mb-8">
                <p className="text-5xl font-bold text-gray-900">$5<span className="text-xl text-gray-600">/month</span></p>
                <p className="text-gray-500 mt-2">Cancel anytime</p>
              </div>

              <button
                onClick={handleSubscribe}
                disabled={loading}
                className="w-full py-4 bg-purple-600 text-white rounded-xl font-medium
                         hover:bg-purple-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Subscribe Now'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StressSubscription;
