import React from 'react';
import DashboardSidebar from '../../components/students/DashboardSidebar';

const Payments = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardSidebar />
      <div className="pl-64">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Payment History</h2>
            {/* Add payment history table or list here */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payments;
