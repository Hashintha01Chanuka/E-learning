import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import DashboardSidebar from './DashboardSidebar';
import Footer from '../educator/Footer';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Line } from 'rc-progress';

const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSpent: 0,
    totalCourses: 0,
    averageSpend: 0
  });
  const [subscriptionStatus, setSubscriptionStatus] = useState(null);
  const [unsubscribing, setUnsubscribing] = useState(false);
  const [subscriptionPrice, setSubscriptionPrice] = useState(0);
  const { backendUrl, getToken, currency } = useContext(AppContext);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setIsLoading(true);
        const token = await getToken();
        
        if (!token) {
          toast.error('Authentication required');
          return;
        }

        const { data } = await axios.get(
          `${backendUrl}/api/user/payment-history`,
          { 
            headers: { 
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            validateStatus: function (status) {
              return status < 500; // Handle only 500 errors
            }
          }
        );

        if (data.success) {
          setPayments(data.payments);
          setStats(data.stats);
        } else {
          toast.error(data.message || 'Failed to fetch payment history');
        }
      } catch (error) {
        console.error('Payment fetch error:', error);
        toast.error(
          error.response?.data?.message || 
          'Server error - Please try again later'
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchPayments();
  }, [backendUrl, getToken]);

  // Fetch stress subscription status and price
  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const token = await getToken();
        const { data } = await axios.get(
          `${backendUrl}/api/stress-subscription/check`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setSubscriptionStatus(data.hasActiveSubscription ? 'active' : 'cancelled');
        // Add price if returned by backend, else fallback to $5
        setSubscriptionPrice(data.price || 5);
      } catch (error) {
        setSubscriptionStatus(null);
        setSubscriptionPrice(5);
      }
    };
    fetchSubscription();
  }, [backendUrl, getToken]);

  // Unsubscribe handler
  const handleUnsubscribe = async () => {
    if (!window.confirm('Are you sure you want to unsubscribe from Stress Predictor Pro?')) return;
    setUnsubscribing(true);
    try {
      const token = await getToken();
      await axios.post(
        `${backendUrl}/api/stress-subscription/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Subscription cancelled');
      setSubscriptionStatus('cancelled');
    } catch (error) {
      toast.error('Failed to unsubscribe');
    } finally {
      setUnsubscribing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <DashboardSidebar />
      {/* Make main content area responsive */}
      <div className="md:pl-64 flex-1 w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Responsive header */}
          <div className="mb-8">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Payment History</h1>
            <p className="mt-1 text-sm text-gray-500">View your course purchases and transactions</p>
          </div>

          {/* Responsive stats grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
            <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200">
              <p className="text-sm text-gray-500 mb-1">Total Spent</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900">
                {currency}{stats.totalSpent.toFixed(2)}
              </p>
            </div>
            <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200">
              <p className="text-sm text-gray-500 mb-1">Courses Purchased</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900">{stats.totalCourses}</p>
            </div>
            <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-200">
              <p className="text-sm text-gray-500 mb-1">Average Purchase</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900">
                {currency}{stats.averageSpend.toFixed(2)}
              </p>
            </div>
            <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-purple-200 flex flex-col justify-between">
              <p className="text-sm text-purple-700 mb-1">Stress Subscription</p>
              <div className="flex flex-col gap-2">
                <ShowSubscriptionStatus
                  backendUrl={backendUrl}
                  getToken={getToken}
                  subscriptionStatus={subscriptionStatus}
                  handleUnsubscribe={handleUnsubscribe}
                  unsubscribing={unsubscribing}
                />
                <span className="text-sm text-gray-700">
                  Price: ${subscriptionPrice}/month
                </span>
              </div>
              <span className="text-xs text-gray-400 mt-2">Access advanced stress analysis</span>
            </div>
          </div>

          {/* Responsive table section */}
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
            </div>
          ) : payments.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow-sm">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No payment history</h3>
              <p className="mt-1 text-sm text-gray-500">You haven't made any purchases yet.</p>
            </div>
          ) : (
            <div className="bg-white shadow-sm rounded-lg overflow-hidden">
              {/* Mobile-friendly table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Course
                      </th>
                      <th className="hidden sm:table-cell px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="hidden sm:table-cell px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {payments.map((payment) => (
                      <tr key={payment._id} className="hover:bg-gray-50">
                        <td className="px-4 sm:px-6 py-4">
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0 w-10 h-10">
                              <img 
                                className="h-10 w-10 rounded-md object-cover" 
                                src={payment.courseThumbnail} 
                                alt="" 
                              />
                            </div>
                            <div className="flex flex-col">
                              <div className="text-sm font-medium text-gray-900 line-clamp-1">
                                {payment.courseTitle}
                              </div>
                              <div className="text-xs text-gray-500 sm:hidden">
                                {new Date(payment.paymentDate).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="hidden sm:table-cell px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(payment.paymentDate).toLocaleDateString()}
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{currency}{payment.amountPaid}</div>
                          {payment.discount > 0 && (
                            <div className="text-xs text-green-600">
                              {payment.discount}% off
                            </div>
                          )}
                        </td>
                        <td className="hidden sm:table-cell px-6 py-4 whitespace-nowrap">
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                            {payment.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
      
    </div>
  );
};

function ShowSubscriptionStatus({ backendUrl, getToken, subscriptionStatus, handleUnsubscribe, unsubscribing }) {
  const [cancelAt, setCancelAt] = useState(null);
  const [cancelAtPeriodEnd, setCancelAtPeriodEnd] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchCancelDate = async () => {
      try {
        const token = await getToken();
        const { data } = await axios.get(
          `${backendUrl}/api/stress-subscription/check`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (isMounted) {
          setCancelAtPeriodEnd(data.cancelAtPeriodEnd === true);
          if (data.endDate) setCancelAt(new Date(data.endDate));
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchCancelDate();
    return () => { isMounted = false; };
  }, [backendUrl, getToken]);

  if (loading) return <span className="text-lg sm:text-2xl font-bold text-purple-900">...</span>;

  // If status is active and cancelAtPeriodEnd is true, show cancel date, no button
  if (subscriptionStatus === 'active' && cancelAtPeriodEnd === true && cancelAt) {
    return (
      <div>
        <span className="text-lg sm:text-2xl font-bold text-yellow-700">
          Subscription will be cancelled on {cancelAt.toLocaleDateString()}
        </span>
        <span className="text-xs text-gray-500 block mt-1">
          (Access until: {cancelAt.toLocaleString()})
        </span>
      </div>
    );
  }

  // Only show unsubscribe button if status is active and cancelAtPeriodEnd is strictly false
  if (subscriptionStatus === 'active' && cancelAtPeriodEnd === false) {
    return (
      <>
        <span className="text-lg sm:text-2xl font-bold text-purple-900">Active</span>
        <button
          onClick={handleUnsubscribe}
          disabled={unsubscribing}
          className="inline-block mt-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm text-center hover:bg-red-700 transition disabled:opacity-50"
        >
          {unsubscribing ? 'Unsubscribing...' : 'Unsubscribe'}
        </button>
      </>
    );
  }

  // If cancelled or not active
  return (
    <span className="text-lg sm:text-2xl font-bold text-red-600">
      Subscription cancelled
    </span>
  );
}

export default PaymentHistory;


